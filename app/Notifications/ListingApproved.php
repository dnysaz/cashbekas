<?php

namespace App\Notifications;

use App\Models\Listing;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ListingApproved extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public Listing $listing,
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
        $url = url('/listing/' . $this->listing->slug);

        return (new MailMessage)
            ->subject('Iklan Disetujui: ' . $this->listing->title)
            ->greeting('Halo!')
            ->line("Iklan Anda \"**{$this->listing->title}**\" telah disetujui dan sekarang tayang di Cashbekas!")
            ->line("Harga: Rp " . number_format((float) $this->listing->price, 0, ',', '.'))
            ->action('Lihat Iklan', $url)
            ->line('Semoga cepat laku!')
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
            'title' => 'Iklan Disetujui',
            'message' => "Iklan \"{$this->listing->title}\" Anda telah disetujui dan sekarang tayang.",
            'listing_slug' => $this->listing->slug,
        ];
    }
}
