<?php

namespace App\Http\Requests\Events;

use App\Models\Event;
use App\Models\Ministry;
use App\Models\VolunteerAssignment;
use App\VolunteerAssignmentStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;
use Illuminate\Validation\Validator;

class StoreVolunteerAssignmentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('create', VolunteerAssignment::class) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'ministry_id' => ['required', 'integer', Rule::exists('ministries', 'id')],
            'member_id' => ['required', 'integer', Rule::exists('members', 'id')],
            'serving_role' => ['required', 'string', 'max:255'],
            'status' => ['nullable', new Enum(VolunteerAssignmentStatus::class)],
            'notes' => ['nullable', 'string', 'max:1000'],
            'redirect_to' => ['nullable', 'string', Rule::in(['event', 'ministry'])],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $event = $this->route('event');

                if (! $event instanceof Event) {
                    $validator->errors()->add('member_id', 'The selected event could not be found.');

                    return;
                }

                $memberId = (int) $this->input('member_id');
                $ministryId = (int) $this->input('ministry_id');

                $ministry = Ministry::query()->find($ministryId);
                $isMinistryMember = $ministry?->members()
                    ->whereKey($memberId)
                    ->exists() ?? false;

                if (! $isMinistryMember) {
                    $validator->errors()->add('member_id', 'The selected member must belong to the selected ministry.');
                }

                $alreadyAssigned = VolunteerAssignment::query()
                    ->where('event_id', $event->id)
                    ->where('ministry_id', $ministryId)
                    ->where('member_id', $memberId)
                    ->exists();

                if ($alreadyAssigned) {
                    $validator->errors()->add('member_id', 'This member is already assigned to the event.');
                }
            },
        ];
    }
}
