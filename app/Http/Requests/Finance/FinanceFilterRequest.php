<?php

namespace App\Http\Requests\Finance;

use App\Models\FinanceTransaction;
use Illuminate\Foundation\Http\FormRequest;

class FinanceFilterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', FinanceTransaction::class) ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ];
    }

    /**
     * @return array{startDate: string|null, endDate: string|null}
     */
    public function filters(): array
    {
        return [
            'startDate' => $this->validated('start_date'),
            'endDate' => $this->validated('end_date'),
        ];
    }
}
