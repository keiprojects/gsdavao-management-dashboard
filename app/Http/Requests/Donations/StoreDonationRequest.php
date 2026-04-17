<?php

namespace App\Http\Requests\Donations;

use App\DonationPaymentMethod;
use App\Models\Donation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDonationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('create', Donation::class) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'fund_id' => ['required', 'integer', 'exists:funds,id'],
            'member_id' => ['nullable', 'integer', 'exists:members,id'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
            'given_at' => ['required', 'date'],
            'donor_name' => ['nullable', 'string', 'max:255'],
            'payment_method' => ['required', 'string', Rule::in(DonationPaymentMethod::values())],
            'payment_reference' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
