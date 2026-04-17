<?php

namespace App\Models;

use App\AttendanceSessionType;
use Database\Factories\AttendanceSessionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'event_id',
    'name',
    'session_type',
    'session_date',
    'notes',
])]
class AttendanceSession extends Model
{
    /** @use HasFactory<AttendanceSessionFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Event, $this>
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * @return HasMany<AttendanceEntry, $this>
     */
    public function entries(): HasMany
    {
        return $this->hasMany(AttendanceEntry::class);
    }

    /**
     * @return HasMany<AttendanceEntry, $this>
     */
    public function memberEntries(): HasMany
    {
        return $this->entries()->member();
    }

    /**
     * @return HasMany<AttendanceEntry, $this>
     */
    public function guestEntries(): HasMany
    {
        return $this->entries()->guest();
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'session_date' => 'date',
            'session_type' => AttendanceSessionType::class,
        ];
    }
}
