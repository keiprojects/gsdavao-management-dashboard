<?php

namespace Database\Seeders;

use App\Models\ExpenseCategory;
use Illuminate\Database\Seeder;

class ExpenseCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        collect([
            [
                'name' => 'Facilities',
                'description' => 'Repairs, utilities, supplies, and property operations.',
                'sort_order' => 10,
            ],
            [
                'name' => 'Ministry Programs',
                'description' => 'Program materials, events, and ministry-specific spending.',
                'sort_order' => 20,
            ],
            [
                'name' => 'Missions And Outreach',
                'description' => 'Community care, outreach, and missions-related expenses.',
                'sort_order' => 30,
            ],
            [
                'name' => 'Administration',
                'description' => 'Office, software, banking, and general administrative costs.',
                'sort_order' => 40,
            ],
        ])->each(fn (array $category): ExpenseCategory => ExpenseCategory::query()->updateOrCreate(
            ['name' => $category['name']],
            [
                'description' => $category['description'],
                'is_active' => true,
                'sort_order' => $category['sort_order'],
            ],
        ));
    }
}
