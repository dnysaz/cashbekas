<?php

namespace App\Notifications;

use App\Models\Listing;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ListingDeleted extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public Listing $listing,
        public string $action = 'dihapus', // dihapus, ditolak, di-nonaktifkan
        public ?string $reason = null,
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
        $subject = match($this->action) {
            'ditolak' => 'Iklan Ditolak: ' . $this->listing->title,
            'dihapus' => 'Iklan Dihapus: ' . $this->listing->title,
            default => 'Iklan Diubah: ' . $this->listing->title,
        };

        $mail = (new MailMessage)
            ->subject($subject)
            ->greeting('Halo!')
            ->line("Iklan \"**{$this->listing->title}**\" telah {$this->action}.");

        if ($this->reason) {
            $mail->line("Alasan: {$this->reason}");
        }

        $mail->line('Jika ada pertanyaan, silakan hubungi tim Cashbekas.')
            ->salutation('Tim Cashbekas');

        return $mail;
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $title = match($this->action) {
            'ditolak' => 'Iklan Ditolak',
            'dihapus' => 'Iklan Dihapus',
            default => 'Iklan Diubah',
        };

        return [
            'type' => 'moderation',
            'title' => $title,
            'message' => "Iklan \"{$this->listing->title}\" telah {$this->action}." . ($this->reason ? " Alasan: {$this->reason}" : ''),
            'listing_slug' => $this->listing->slug,
        ];
    }
}
