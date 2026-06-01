<?php

namespace App\Console\Commands;

use App\Models\Listing;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ListingsExpireCommand extends Command
{
    protected $signature = 'listings:expire';

    protected $description = 'Deactivate listings that have passed their expiration date';

    public function handle(): int
    {
        $count = Listing::whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->where('status', 'active')
            ->update(['status' => 'inactive']);

        $this->info("{$count} expired listing(s) deactivated.");

        if ($count > 0) {
            Log::info("ListingsExpire: {$count} expired listing(s) auto-deactivated.");
        }

        return Command::SUCCESS;
    }
}
