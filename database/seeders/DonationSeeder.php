<?php

namespace Database\Seeders;

use App\DonationPaymentMethod;
use App\Models\Donation;
use App\Models\Fund;
use App\Models\User;
use Illuminate\Database\Seeder;

class DonationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $funds = Fund::query()->get();
        $recordedBy = User::query()->first();

        if ($funds->isEmpty() || $recordedBy === null) {
            return;
        }

        Donation::factory()
            ->count(12)
            ->recycle($funds)
            ->create([
                'recorded_by_user_id' => $recordedBy->id,
                'payment_method' => DonationPaymentMethod::Cash->value,
            ]);
    }
}
