<?php

namespace App\Models;

use App\AttendanceEntryType;
use Database\Factories\AttendanceEntryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'attendance_session_id',
    'member_id',
    'entry_type',
    'guest_count',
])]
class AttendanceEntry extends Model
{
    /** @use HasFactory<AttendanceEntryFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<AttendanceSession, $this>
     */
    public function attendanceSession(): BelongsTo
    {
        return $this->belongsTo(AttendanceSession::class);
    }

    /**
     * @return BelongsTo<Member, $this>
     */
    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    /**
     * @param  Builder<AttendanceEntry>  $query
     * @return Builder<AttendanceEntry>
     */
    public function scopeMember(Builder $query): Builder
    {
        return $query->where('entry_type', AttendanceEntryType::Member->value);
    }

    /**
     * @param  Builder<AttendanceEntry>  $query
     * @return Builder<AttendanceEntry>
     */
    public function scopeGuest(Builder $query): Builder
    {
        return $query->where('entry_type', AttendanceEntryType::Guest->value);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'entry_type' => AttendanceEntryType::class,
            'guest_count' => 'integer',
        ];
    }
}
