<?php

namespace Database\Seeders;

use App\Models\Household;
use App\Models\Member;
use Illuminate\Database\Seeder;

class MemberSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $households = Household::factory()
            ->count(8)
            ->create();

        Member::factory()
            ->count(40)
            ->recycle($households)
            ->create();
    }
}
