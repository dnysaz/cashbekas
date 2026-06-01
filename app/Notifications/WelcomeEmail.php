<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class WelcomeEmail extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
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
        return (new MailMessage)
            ->subject('Selamat Datang di Cashbekas!')
            ->greeting("Halo {$this->user->name}!")
            ->line('Terima kasih telah mendaftar di Cashbekas — marketplace jual-beli barang bekas terpercaya.')
            ->line('Akun Anda sudah aktif dan siap digunakan. Berikut yang bisa Anda lakukan sekarang:')
            ->action('Mulai Berjualan', url('/dashboard'))
            ->line('Anda mendapatkan kredit gratis untuk memasang iklan pertama Anda!')
            ->line('Jika ada pertanyaan, jangan ragu untuk menghubungi kami.')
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
            'type' => 'welcome',
            'title' => 'Selamat Datang!',
            'message' => 'Selamat datang di Cashbekas! Akun Anda sudah aktif.',
        ];
    }
}
