<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add credit_balance to users table
        Schema::table('users', function (Blueprint $table) {
            $table->integer('credit_balance')->default(5)->after('status');
            $table->timestamp('credits_reset_at')->nullable()->after('credit_balance');
        });

        // Create credit_purchases table
        Schema::create('credit_purchases', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->integer('credits');
            $table->decimal('amount', 12, 2);
            $table->string('status')->default('pending'); // pending, success, failed, expired
            $table->string('transaction_id')->nullable()->unique();
            $table->string('snap_token')->nullable();
            $table->json('payment_details')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('credit_purchases');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['credit_balance', 'credits_reset_at']);
        });
    }
};
