<?php

namespace App\Http\Requests\Access;

use App\Models\Role;
use App\PermissionName;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;

class UpdateStaffUserRolesRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can(PermissionName::ManageStaffUsers->value) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'roles' => ['array'],
            'roles.*' => [
                'integer',
                'distinct',
                Rule::exists((new Role)->getTable(), 'id'),
            ],
        ];
    }

    /**
     * @return list<int>
     */
    public function roleIds(): array
    {
        return collect($this->validated('roles', []))
            ->map(fn (mixed $roleId): int => (int) $roleId)
            ->all();
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'roles' => collect(Arr::wrap($this->input('roles', [])))
                ->filter(fn (mixed $roleId): bool => filled($roleId))
                ->values()
                ->all(),
        ]);
    }
}
