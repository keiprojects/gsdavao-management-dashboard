<?php

namespace App\Http\Requests\Events;

use App\Models\VolunteerAssignment;
use App\VolunteerAssignmentStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

class UpdateVolunteerAssignmentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $assignment = $this->route('volunteerAssignment');

        return $assignment instanceof VolunteerAssignment
            && ($this->user()?->can('update', $assignment) ?? false);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'serving_role' => ['required', 'string', 'max:255'],
            'status' => ['required', new Enum(VolunteerAssignmentStatus::class)],
            'notes' => ['nullable', 'string', 'max:1000'],
            'redirect_to' => ['nullable', 'string', Rule::in(['event', 'ministry'])],
        ];
    }
}
