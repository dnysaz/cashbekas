<?php

namespace App\Notifications;

use App\Models\Listing;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ListingFavorited extends Notification
{
    use Queueable;

    protected Listing $listing;
    protected User $actor;

    public function __construct(Listing $listing, User $actor)
    {
        $this->listing = $listing;
        $this->actor = $actor;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'type' => 'favorite',
            'title' => 'Iklan Disukai',
            'message' => "{$this->actor->name} menyukai iklan \"{$this->listing->title}\".",
            'listing_slug' => $this->listing->slug,
            'actor_name' => $this->actor->name,
            'actor_username' => $this->actor->username,
            'listing_title' => $this->listing->title,
        ];
    }
}
