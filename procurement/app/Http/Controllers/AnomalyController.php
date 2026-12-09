<?php

namespace App\Http\Controllers;

use App\Models\AnomalyRecord;
use App\Services\IsolationForestService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnomalyController extends Controller
{
    public function index(Request $request): Response
    {
        $records = AnomalyRecord::with(['transaction.supplier', 'reviewer'])
            ->when($request->string('status')->toString(), fn ($query, $status) => $query->where('status', $status))
            ->latest('anomaly_score')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('anomalies/index', [
            'records' => $records,
            'filters' => $request->only(['status']),
        ]);
    }

    public function detect(IsolationForestService $detector): RedirectResponse
    {
        $count = $detector->run();

        return redirect()->route('anomalies.index')
            ->with('success', "{$count} transactions flagged by the latest model run.");
    }

    public function verify(Request $request, AnomalyRecord $anomaly): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,cleared,confirmed'],
            'verification_result' => ['required', 'string', 'max:2000'],
        ]);

        $anomaly->update([
            ...$validated,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Verification result recorded.');
    }
}
