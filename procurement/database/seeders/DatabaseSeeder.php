<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Supplier;
use App\Models\ProcurementTransaction;
use App\Services\IsolationForestService;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'PSU Administrator',
            'email' => 'admin@dssc.edu.ph',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'department' => 'Procurement Service Unit',
        ]);

        $supplierData = [
            ['name' => 'Davao Office Solutions', 'code' => 'SUP-001', 'contact_person' => 'Maria Santos', 'email' => 'sales@davaooffice.ph'],
            ['name' => 'Mindanao IT Works', 'code' => 'SUP-002', 'contact_person' => 'Rafael Cruz', 'email' => 'procurement@mitworks.ph'],
            ['name' => 'Southern Paper & Supply', 'code' => 'SUP-003', 'contact_person' => 'Ana Reyes', 'email' => 'orders@spsupply.ph'],
            ['name' => 'Prime Industrial Services', 'code' => 'SUP-004', 'contact_person' => 'Jose Villanueva', 'email' => 'jv@primeindustrial.ph'],
        ];

        $suppliers = collect($supplierData)->map(fn ($supplier) => Supplier::create($supplier));

        $departments = ['College of Information and Digital Sciences', 'Administration', 'General Services', 'College of Education'];
        $purposes = [
            'Purchase of office supplies',
            'Procurement of computer equipment',
            'Laboratory materials acquisition',
            'Maintenance and repair services',
            'Training and conference supplies',
        ];

        for ($i = 1; $i <= 18; $i++) {
            $supplier = $suppliers[($i - 1) % $suppliers->count()];
            $requestDate = now()->subDays(180 - ($i * 8))->startOfDay();
            $amount = match (true) {
                $i === 7 => 485000,
                $i === 13 => 325000,
                default => 12500 + (($i * 937) % 68000),
            };
            $quantity = $i === 7 ? 250 : 1 + (($i * 3) % 18);
            $transaction = ProcurementTransaction::create([
                'reference_number' => 'PR-2026-'.str_pad((string) $i, 4, '0', STR_PAD_LEFT),
                'purchase_request_number' => 'PO-'.str_pad((string) (200 + $i), 4, '0', STR_PAD_LEFT),
                'supplier_id' => $supplier->id,
                'department' => $departments[$i % count($departments)],
                'purpose' => $purposes[$i % count($purposes)],
                'status' => ['delivered', 'approved', 'ordered', 'closed'][$i % 4],
                'request_date' => $requestDate,
                'purchase_date' => $requestDate->copy()->addDays(3),
                'delivery_date' => $i === 16 ? $requestDate->copy()->addDays(52) : $requestDate->copy()->addDays(7 + ($i % 12)),
                'total_amount' => $amount,
                'created_by' => 1,
                'remarks' => $i === 7 ? 'High-value purchase requiring additional verification.' : null,
            ]);

            $unitPrice = $quantity > 0 ? $amount / $quantity : $amount;
            $transaction->items()->create([
                'description' => $purposes[$i % count($purposes)],
                'quantity' => $quantity,
                'unit' => $i === 7 ? 'lot' : 'unit',
                'unit_price' => $unitPrice,
                'total_price' => $amount,
            ]);
        }

        app(IsolationForestService::class)->run();
    }
}
