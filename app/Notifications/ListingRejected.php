<?php

namespace App\Notifications;

use App\Models\Listing;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ListingRejected extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public Listing $listing,
        public string $reason,
    ) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Iklan Ditolak: ' . $this->listing->title)
            ->greeting('Halo!')
            ->line("Iklan \"**{$this->listing->title}**\" Anda ditolak oleh moderator.")
            ->line("**Alasan:** {$this->reason}")
            ->line('Silakan perbaiki iklan sesuai ketentuan dan publikasikan ulang.')
            ->action('Buka Dashboard', url('/dashboard'))
            ->salutation('Tim Cashbekas');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'moderation',
            'title' => 'Iklan Ditolak',
            'message' => "Iklan \"{$this->listing->title}\" ditolak oleh moderator. Alasan: {$this->reason}",
            'listing_slug' => $this->listing->slug,
        ];
    }
}
