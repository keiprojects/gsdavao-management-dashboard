<?php

namespace App\Http\Requests\Finance;

use App\DonationPaymentMethod;
use App\FinanceTransactionDirection;
use App\Models\FinanceTransaction;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFinanceTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', FinanceTransaction::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'direction' => ['required', 'string', Rule::in(FinanceTransactionDirection::values())],
            'fund_id' => ['nullable', 'integer', 'exists:funds,id'],
            'expense_category_id' => [
                Rule::requiredIf(fn (): bool => $this->input('direction') === FinanceTransactionDirection::Expense->value),
                'nullable',
                'integer',
                'exists:expense_categories,id',
            ],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
            'transaction_date' => ['required', 'date'],
            'description' => ['required', 'string', 'max:255'],
            'payment_method' => ['required', 'string', Rule::in(DonationPaymentMethod::values())],
            'payment_reference' => ['nullable', 'string', 'max:255'],
            'payee' => [
                Rule::requiredIf(fn (): bool => $this->input('direction') === FinanceTransactionDirection::Expense->value),
                'nullable',
                'string',
                'max:255',
            ],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
