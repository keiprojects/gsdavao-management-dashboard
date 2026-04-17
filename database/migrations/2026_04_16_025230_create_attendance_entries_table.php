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
        Schema::create('attendance_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attendance_session_id')
                ->constrained()
                ->cascadeOnDelete();
            $table->foreignId('member_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();
            $table->string('entry_type')->index();
            $table->unsignedInteger('guest_count')->nullable();
            $table->timestamps();

            $table->unique(['attendance_session_id', 'member_id']);
            $table->index(['attendance_session_id', 'entry_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attendance_entries');
    }
};
