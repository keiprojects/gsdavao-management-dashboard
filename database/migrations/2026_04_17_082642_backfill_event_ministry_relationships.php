<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('events')
            ->whereNotNull('ministry')
            ->select('ministry')
            ->distinct()
            ->orderBy('ministry')
            ->get()
            ->each(function (object $event): void {
                $ministryName = trim((string) $event->ministry);

                if ($ministryName === '') {
                    return;
                }

                $ministryId = DB::table('ministries')->insertGetId([
                    'name' => $ministryName,
                    'description' => "Backfilled from existing event ministry value: {$ministryName}.",
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                DB::table('events')
                    ->where('ministry', $ministryName)
                    ->update([
                        'ministry_id' => $ministryId,
                        'updated_at' => now(),
                    ]);
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('events')->update(['ministry_id' => null]);
    }
};
