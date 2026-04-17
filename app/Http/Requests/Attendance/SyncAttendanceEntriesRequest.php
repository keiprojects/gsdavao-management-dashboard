<?php

namespace App\Http\Requests\Attendance;

use App\Models\AttendanceSession;
use Illuminate\Foundation\Http\FormRequest;

class SyncAttendanceEntriesRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $attendanceSession = $this->route('attendanceSession');

        return $attendanceSession instanceof AttendanceSession
            && ($this->user()?->can('update', $attendanceSession) ?? false);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'member_ids' => ['nullable', 'array'],
            'member_ids.*' => ['integer', 'distinct', 'exists:members,id'],
            'guest_count' => ['required', 'integer', 'min:0', 'max:10000'],
        ];
    }
}
