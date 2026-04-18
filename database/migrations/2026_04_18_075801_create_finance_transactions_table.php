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
        Schema::create('finance_transactions', function (Blueprint $table) {
            $table->id();
            $table->string('direction', 20)->index();
            $table->foreignId('fund_id')
                ->nullable()
                ->constrained()
                ->restrictOnDelete();
            $table->foreignId('expense_category_id')
                ->nullable()
                ->constrained()
                ->restrictOnDelete();
            $table->foreignId('recorded_by_user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->decimal('amount', 12, 2);
            $table->date('transaction_date')->index();
            $table->string('description');
            $table->string('payment_method', 50)->index();
            $table->string('payment_reference')->nullable()->index();
            $table->string('payee')->nullable()->index();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['direction', 'transaction_date']);
            $table->index(['fund_id', 'direction', 'transaction_date']);
            $table->index(['expense_category_id', 'transaction_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('finance_transactions');
    }
};
