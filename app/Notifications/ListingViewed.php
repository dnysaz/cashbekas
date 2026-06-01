<?php

namespace App\Notifications;

use App\Models\Listing;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ListingViewed extends Notification
{
    use Queueable;

    protected Listing $listing;
    protected int $totalViews;

    public function __construct(Listing $listing, int $totalViews)
    {
        $this->listing = $listing;
        $this->totalViews = $totalViews;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        $views = $this->totalViews;

        return [
            'type' => 'view',
            'title' => 'Iklan Dilihat',
            'message' => "Iklan \"{$this->listing->title}\" telah dilihat {$views} kali.",
            'listing_slug' => $this->listing->slug,
            'listing_title' => $this->listing->title,
        ];
    }
}
