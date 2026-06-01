<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('province')->nullable()->after('location');
            $table->string('city')->nullable()->after('province');
            $table->text('address')->nullable()->after('city');
            $table->string('phone_2', 20)->nullable()->after('phone');
            $table->string('auth_provider', 50)->nullable()->after('role')->comment('google, manual');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['province', 'city', 'address', 'phone_2', 'auth_provider']);
        });
    }
};
