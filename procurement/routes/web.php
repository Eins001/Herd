<?php

use App\Http\Controllers\AnomalyController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProcurementTransactionController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SupplierController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('transactions', [ProcurementTransactionController::class, 'index'])->name('procurement-transactions.index');
    Route::post('transactions', [ProcurementTransactionController::class, 'store'])->name('procurement-transactions.store');
    Route::get('suppliers', [SupplierController::class, 'index'])->name('suppliers.index');
    Route::post('suppliers', [SupplierController::class, 'store'])->name('suppliers.store');
    Route::get('anomalies', [AnomalyController::class, 'index'])->name('anomalies.index');
    Route::post('anomalies/detect', [AnomalyController::class, 'detect'])->name('anomalies.detect');
    Route::patch('anomalies/{anomaly}/verify', [AnomalyController::class, 'verify'])->name('anomalies.verify');
    Route::get('reports/anomalies/download', [ReportController::class, 'download'])->name('reports.anomalies.download');
});

require __DIR__.'/settings.php';
