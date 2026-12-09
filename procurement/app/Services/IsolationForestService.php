<?php

namespace App\Services;

use App\Models\AnomalyRecord;
use App\Models\ProcurementTransaction;
use Illuminate\Support\Collection;

class IsolationForestService
{
    private const TREES = 64;
    private const SAMPLE_SIZE = 256;
    private const THRESHOLD = 0.58;

    public function run(): int
    {
        $transactions = ProcurementTransaction::with(['supplier', 'items'])->get();

        if ($transactions->isEmpty()) {
            return 0;
        }

        $points = $this->buildFeatures($transactions);
        $forest = $this->buildForest(array_values($points));
        $count = 0;

        foreach ($transactions as $transaction) {
            $features = $points[$transaction->id];
            $pathLength = $this->averagePathLength($features, $forest);
            $modelScore = $this->forestScore($pathLength, count($points));
            $categories = $this->categories($transaction, $transactions);
            $score = min(1, max($modelScore, count($categories) ? 0.62 : 0));

            if ($score >= self::THRESHOLD || $categories !== []) {
                $severity = $score >= 0.85 ? 'critical' : ($score >= 0.68 ? 'high' : 'medium');
                $explanation = $categories === []
                    ? 'The transaction differs from normal procurement patterns in the available dataset.'
                    : 'Detected indicators: '.implode(', ', $categories).'.';

                AnomalyRecord::updateOrCreate(
                    ['procurement_transaction_id' => $transaction->id],
                    [
                        'anomaly_score' => round($score, 4),
                        'severity' => $severity,
                        'categories' => $categories ?: ['Statistical outlier'],
                        'explanation' => $explanation,
                        'model_name' => 'Isolation Forest',
                        'status' => 'pending',
                    ],
                );
                $count++;
            } else {
                $transaction->anomaly()->delete();
            }
        }

        return $count;
    }

    private function buildFeatures(Collection $transactions): array
    {
        $supplierCounts = $transactions->groupBy('supplier_id')->map->count();

        $values = [];
        foreach ($transactions as $transaction) {
            $processingDays = $transaction->request_date
                ? (int) ($transaction->delivery_date?->diffInDays($transaction->request_date) ?? 0)
                : 0;
            $quantity = (float) $transaction->items->sum(fn ($item) => (float) $item->quantity);
            $values[$transaction->id] = [
                log1p((float) $transaction->total_amount),
                log1p(max(0, $quantity)),
                log1p(max(0, $processingDays)),
                log1p((float) ($supplierCounts[$transaction->supplier_id] ?? 1)),
            ];
        }

        return $values;
    }

    private function buildForest(array $points): array
    {
        mt_srand(2026);
        $forest = [];
        $sampleSize = min(self::SAMPLE_SIZE, count($points));

        for ($i = 0; $i < self::TREES; $i++) {
            $indexes = array_rand($points, $sampleSize);
            if (! is_array($indexes)) {
                $indexes = [$indexes];
            }
            $sample = [];
            foreach ($indexes as $index) {
                $sample[] = $points[$index];
            }
            $forest[] = $this->buildTree($sample, 0, 8);
        }

        mt_srand();

        return $forest;
    }

    private function buildTree(array $points, int $depth, int $maxDepth): array
    {
        if (count($points) <= 1 || $depth >= $maxDepth) {
            return ['leaf' => true, 'size' => count($points)];
        }

        $dimension = mt_rand(0, 3);
        $column = array_column($points, $dimension);
        $minimum = min($column);
        $maximum = max($column);

        if ($minimum === $maximum) {
            return ['leaf' => true, 'size' => count($points)];
        }

        $split = $minimum + mt_rand() / mt_getrandmax() * ($maximum - $minimum);
        $left = [];
        $right = [];

        foreach ($points as $point) {
            if ($point[$dimension] < $split) {
                $left[] = $point;
            } else {
                $right[] = $point;
            }
        }

        if ($left === [] || $right === []) {
            return ['leaf' => true, 'size' => count($points)];
        }

        return [
            'leaf' => false,
            'dimension' => $dimension,
            'split' => $split,
            'left' => $this->buildTree($left, $depth + 1, $maxDepth),
            'right' => $this->buildTree($right, $depth + 1, $maxDepth),
        ];
    }

    private function averagePathLength(array $point, array $forest): float
    {
        $total = 0;
        foreach ($forest as $tree) {
            $total += $this->pathLength($point, $tree, 0);
        }

        return $total / count($forest);
    }

    private function pathLength(array $point, array $node, int $depth): float
    {
        if ($node['leaf']) {
            return $depth + $this->averageUnsuccessfulSearchLength($node['size']);
        }

        if ($point[$node['dimension']] < $node['split']) {
            return $this->pathLength($point, $node['left'], $depth + 1);
        }

        return $this->pathLength($point, $node['right'], $depth + 1);
    }

    private function averageUnsuccessfulSearchLength(int $size): float
    {
        if ($size <= 1) {
            return 0;
        }

        $harmonic = log($size - 1) + 0.5772156649 + ($size - 1 ? 1 / (2 * ($size - 1)) : 0);

        return $harmonic;
    }

    private function forestScore(float $pathLength, int $pointCount): float
    {
        $normalLength = $this->averageUnsuccessfulSearchLength($pointCount);
        if ($normalLength <= 0) {
            return 0;
        }

        return 2 ** (-$pathLength / $normalLength);
    }

    private function categories(ProcurementTransaction $transaction, Collection $transactions): array
    {
        $categories = [];
        $amounts = $transactions->pluck('total_amount')->map(fn ($amount) => (float) $amount)->sort()->values();
        $amountMedian = $this->median($amounts);
        $amountMad = $this->median($amounts->map(fn ($amount) => abs($amount - $amountMedian)));
        $amountDeviation = $amountMad > 0
            ? abs((float) $transaction->total_amount - $amountMedian) / (1.4826 * $amountMad)
            : 0;

        if ($amountDeviation >= 3.5) {
            $categories[] = 'Unusual amount';
        }

        $quantities = $transactions->map(fn ($item) => (float) $item->items->sum(fn ($row) => (float) $row->quantity))->sort()->values();
        $quantityMedian = $this->median($quantities);
        $quantityMad = $this->median($quantities->map(fn ($quantity) => abs($quantity - $quantityMedian)));
        $quantity = (float) $transaction->items->sum(fn ($item) => (float) $item->quantity);
        $quantityDeviation = $quantityMad > 0
            ? abs($quantity - $quantityMedian) / (1.4826 * $quantityMad)
            : 0;

        if ($quantityDeviation >= 3.5) {
            $categories[] = 'Unusual quantity';
        }

        $supplierCount = $transactions->where('supplier_id', $transaction->supplier_id)->count();
        if ($supplierCount >= max(5, (int) ceil($transactions->count() * 0.25))) {
            $categories[] = 'Repeated supplier activity';
        }

        $processingDays = $transaction->delivery_date
            ? $transaction->request_date->diffInDays($transaction->delivery_date)
            : 0;
        if ($processingDays >= 45) {
            $categories[] = 'Irregular processing duration';
        }

        $duplicate = $transactions->filter(function ($candidate) use ($transaction) {
            return $candidate->id !== $transaction->id
                && $candidate->supplier_id === $transaction->supplier_id
                && (float) $candidate->total_amount === (float) $transaction->total_amount
                && $candidate->request_date->format('Y-m-d') === $transaction->request_date->format('Y-m-d');
        })->isNotEmpty();

        if ($duplicate) {
            $categories[] = 'Potential duplicate';
        }

        return array_values(array_unique($categories));
    }

    private function median(Collection $values): float
    {
        $sorted = $values->sort()->values();
        $count = $sorted->count();
        if ($count === 0) {
            return 0;
        }
        $middle = intdiv($count, 2);

        return $count % 2
            ? (float) $sorted[$middle]
            : ((float) $sorted[$middle - 1] + (float) $sorted[$middle]) / 2;
    }
}
