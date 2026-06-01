<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class BackfillTotalCreditsGranted extends Command
{
    protected $signature = 'credits:backfill-total-granted';

    protected $description = 'Backfill total_credits_granted for users with incorrect values (missed increment in confirmPayment)';

    public function handle(): void
    {
        $this->info('Backfilling total_credits_granted...');

        $users = User::all();
        $count = 0;

        foreach ($users as $user) {
            $listingsCount = $user->listings()->count();
            $correctTotal = $user->credit_balance + $listingsCount;

            if ($user->total_credits_granted < $correctTotal) {
                $user->total_credits_granted = $correctTotal;
                $user->save();
                $this->line("  User {$user->id} ({$user->name}): {$user->total_credits_granted} → {$correctTotal}");
                $count++;
            }
        }

        $this->info("Done! {$count} users updated.");
    }
}
