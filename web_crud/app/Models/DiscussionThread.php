<?php

namespace App\Models;

use Database\Factories\DiscussionThreadFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DiscussionThread extends Model
{
    /** @use HasFactory<DiscussionThreadFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'body',
        'attachment_path',
        'attachment_name',
        'attachment_mime',
        'reply_count',
        'last_activity',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function replies(): HasMany
    {
        return $this->hasMany(ThreadReply::class)->latest();
    }
}
