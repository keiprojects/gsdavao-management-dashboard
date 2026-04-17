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
        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fund_id')
                ->constrained()
                ->restrictOnDelete();
            $table->foreignId('member_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();
            $table->foreignId('recorded_by_user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->decimal('amount', 12, 2);
            $table->date('given_at')->index();
            $table->string('donor_name')->nullable()->index();
            $table->string('payment_method', 50)->index();
            $table->string('payment_reference')->nullable()->index();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['given_at', 'fund_id']);
            $table->index(['member_id', 'given_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('donations');
    }
};
