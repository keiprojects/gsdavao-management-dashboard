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
        Schema::create('offering_batches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('finance_transaction_id')
                ->unique()
                ->constrained()
                ->restrictOnDelete();
            $table->foreignId('fund_id')
                ->constrained()
                ->restrictOnDelete();
            $table->foreignId('event_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();
            $table->foreignId('attendance_session_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();
            $table->foreignId('recorded_by_user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->date('service_date')->index();
            $table->decimal('amount', 12, 2);
            $table->string('payment_method', 50)->default('cash')->index();
            $table->string('counted_by')->nullable()->index();
            $table->string('payment_reference')->nullable()->index();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['service_date', 'fund_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('offering_batches');
    }
};
