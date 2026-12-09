<?php

namespace App\Http\Controllers;

use App\Models\AnomalyRecord;
use App\Models\ProcurementTransaction;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $transactions = ProcurementTransaction::with(['supplier', 'anomaly'])->latest('request_date')->limit(8)->get();
        $spending = ProcurementTransaction::query()
            ->whereNotNull('request_date')
            ->get(['request_date', 'total_amount'])
            ->groupBy(fn ($transaction) => $transaction->request_date->format('Y-m'))
            ->sortKeys()
            ->take(-12);

        $categoryCounts = AnomalyRecord::where('status', 'pending')
            ->get()
            ->flatMap(fn ($record) => $record->categories)
            ->countBy();

        return Inertia::render('dashboard', [
            'stats' => [
                'transactions' => ProcurementTransaction::count(),
                'spending' => (float) ProcurementTransaction::sum('total_amount'),
                'flagged' => AnomalyRecord::where('status', 'pending')->count(),
                'suppliers' => Supplier::where('status', 'active')->count(),
            ],
            'spendingTrend' => $spending->map(fn ($rows, $month) => [
                'month' => $month,
                'total' => (float) $rows->sum('total_amount'),
            ])->values(),
            'categoryCounts' => $categoryCounts->map(fn ($count, $category) => [
                'category' => $category,
                'count' => $count,
            ])->values(),
            'recentTransactions' => $transactions,
        ]);
    }
}
