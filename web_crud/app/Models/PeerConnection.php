<?php

namespace App\Models;

use Database\Factories\PeerConnectionFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PeerConnection extends Model
{
    /** @use HasFactory<PeerConnectionFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'connected_user_id',
        'status',
        'skill',
        'availability',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function connectedUser()
    {
        return $this->belongsTo(User::class, 'connected_user_id');
    }
}
