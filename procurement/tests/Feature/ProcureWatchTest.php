<?php

use App\Models\AnomalyRecord;
use App\Models\ProcurementTransaction;
use App\Models\Supplier;
use App\Models\User;

test('authenticated users can view procurement modules', function () {
    $user = User::factory()->create();

    $this->actingAs($user);

    $this->get(route('dashboard'))->assertOk();
    $this->get(route('procurement-transactions.index'))->assertOk();
    $this->get(route('suppliers.index'))->assertOk();
    $this->get(route('anomalies.index'))->assertOk();
});

test('a supplier can be created', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('suppliers.store'), [
        'name' => 'Test Supplier',
        'code' => 'SUP-TEST',
        'contact_person' => 'Test Person',
        'email' => 'supplier@example.com',
        'phone' => '09170000000',
        'address' => 'Digos City',
    ]);

    $response->assertRedirect(route('suppliers.index'));
    $this->assertDatabaseHas('suppliers', [
        'name' => 'Test Supplier',
        'code' => 'SUP-TEST',
    ]);
});

test('a procurement transaction and item can be created and analyzed', function () {
    $user = User::factory()->create();
    $supplier = Supplier::create([
        'name' => 'Test Office Supplier',
        'code' => 'SUP-OFFICE',
        'status' => 'active',
    ]);

    $response = $this->actingAs($user)->post(route('procurement-transactions.store'), [
        'reference_number' => 'PR-TEST-001',
        'purchase_request_number' => 'PO-TEST-001',
        'supplier_id' => $supplier->id,
        'department' => 'General Services',
        'purpose' => 'Purchase of laboratory supplies',
        'status' => 'pending',
        'request_date' => '2026-12-01',
        'purchase_date' => '2026-12-03',
        'delivery_date' => '2026-12-10',
        'remarks' => null,
        'items' => [
            [
                'description' => 'Laboratory notebooks',
                'quantity' => 20,
                'unit' => 'piece',
                'unit_price' => 250,
            ],
        ],
    ]);

    $response->assertRedirect(route('procurement-transactions.index'));
    $this->assertDatabaseHas('procurement_transactions', [
        'reference_number' => 'PR-TEST-001',
        'total_amount' => 5000,
    ]);
    $this->assertDatabaseHas('procurement_items', [
        'description' => 'Laboratory notebooks',
        'quantity' => 20,
        'total_price' => 5000,
    ]);
});

test('authorized users can verify a detected anomaly', function () {
    $user = User::factory()->create();
    $supplier = Supplier::create([
        'name' => 'Review Supplier',
        'code' => 'SUP-REVIEW',
        'status' => 'active',
    ]);
    $transaction = ProcurementTransaction::create([
        'reference_number' => 'PR-VERIFY-001',
        'supplier_id' => $supplier->id,
        'department' => 'Administration',
        'purpose' => 'Test procurement',
        'status' => 'pending',
        'request_date' => '2026-12-01',
        'total_amount' => 10000,
    ]);
    $anomaly = AnomalyRecord::create([
        'procurement_transaction_id' => $transaction->id,
        'anomaly_score' => 0.75,
        'severity' => 'high',
        'categories' => ['Unusual amount'],
        'explanation' => 'Test anomaly',
        'model_name' => 'Isolation Forest',
        'status' => 'pending',
    ]);

    $response = $this->actingAs($user)->patch(route('anomalies.verify', $anomaly), [
        'status' => 'cleared',
        'verification_result' => 'Documented and verified against supporting records.',
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('anomaly_records', [
        'id' => $anomaly->id,
        'status' => 'cleared',
        'reviewed_by' => $user->id,
    ]);
});
