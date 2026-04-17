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
        Schema::table('users', function (Blueprint $table) {
            $table->string('profile_photo')->nullable()->after('password');
            $table->text('address')->nullable()->after('profile_photo');
            $table->string('city_municipality')->nullable()->after('address');
            $table->string('province')->nullable()->after('city_municipality');
            $table->string('zipcode', 20)->nullable()->after('province');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'profile_photo',
                'address',
                'city_municipality',
                'province',
                'zipcode',
            ]);
        });
    }
};
