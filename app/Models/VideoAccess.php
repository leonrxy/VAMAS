<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class VideoAccess extends Model
{
    protected $fillable = [
        'user_id',
        'video_id',
        'request_id',
        'granted_at',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'granted_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function video()
    {
        return $this->belongsTo(Video::class);
    }

    public function request()
    {
        return $this->belongsTo(VideoAccessRequest::class, 'request_id');
    }

    public function isExpired(): bool
    {
        return Carbon::now()->greaterThan($this->expires_at);
    }

    public function isActive(): bool
    {
        return !$this->isExpired();
    }

    /**
     * Get remaining time as human-readable string.
     */
    public function getRemainingTimeAttribute(): string
    {
        if ($this->isExpired()) {
            return 'Expired';
        }

        return Carbon::now()->diffForHumans($this->expires_at, ['parts' => 2, 'short' => true]);
    }
}
