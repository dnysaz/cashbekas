<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class CreditResetCommand extends Command
{
    protected $signature = 'credits:reset';

    protected $description = 'Top up user credit balance to 5 if below 5 (manual use only — no monthly schedule)';

    public function handle(): void
    {
        $this->info('Topping up users with less than 5 credits...');

        $users = User::where('role', 'user')
            ->where('status', 'active')
            ->where('credit_balance', '<', 5)
            ->get();

        $count = 0;
        foreach ($users as $user) {
            $topUp = 5 - $user->credit_balance;
            $user->increment('credit_balance', $topUp);
            $user->increment('total_credits_granted', $topUp);
            $this->line("  User {$user->id} ({$user->name}): +{$topUp} credits");
            $count++;
        }

        $this->info("Done! {$count} users topped up to 5 credits.");
    }
}
