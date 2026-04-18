<?php

namespace App\Http\Requests\Ministries;

use App\MinistryMembershipRole;
use App\Models\Ministry;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

class UpdateMinistryMembersRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $ministry = $this->route('ministry');

        return $ministry instanceof Ministry
            && ($this->user()?->can('update', $ministry) ?? false);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'members' => ['array'],
            'members.*.member_id' => [
                'required',
                'integer',
                Rule::exists('members', 'id'),
                'distinct',
            ],
            'members.*.role' => ['required', new Enum(MinistryMembershipRole::class)],
            'members.*.joined_at' => ['nullable', 'date'],
        ];
    }
}
