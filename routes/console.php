<?php

use App\Console\Commands\ListingsExpireCommand;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Auto-deactivate expired listings every hour
Schedule::command(ListingsExpireCommand::class)->hourly();

// NOTE: Credit top-up dihapus. Kredit free hanya 5 saat registrasi.
// Jika ingin top-up manual: php artisan credits:reset
