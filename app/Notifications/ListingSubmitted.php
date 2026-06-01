<?php

namespace App\Notifications;

use App\Models\Listing;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ListingSubmitted extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public Listing $listing,
        public User $user,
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
        $listingUrl = url('/listing/' . $this->listing->slug);
        $adminUrl = url('/admin/ads/' . $this->listing->slug);

        return (new MailMessage)
            ->subject('Iklan Baru: ' . $this->listing->title)
            ->greeting('Halo Admin!')
            ->line('Ada iklan baru yang perlu dimoderasi:')
            ->line("Judul: {$this->listing->title}")
            ->line("Penjual: {$this->user->name} ({$this->user->email})")
            ->line("Harga: Rp " . number_format($this->listing->price, 0, ',', '.'))
            ->line("Kategori: " . ($this->listing->category?->name ?? '-'))
            ->action('Lihat & Moderasi', $adminUrl)
            ->salutation('Sistem Cashbekas');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'listing_submitted',
            'title' => 'Iklan Baru',
            'message' => "Iklan \"{$this->listing->title}\" oleh {$this->user->name} perlu dimoderasi.",
            'listing_slug' => $this->listing->slug,
        ];
    }
}
