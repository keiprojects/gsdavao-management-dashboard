<?php

namespace Database\Seeders;

use App\AttendanceSessionType;
use App\Models\AttendanceSession;
use Illuminate\Database\Seeder;

class AttendanceSessionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        collect(AttendanceSessionType::cases())->each(function (AttendanceSessionType $type): void {
            AttendanceSession::factory()
                ->count(2)
                ->create([
                    'session_type' => $type->value,
                    'name' => $type->label(),
                ]);
        });
    }
}
