<?php

namespace App\Jobs;

use App\Models\Listing;
use App\Notifications\ListingApproved;
use App\Notifications\ListingRejected;
use App\Services\ListingModerationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUniqueUntilProcessing;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\Middleware\RateLimited;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ModerateListingJob implements ShouldQueue, ShouldBeUniqueUntilProcessing
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 10; // seconds between retries

    /**
     * Create a new job instance.
     */
    public function __construct(
        public Listing $listing
    ) {
        $this->onQueue('moderation');
    }

    /**
     * Get the middleware the job should pass through.
     *
     * Max 10 jobs per minute — sequential execution per listing.
     */
    public function middleware(): array
    {
        return [
            (new RateLimited('moderation'))
                ->dontRelease(), // Don't release back to queue, just block
        ];
    }

    /**
     * The unique ID for the job's lock.
     * Ensures only one moderation job per listing at a time.
     */
    public function uniqueId(): string
    {
        return 'moderate-listing-' . $this->listing->id;
    }

    /**
     * Execute the job.
     */
    public function handle(ListingModerationService $moderator): void
    {
        // Refresh listing from DB
        $this->listing->refresh();

        // Skip if listing is already deleted or not pending
        if ($this->listing->trashed() || $this->listing->moderation_status !== 'pending') {
            return;
        }

        $result = $moderator->moderate(
            $this->listing->title,
            $this->listing->description,
            $this->listing->price
        );

        if ($result['approved']) {
            $this->listing->update([
                'moderation_status' => 'approved',
                'status' => 'active',
            ]);

            // Notify the listing owner about approval
            try {
                $this->listing->user->notify(new ListingApproved($this->listing));
            } catch (\Exception $e) {
                Log::error('Failed to send approval notification', [
                    'listing_id' => $this->listing->id,
                    'error' => $e->getMessage(),
                ]);
            }

            Log::info('Listing approved by moderator', [
                'listing_id' => $this->listing->id,
                'title' => $this->listing->title,
            ]);
        } else {
            $this->listing->update([
                'moderation_status' => 'rejected',
                'moderation_note' => $result['reason'],
                'status' => 'inactive',
            ]);

            // Notify the listing owner
            try {
                $this->listing->user->notify(new ListingRejected(
                    $this->listing,
                    $result['reason'] ?? 'Iklan melanggar aturan Cashbekas.'
                ));
            } catch (\Exception $e) {
                Log::error('Failed to send rejection notification', [
                    'listing_id' => $this->listing->id,
                    'error' => $e->getMessage(),
                ]);
            }

            Log::info('Listing rejected by moderator', [
                'listing_id' => $this->listing->id,
                'title' => $this->listing->title,
                'reason' => $result['reason'],
            ]);
        }
    }

    /**
     * Handle a job failure.
     */
    public function failed(\Throwable $exception): void
    {
        Log::error('ModerateListingJob failed', [
            'listing_id' => $this->listing->id,
            'error' => $exception->getMessage(),
        ]);

        // If job exhausted retries, reject the listing for safety
        try {
            $this->listing->update([
                'moderation_status' => 'rejected',
                'moderation_note' => 'Sistem moderasi tidak dapat memproses iklan ini. Silakan coba publikasikan ulang.',
                'status' => 'inactive',
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to auto-reject listing after moderation failure', [
                'listing_id' => $this->listing->id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
