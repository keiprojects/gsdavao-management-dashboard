<?php

namespace Database\Seeders;

use App\Models\Fund;
use Illuminate\Database\Seeder;

class FundSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        collect([
            [
                'name' => 'General Fund',
                'description' => 'Primary operating fund for regular church ministry.',
                'sort_order' => 10,
            ],
            [
                'name' => 'Missions',
                'description' => 'Giving designated for local and global mission work.',
                'sort_order' => 20,
            ],
            [
                'name' => 'Building Fund',
                'description' => 'Facilities, repairs, and long-term property needs.',
                'sort_order' => 30,
            ],
            [
                'name' => 'Benevolence',
                'description' => 'Care and assistance for members and community needs.',
                'sort_order' => 40,
            ],
        ])->each(fn (array $fund): Fund => Fund::query()->updateOrCreate(
            ['name' => $fund['name']],
            [
                'description' => $fund['description'],
                'is_active' => true,
                'sort_order' => $fund['sort_order'],
            ],
        ));
    }
}
