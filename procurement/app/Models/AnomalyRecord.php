<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnomalyRecord extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'categories' => 'array',
            'anomaly_score' => 'decimal:4',
            'reviewed_at' => 'datetime',
        ];
    }

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(ProcurementTransaction::class, 'procurement_transaction_id');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
