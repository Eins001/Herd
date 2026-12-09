<?php

namespace App\Http\Controllers;

use App\Models\ProcurementTransaction;
use App\Models\Supplier;
use App\Services\IsolationForestService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProcurementTransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $transactions = ProcurementTransaction::with(['supplier', 'items', 'anomaly'])
            ->when($request->string('search')->toString(), function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('reference_number', 'like', "%{$search}%")
                        ->orWhere('purpose', 'like', "%{$search}%")
                        ->orWhereHas('supplier', fn ($supplier) => $supplier->where('name', 'like', "%{$search}%"));
                });
            })
            ->when($request->string('status')->toString(), fn ($query, $status) => $query->where('status', $status))
            ->latest('request_date')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('transactions/index', [
            'transactions' => $transactions,
            'suppliers' => Supplier::where('status', 'active')->orderBy('name')->get(['id', 'name']),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function store(Request $request, IsolationForestService $detector): RedirectResponse
    {
        $validated = $request->validate([
            'reference_number' => ['required', 'string', 'max:100', 'unique:procurement_transactions,reference_number'],
            'purchase_request_number' => ['nullable', 'string', 'max:100'],
            'supplier_id' => ['required', 'exists:suppliers,id'],
            'department' => ['required', 'string', 'max:100'],
            'purpose' => ['required', 'string', 'max:255'],
            'status' => ['required', 'in:draft,pending,approved,ordered,delivered,closed,cancelled'],
            'request_date' => ['required', 'date'],
            'purchase_date' => ['nullable', 'date', 'after_or_equal:request_date'],
            'delivery_date' => ['nullable', 'date', 'after_or_equal:request_date'],
            'remarks' => ['nullable', 'string', 'max:2000'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'numeric', 'min:0.01'],
            'items.*.unit' => ['required', 'string', 'max:30'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
        ]);

        $total = collect($validated['items'])->sum(fn ($item) => (float) $item['quantity'] * (float) $item['unit_price']);
        $items = $validated['items'];
        $transaction = ProcurementTransaction::create([
            'reference_number' => $validated['reference_number'],
            'purchase_request_number' => $validated['purchase_request_number'] ?? null,
            'supplier_id' => $validated['supplier_id'],
            'department' => $validated['department'],
            'purpose' => $validated['purpose'],
            'status' => $validated['status'],
            'request_date' => $validated['request_date'],
            'purchase_date' => $validated['purchase_date'] ?? null,
            'delivery_date' => $validated['delivery_date'] ?? null,
            'remarks' => $validated['remarks'] ?? null,
            'total_amount' => $total,
            'created_by' => $request->user()->id,
        ]);

        foreach ($items as $item) {
            $transaction->items()->create([
                'description' => $item['description'],
                'quantity' => $item['quantity'],
                'unit' => $item['unit'],
                'unit_price' => $item['unit_price'],
                'total_price' => (float) $item['quantity'] * (float) $item['unit_price'],
            ]);
        }

        $detector->run();

        return redirect()->route('procurement-transactions.index')
            ->with('success', 'Procurement transaction recorded successfully.');
    }
}
