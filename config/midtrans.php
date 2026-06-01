<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Midtrans Payment Gateway
    |--------------------------------------------------------------------------
    |
    | Configuration for Midtrans payment gateway integration.
    | Keys are stored in .env and configurable via admin settings.
    |
    */

    'server_key' => env('MIDTRANS_SERVER_KEY', ''),
    'client_key' => env('MIDTRANS_CLIENT_KEY', ''),
    'is_production' => env('MIDTRANS_IS_PRODUCTION', false),

    /*
    |--------------------------------------------------------------------------
    | Credit Pricing
    |--------------------------------------------------------------------------
    |
    | Price per credit in Indonesian Rupiah (IDR).
    | Users buy credits to create listings.
    |
    */

    'credit_price' => (int) env('CREDIT_PRICE', 5000),
];
