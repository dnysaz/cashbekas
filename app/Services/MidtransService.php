<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use Midtrans\Config;
use Midtrans\Snap;
use Midtrans\Notification;
use Midtrans\Transaction;

class MidtransService
{
    public function __construct()
    {
        $serverKey = config('midtrans.server_key');
        $isProduction = config('midtrans.is_production', false);

        Config::$serverKey = $serverKey;
        Config::$isProduction = $isProduction;
        Config::$isSanitized = true;
        Config::$is3ds = true;
    }

    /**
     * Check if Midtrans is configured.
     */
    public function isConfigured(): bool
    {
        $serverKey = config('midtrans.server_key');
        $clientKey = config('midtrans.client_key');
        return !empty($serverKey) && !empty($clientKey);
    }

    /**
     * Get the Snap client key for frontend.
     */
    public function getClientKey(): ?string
    {
        return config('midtrans.client_key');
    }

    /**
     * Generate Snap token for a transaction.
     */
    public function createSnapTransaction(string $orderId, int $grossAmount, array $customerDetails = []): string
    {
        $params = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => $grossAmount,
            ],
            'customer_details' => $customerDetails,
        ];

        return Snap::getSnapToken($params);
    }

    /**
      * Handle payment notification from Midtrans.
      * Validates signature to ensure notification is authentic.
      */
    public function handleNotification(): ?Notification
    {
        try {
            $notification = new Notification();
        } catch (\Exception $e) {
            Log::error('Midtrans Notification construction failed: ' . $e->getMessage());
            return null;
        }
        
        // Validate signature
        $orderId = $notification->order_id;
        $statusCode = $notification->status_code;
        $grossAmount = $notification->gross_amount;
        $serverKey = config('midtrans.server_key');
        $signatureKey = request()->header('X-Signature-Key');
        
        if (!$this->validateSignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
            Log::warning('Invalid Midtrans signature for order: ' . $orderId);
            return null;
        }
        
        return $notification;
    }

    /**
      * Validate notification signature from Midtrans.
      */
    public function validateSignature(string $orderId, string $statusCode, string $grossAmount, ?string $signatureKey): bool
    {
        if (empty($signatureKey)) {
            return false;
        }
        
        $serverKey = config('midtrans.server_key');
        $expectedSignature = hash('sha512', $orderId . $statusCode . $grossAmount . $serverKey);
        
        return hash_equals($expectedSignature, $signatureKey);
    }

    /**
     * Check if transaction status is success/paid.
     */
    public function isSuccess(string $transactionStatus, string $fraudStatus): bool
    {
        $successStatuses = ['capture', 'settlement'];
        $successFraud = ['accept'];

        return in_array($transactionStatus, $successStatuses)
            && in_array($fraudStatus, $successFraud);
    }

    /**
     * Check if transaction is pending.
     */
    public function isPending(string $transactionStatus): bool
    {
        return $transactionStatus === 'pending';
    }

    /**
     * Check if transaction was denied/expired/cancelled.
     */
    public function isFailed(string $transactionStatus): bool
    {
        $failedStatuses = ['deny', 'expire', 'cancel'];
        return in_array($transactionStatus, $failedStatuses);
    }

    /**
     * Get transaction status from Midtrans API by order ID.
     * Returns the full status response object from Midtrans.
     */
    public function getTransactionStatus(string $orderId): ?object
    {
        try {
            return Transaction::status($orderId);
        } catch (\Exception $e) {
            Log::error('Midtrans getTransactionStatus failed: ' . $e->getMessage());
            return null;
        }
    }
}
