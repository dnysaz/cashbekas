<?php

namespace App\Notifications;

use App\Models\CreditPurchase;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class CreditPurchased extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public CreditPurchase $purchase,
        public int $newBalance,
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
        $paymentType = $this->purchase->payment_details['payment_type'] ?? 'Bank Transfer';
        $paymentTypeLabel = match ($paymentType) {
            'credit_card' => 'Kartu Kredit',
            'bank_transfer' => 'Transfer Bank',
            'gopay' => 'GoPay',
            'shopeepay' => 'ShopeePay',
            'qris' => 'QRIS',
            'echannel' => 'Mandiri Bill',
            'cstore' => 'Convenience Store',
            'akulaku' => 'Akulaku',
            'snap' => 'Pembayaran Online',
            default => ucwords(str_replace('_', ' ', $paymentType)),
        };

        $formattedAmount = 'Rp ' . number_format((int) $this->purchase->amount, 0, ',', '.');
        $paidAt = $this->purchase->paid_at
            ? $this->purchase->paid_at->format('d/m/Y H:i')
            : now()->format('d/m/Y H:i');

        return (new MailMessage)
            ->subject('Pembelian Kredit Berhasil — Cashbekas')
            ->greeting('Halo ' . $notifiable->name . '!')
            ->line('Pembelian kredit Anda telah berhasil diproses. Berikut detail transaksinya:')
            ->line('')
            ->line("**ID Transaksi:** {$this->purchase->transaction_id}")
            ->line("**Tanggal:** {$paidAt}")
            ->line("**Metode Pembayaran:** {$paymentTypeLabel}")
            ->line("**Jumlah Kredit:** {$this->purchase->credits} kredit")
            ->line("**Total Bayar:** {$formattedAmount}")
            ->line("**Sisa Saldo Kredit:** {$this->newBalance} kredit")
            ->line('')
            ->action('Buka Dashboard', url('/dashboard'))
            ->line('Terima kasih telah menggunakan Cashbekas!')
            ->salutation('Tim Cashbekas');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $formattedAmount = 'Rp ' . number_format((int) $this->purchase->amount, 0, ',', '.');

        return [
            'type' => 'credit',
            'title' => 'Pembelian Kredit Berhasil',
            'message' => "Pembelian {$this->purchase->credits} kredit sebesar {$formattedAmount} berhasil. Saldo Anda: {$this->newBalance} kredit.",
            'credits' => $this->purchase->credits,
            'amount' => (int) $this->purchase->amount,
        ];
    }
}
