<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call(CategorySeeder::class);
        $this->call(SettingSeeder::class);

        // Create admin user (from env or defaults)
        // NOTE: Run this seeder BEFORE php artisan config:cache on production
        // because env() doesn't work after config caching.
        User::factory()->create([
            'name' => env('ADMIN_NAME', 'Admin CashBekas'),
            'username' => 'admin-cashbekas',
            'email' => env('ADMIN_EMAIL', 'admin@cashbekas.com'),
            'phone' => '081234567891',
            'location' => 'Jakarta Selatan',
            'bio' => 'Admin CashBekas',
            'password' => bcrypt(env('ADMIN_PASSWORD', 'password')),
            'role' => 'admin',
        ]);
    }
}
