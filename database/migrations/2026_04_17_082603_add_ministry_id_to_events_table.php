<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->foreignId('ministry_id')
                ->nullable()
                ->after('ministry')
                ->constrained()
                ->nullOnDelete();

            $table->index(['starts_at', 'ministry_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropIndex(['starts_at', 'ministry_id']);
            $table->dropConstrainedForeignId('ministry_id');
        });
    }
};
