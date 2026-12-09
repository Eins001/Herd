<?php

namespace App\Http\Controllers;

use App\Models\AnomalyRecord;
use App\Models\ProcurementTransaction;
use Illuminate\Http\Response as HttpResponse;

class ReportController extends Controller
{
    public function download(): HttpResponse
    {
        $records = AnomalyRecord::with(['transaction.supplier'])->latest()->get();
        $rows = [
            ['Reference', 'Supplier', 'Amount', 'Score', 'Severity', 'Categories', 'Status', 'Review Date'],
        ];

        foreach ($records as $record) {
            $rows[] = [
                $record->transaction->reference_number,
                $record->transaction->supplier->name,
                $record->transaction->total_amount,
                $record->anomaly_score,
                $record->severity,
                implode('; ', $record->categories),
                $record->status,
                $record->reviewed_at?->toDateString() ?? '',
            ];
        }

        $stream = fopen('php://temp', 'r+');
        foreach ($rows as $row) {
            fputcsv($stream, $row);
        }
        rewind($stream);
        $csv = stream_get_contents($stream);
        fclose($stream);

        return response($csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="procurewatch-anomaly-report.csv"',
        ]);
    }

    public function summary()
    {
        return [
            'transactions' => ProcurementTransaction::count(),
            'flagged' => AnomalyRecord::where('status', 'pending')->count(),
        ];
    }
}
