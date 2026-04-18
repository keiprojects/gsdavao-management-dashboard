<?php

namespace App\Http\Requests\Finance;

use App\DonationPaymentMethod;
use App\Models\OfferingBatch;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOfferingBatchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', OfferingBatch::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'fund_id' => ['required', 'integer', 'exists:funds,id'],
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
            'attendance_session_id' => ['nullable', 'integer', 'exists:attendance_sessions,id'],
            'service_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
            'payment_method' => ['required', 'string', Rule::in(DonationPaymentMethod::values())],
            'counted_by' => ['nullable', 'string', 'max:255'],
            'payment_reference' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'event_id' => $this->input('event_id') ?: null,
            'attendance_session_id' => $this->input('attendance_session_id') ?: null,
            'payment_method' => $this->input('payment_method') ?: DonationPaymentMethod::Cash->value,
        ]);
    }
}
