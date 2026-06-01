<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 20)->nullable()->after('email');
            $table->string('avatar')->nullable()->after('password');
            $table->string('location')->nullable()->after('avatar');
            $table->text('bio')->nullable()->after('location');
            $table->timestamp('phone_verified_at')->nullable()->after('bio');
            $table->string('role')->default('user')->after('phone_verified_at');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone', 'avatar', 'location', 'bio', 'phone_verified_at', 'role']);
        });
    }
};
