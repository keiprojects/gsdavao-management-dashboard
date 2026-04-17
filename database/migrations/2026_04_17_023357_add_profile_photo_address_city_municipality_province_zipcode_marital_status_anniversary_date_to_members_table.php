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
        Schema::table('members', function (Blueprint $table) {
            $table->string('profile_photo')->nullable()->after('preferred_name');
            $table->text('address')->nullable()->after('phone');
            $table->string('city_municipality')->nullable()->after('address');
            $table->string('province')->nullable()->after('city_municipality');
            $table->string('zipcode', 20)->nullable()->after('province');
            $table->string('marital_status')->nullable()->after('birth_date');
            $table->date('anniversary_date')->nullable()->after('marital_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->dropColumn([
                'profile_photo',
                'address',
                'city_municipality',
                'province',
                'zipcode',
                'marital_status',
                'anniversary_date',
            ]);
        });
    }
};
