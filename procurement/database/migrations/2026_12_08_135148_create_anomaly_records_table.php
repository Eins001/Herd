<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('anomaly_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('procurement_transaction_id')->constrained()->cascadeOnDelete();
            $table->decimal('anomaly_score', 5, 4);
            $table->string('severity')->default('medium');
            $table->json('categories');
            $table->text('explanation');
            $table->string('model_name')->default('Isolation Forest');
            $table->string('status')->default('pending');
            $table->text('verification_result')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'severity']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('anomaly_records');
    }
};
