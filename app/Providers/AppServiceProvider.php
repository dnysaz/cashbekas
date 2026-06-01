<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        // Rate limiter for AI moderation — max 10 listings per minute
        RateLimiter::for('moderation', function (object $job) {
            return Limit::perMinute(10);
        });

        // Load runtime settings from database into config.
        // These override .env-based defaults and persist across requests.
        // Settings are saved via admin panel (updateAds, updateMidtrans, etc.).
        $this->loadRuntimeConfig();
    }

    /**
     * Load settings from DB into Laravel config at boot time.
     * Safe to call before migrations — silently skips if table doesn't exist.
     */
    private function loadRuntimeConfig(): void
    {
        try {
            // Check if settings table exists before attempting to read
            if (!\Illuminate\Support\Facades\Schema::hasTable('settings')) {
                return;
            }

            $dbSettings = \App\Models\Setting::getAll();

            // Map DB keys → config keys for admin settings
            $adminMapping = [
                'moderation_required' => 'admin.moderation_required',
                'max_listings_per_user' => 'admin.max_listings_per_user',
                'listing_active_days' => 'admin.listing_active_days',
                'listing_auto_approve' => 'admin.listing_auto_approve',
                'ai_moderation_enabled' => 'admin.ai_moderation_enabled',
                'deepseek_api_key' => 'admin.deepseek_api_key',
            ];

            foreach ($adminMapping as $dbKey => $configKey) {
                if (isset($dbSettings[$dbKey]) && $dbSettings[$dbKey] !== '') {
                    $value = $dbSettings[$dbKey];
                    // Convert string booleans to actual booleans
                    if ($value === 'true') $value = true;
                    elseif ($value === 'false') $value = false;
                    // Convert numeric strings to integers
                    elseif (is_numeric($value) && !str_contains($value, '.')) {
                        $value = (int) $value;
                    }
                    config()->set($configKey, $value);
                }
            }

            // Map DB keys → config keys for Midtrans
            $midtransMapping = [
                'midtrans_server_key' => 'midtrans.server_key',
                'midtrans_client_key' => 'midtrans.client_key',
                'midtrans_is_production' => 'midtrans.is_production',
                'credit_price' => 'midtrans.credit_price',
            ];

            foreach ($midtransMapping as $dbKey => $configKey) {
                if (isset($dbSettings[$dbKey]) && $dbSettings[$dbKey] !== '') {
                    $value = $dbSettings[$dbKey];
                    if ($value === 'true') $value = true;
                    elseif ($value === 'false') $value = false;
                    elseif (is_numeric($value) && !str_contains($value, '.')) {
                        $value = (int) $value;
                    }
                    config()->set($configKey, $value);
                }
            }
        } catch (\Exception $e) {
            // Table might not exist yet (before first migration)
            // Silently skip to avoid crashing during setup
        }
    }
}
