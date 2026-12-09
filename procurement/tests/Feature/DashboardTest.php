<?php

use App\Models\ProcurementTransaction;
use App\Models\Supplier;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});

test('dashboard spending trend is serialized as a list', function () {
    $user = User::factory()->create();
    $supplier = Supplier::create([
        'name' => 'Trend Supplier',
        'code' => 'SUP-TREND',
        'status' => 'active',
    ]);
    ProcurementTransaction::create([
        'reference_number' => 'PR-TREND-001',
        'supplier_id' => $supplier->id,
        'department' => 'Administration',
        'purpose' => 'November procurement',
        'request_date' => '2026-11-15',
        'total_amount' => 1500,
    ]);
    ProcurementTransaction::create([
        'reference_number' => 'PR-TREND-002',
        'supplier_id' => $supplier->id,
        'department' => 'Administration',
        'purpose' => 'December procurement',
        'request_date' => '2026-12-15',
        'total_amount' => 2500,
    ]);

    $response = $this->actingAs($user)->get(route('dashboard'));

    $response
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('spendingTrend', [
                ['month' => '2026-11', 'total' => 1500],
                ['month' => '2026-12', 'total' => 2500],
            ]),
        );
});
