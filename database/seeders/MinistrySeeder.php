<?php

namespace Database\Seeders;

use App\Models\Ministry;
use Illuminate\Database\Seeder;

class MinistrySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        collect([
            ['name' => 'Youth', 'leader_name' => 'Youth Coordinator'],
            ['name' => 'Worship', 'leader_name' => 'Worship Director'],
            ['name' => 'Outreach', 'leader_name' => 'Outreach Lead'],
            ['name' => 'Discipleship', 'leader_name' => 'Discipleship Lead'],
            ['name' => 'Families', 'leader_name' => 'Family Ministry Lead'],
        ])->each(function (array $ministry): void {
            Ministry::query()->updateOrCreate(
                ['name' => $ministry['name']],
                [
                    'description' => "{$ministry['name']} ministry team.",
                    'leader_name' => $ministry['leader_name'],
                    'is_active' => true,
                ],
            );
        });
    }
}
