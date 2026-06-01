<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Admin Settings
    |--------------------------------------------------------------------------
    |
    | These values are used throughout the admin panel.
    | They can be overridden via .env or database settings.
    |
    */

    'admin_email' => env('ADMIN_EMAIL', 'admin@cashbekas.com'),

    'moderation_required' => env('MODERATION_REQUIRED', true),

    'max_listings_per_user' => (int) env('MAX_LISTINGS_PER_USER', 5),

    'listing_active_days' => (int) env('LISTING_ACTIVE_DAYS', 30),

    'listing_auto_approve' => env('LISTING_AUTO_APPROVE', false),

    /*
    |--------------------------------------------------------------------------
    | AI Moderation
    |--------------------------------------------------------------------------
    */

    'ai_moderation_enabled' => env('AI_MODERATION_ENABLED', true),

    'deepseek_api_key' => env('DEEPSEEK_API_KEY', ''),
];
