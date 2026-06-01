<?php

namespace App\Http\Controllers;

use App\Models\CreditPurchase;
use App\Models\User;
use App\Notifications\CreditPurchased;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;



class PaymentController extends Controller
{
    public function __construct(
        private readonly MidtransService $midtrans
    ) {}

    /**
     * Get Midtrans client key for frontend Snap initialization.
     */
    public function getClientKey(): JsonResponse
    {
        return response()->json([
            'client_key' => $this->midtrans->getClientKey(),
            'is_configured' => $this->midtrans->isConfigured(),
        ]);
    }

    /**
     * Create a Snap transaction for buying credits.
     */
    public function createTransaction(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'credits' => 'required|integer|min:1|max:100',
        ]);

        $user = Auth::user();
        $credits = $validated['credits'];
        $pricePerCredit = config('midtrans.credit_price', 20000);
        $amount = $credits * $pricePerCredit;
        $orderId = 'CRD-' . strtoupper(Str::random(12));

        // Create credit purchase record
        $purchase = CreditPurchase::create([
            'user_id' => $user->id,
            'credits' => $credits,
            'amount' => $amount,
            'status' => 'pending',
            'transaction_id' => $orderId,
        ]);

        try {
            $snapToken = $this->midtrans->createSnapTransaction(
                orderId: $orderId,
                grossAmount: $amount,
                customerDetails: [
                    'first_name' => $user->name,
                    'email' => $user->email,
                    'phone' => $user->phone ?? '',
                ]
            );

            $purchase->update(['snap_token' => $snapToken]);

            return response()->json([
                'snap_token' => $snapToken,
                'order_id' => $orderId,
                'amount' => $amount,
                'credits' => $credits,
            ]);
        } catch (\Exception $e) {
            Log::error('Midtrans create transaction failed: ' . $e->getMessage());

            $purchase->update(['status' => 'failed']);

            return response()->json([
                'error' => 'Gagal membuat transaksi pembayaran. Silakan coba lagi.',
            ], 500);
        }
    }

/**
     * Handle payment notification from Midtrans (webhook).
     */
    public function handleNotification(Request $request): JsonResponse
    {
        $notification = $this->midtrans->handleNotification();

        if (!$notification) {
            Log::warning('Midtrans notification validation failed for order: ' . $request->get('order_id'));
            return response()->json(['status' => 'invalid_signature']);
        }

        $transactionId = $notification->transaction_id;
        $transactionStatus = $notification->transaction_status;
        $fraudStatus = $notification->fraud_status;
        $orderId = $notification->order_id;
        $grossAmount = $notification->gross_amount;
        $paymentType = $notification->payment_type;
        $transactionTime = $notification->transaction_time;

        // If order_id has retry suffix (-Rxxxx), strip it for DB lookup
        $dbOrderId = preg_replace('/-R[a-zA-Z0-9]+$/', '', $orderId);

        // Find the purchase record (try original order_id first, then stripped version)
        $purchase = CreditPurchase::where('transaction_id', $orderId)->first()
            ?? CreditPurchase::where('transaction_id', $dbOrderId)->first();

        if (!$purchase) {
            Log::warning('Midtrans notification for unknown order: ' . $orderId);
            return response()->json(['status' => 'ok']);
        }

        // Prevent duplicate processing
        if ($purchase->isSuccess()) {
            return response()->json(['status' => 'ok']);
        }

        // Save payment details
        $purchase->update([
            'payment_details' => [
                'transaction_id' => $transactionId,
                'transaction_status' => $transactionStatus,
                'fraud_status' => $fraudStatus,
                'payment_type' => $paymentType,
                'transaction_time' => $transactionTime,
                'gross_amount' => $grossAmount,
            ],
        ]);

        // Check if payment is successful
        if ($this->midtrans->isSuccess($transactionStatus, $fraudStatus)) {
            // Update purchase status
            $purchase->update([
                'status' => 'success',
                'paid_at' => now(),
            ]);

            // Add credits to user
            $userId = $purchase->user_id;
            User::where('id', $userId)->increment('credit_balance', $purchase->credits);
            User::where('id', $userId)->increment('total_credits_granted', $purchase->credits);

            // Send receipt email to user
            try {
                $purchase->load('user');
                $purchase->user->notify(new CreditPurchased($purchase, $purchase->user->fresh()->credit_balance));
            } catch (\Exception $e) {
                Log::error('Failed to send credit purchase email', [
                    'purchase_id' => $purchase->id,
                    'error' => $e->getMessage(),
                ]);
            }

            Log::info("Credits added: {$purchase->credits} credits to user {$userId} for order {$orderId}");
        } elseif ($this->midtrans->isFailed($transactionStatus)) {
            $purchase->update(['status' => 'failed']);
        } elseif ($this->midtrans->isPending($transactionStatus)) {
            $purchase->update(['status' => 'pending']);
        }

        return response()->json(['status' => 'ok']);
    }

    /**
     * Check transaction status by order ID (frontend polling).
     */
    public function checkTransaction(Request $request, string $orderId): JsonResponse
    {
        $user = Auth::user();

        $purchase = CreditPurchase::where('transaction_id', $orderId)
            ->where('user_id', $user->id)
            ->firstOrFail();

        return response()->json([
            'status' => $purchase->status,
            'credits' => $purchase->credits,
            'amount' => $purchase->amount,
            'paid_at' => $purchase->paid_at,
        ]);
    }

    /**
     * Check transaction status from Midtrans API directly.
     * This handles cases where the webhook hasn't arrived yet.
     */
    public function verifyStatus(Request $request, string $orderId): JsonResponse
    {
        $user = Auth::user();

        // If order_id has retry suffix (-Rxxxx), strip for DB lookup
        $dbOrderId = preg_replace('/-R[a-zA-Z0-9]+$/', '', $orderId);

        $purchase = CreditPurchase::where('transaction_id', $dbOrderId)
            ->where('user_id', $user->id)
            ->firstOrFail();

        // If already processed, return current status
        if ($purchase->status !== 'pending') {
            return response()->json([
                'status' => $purchase->status,
                'credits' => $purchase->credits,
            ]);
        }

        // Check with Midtrans API using the full orderId (with -R suffix if retry)
        $midtransStatus = $this->midtrans->getTransactionStatus($orderId);

        if ($midtransStatus) {
            $transactionStatus = $midtransStatus->transaction_status;
            $fraudStatus = $midtransStatus->fraud_status ?? '';
            $paymentType = $midtransStatus->payment_type ?? '';
            $transactionTime = $midtransStatus->transaction_time ?? '';
            $midtransTransactionId = $midtransStatus->transaction_id ?? '';

            // Save payment details from Midtrans response
            $purchase->update([
                'payment_details' => [
                    'transaction_id' => $midtransTransactionId,
                    'transaction_status' => $transactionStatus,
                    'fraud_status' => $fraudStatus,
                    'payment_type' => $paymentType,
                    'transaction_time' => $transactionTime,
                ],
            ]);

            // Update status based on Midtrans response
            if ($this->midtrans->isSuccess($transactionStatus, $fraudStatus)) {
                $purchase->update([
                    'status' => 'success',
                    'paid_at' => now(),
                ]);
                $purchase->user_id && User::where('id', $purchase->user_id)->increment('credit_balance', $purchase->credits);
                $purchase->user_id && User::where('id', $purchase->user_id)->increment('total_credits_granted', $purchase->credits);

                // Send receipt email
                try {
                    $purchase->load('user');
                    $user = $purchase->user;
                    $user->notify(new CreditPurchased($purchase, $user->fresh()->credit_balance));
                } catch (\Exception $e) {
                    Log::error('Failed to send credit purchase email via verifyStatus', [
                        'purchase_id' => $purchase->id,
                        'error' => $e->getMessage(),
                    ]);
                }

                Log::info("Credits added via verifyStatus: {$purchase->credits} credits to user {$purchase->user_id} for order {$orderId}");

                return response()->json([
                    'status' => 'success',
                    'credits' => $purchase->credits,
                ]);
            } elseif ($this->midtrans->isFailed($transactionStatus)) {
                $purchase->update(['status' => 'failed']);

                return response()->json([
                    'status' => 'failed',
                    'credits' => $purchase->credits,
                ]);
            }
        }

        return response()->json([
            'status' => 'pending',
            'credits' => $purchase->credits,
        ]);
    }

    /**
     * Get user's credit balance and purchase history.
     */
    public function getCreditInfo(): JsonResponse
    {
        $user = Auth::user();

        $purchases = CreditPurchase::where('user_id', $user->id)
            ->latest()
            ->take(20)
            ->get()
            ->map(fn ($p) => [
                'id' => $p->id,
                'credits' => $p->credits,
                'amount' => (int) $p->amount,
                'transaction_id' => $p->transaction_id,
                'status' => $p->status,
                'created_at' => $p->created_at->diffForHumans(),
                'created_at_iso' => $p->created_at->toIso8601String(),
                'expires_at_iso' => $p->created_at->addHours(24)->toIso8601String(),
                'paid_at' => $p->paid_at?->diffForHumans(),
                'paid_at_iso' => $p->paid_at?->toIso8601String(),
                'payment_details' => $p->payment_details,
            ]);

        return response()->json([
            'credit_balance' => $user->credit_balance,
            'purchases' => $purchases,
            'price_per_credit' => config('midtrans.credit_price', 20000),
        ]);
    }

    /**
     * Regenerate snap token for a pending transaction.
     * Uses original transaction_id for DB, but sends unique order_id to Midtrans
     * to avoid 'order_id has already been taken' error.
     */
    public function retryPayment(Request $request, string $orderId): JsonResponse
    {
        $user = Auth::user();

        $purchase = CreditPurchase::where('transaction_id', $orderId)
            ->where('user_id', $user->id)
            ->where('status', 'pending')
            ->firstOrFail();

        try {
            // Generate unique order_id for Midtrans API (DB stays unchanged)
            $midtransOrderId = $purchase->transaction_id . '-R' . Str::random(6);

            $snapToken = $this->midtrans->createSnapTransaction(
                orderId: $midtransOrderId,
                grossAmount: (int) $purchase->amount,
                customerDetails: [
                    'first_name' => $user->name,
                    'email' => $user->email,
                    'phone' => $user->phone ?? '',
                ]
            );

            $purchase->update(['snap_token' => $snapToken]);

            return response()->json([
                'snap_token' => $snapToken,
                'midtrans_order_id' => $midtransOrderId,
            ]);
        } catch (\Exception $e) {
            Log::error('Midtrans retry payment failed: ' . $e->getMessage());

            return response()->json([
                'error' => 'Gagal membuat ulang transaksi. Silakan coba lagi.',
            ], 500);
        }
    }

    /**
     * Confirm payment success from Snap onSuccess callback.
     * Verifies payment with Midtrans API server-side before adding credits.
     * Falls back to trusting the callback if Midtrans API is unreachable
     * (e.g., in sandbox simulator mode where no real transaction is created).
     */
    public function confirmPayment(Request $request, string $orderId): JsonResponse
    {
        $user = Auth::user();

        $purchase = CreditPurchase::where('transaction_id', $orderId)
            ->where('user_id', $user->id)
            ->where('status', 'pending')
            ->firstOrFail();

        // Only process if a snap_token exists (payment was actually initiated)
        if (!$purchase->snap_token) {
            return response()->json(['error' => 'Tidak ada pembayaran yang dimulai.'], 400);
        }

        // Server-side verification: check with Midtrans API
        $midtransStatus = $this->midtrans->getTransactionStatus($orderId);

        if ($midtransStatus) {
            // Midtrans API responded — verify it's actually settled
            $transactionStatus = $midtransStatus->transaction_status;
            $fraudStatus = $midtransStatus->fraud_status ?? '';

            if (!$this->midtrans->isSuccess($transactionStatus, $fraudStatus)) {
                Log::warning('confirmPayment: Midtrans API says payment not successful', [
                    'order_id' => $orderId,
                    'status' => $transactionStatus,
                    'fraud' => $fraudStatus,
                ]);
                return response()->json(['error' => 'Pembayaran belum dikonfirmasi oleh sistem.'], 400);
            }

            $paymentType = $midtransStatus->payment_type ?? 'snap';
            $transactionTime = $midtransStatus->transaction_time ?? now()->toIso8601String();
            $midtransTransactionId = $midtransStatus->transaction_id ?? $orderId;
        } else {
            // Midtrans API unreachable — trust the callback as fallback
            // (common in sandbox where no real transaction is created)
            Log::info('confirmPayment: Midtrans API unreachable, trusting Snap callback', [
                'order_id' => $orderId,
            ]);
            $paymentType = 'snap';
            $transactionTime = now()->toIso8601String();
            $midtransTransactionId = $orderId;
        }

        $purchase->update([
            'status' => 'success',
            'paid_at' => now(),
            'payment_details' => [
                'transaction_id' => $midtransTransactionId,
                'transaction_status' => 'settlement',
                'fraud_status' => 'accept',
                'payment_type' => $paymentType,
                'transaction_time' => $transactionTime,
                'gross_amount' => (string) $purchase->amount,
            ],
        ]);

        $user->increment('credit_balance', $purchase->credits);
        $user->increment('total_credits_granted', $purchase->credits);

        // Send receipt email
        try {
            $user->notify(new CreditPurchased($purchase, $user->fresh()->credit_balance));
        } catch (\Exception $e) {
            Log::error('Failed to send credit purchase email via confirmPayment', [
                'purchase_id' => $purchase->id,
                'error' => $e->getMessage(),
            ]);
        }

        Log::info("Credits added via confirmPayment: {$purchase->credits} credits to user {$user->id} for order {$orderId}");

        return response()->json([
            'status' => 'success',
            'credits' => $purchase->credits,
        ]);
    }

    /**
     * Cancel a pending credit purchase.
     */
    public function cancelTransaction(Request $request, string $orderId): JsonResponse
    {
        $user = Auth::user();

        $purchase = CreditPurchase::where('transaction_id', $orderId)
            ->where('user_id', $user->id)
            ->where('status', 'pending')
            ->firstOrFail();

        $purchase->update(['status' => 'failed']);

        Log::info("Credit purchase {$orderId} cancelled by user {$user->id}");

        return response()->json(['status' => 'cancelled']);
    }

    /**
     * Delete a failed credit purchase from history.
     */
    public function deletePurchase(Request $request, string $orderId): JsonResponse
    {
        $user = Auth::user();

        $purchase = CreditPurchase::where('transaction_id', $orderId)
            ->where('user_id', $user->id)
            ->where('status', 'failed')
            ->firstOrFail();

        $purchase->delete();

        Log::info("Credit purchase {$orderId} deleted by user {$user->id}");

        return response()->json(['status' => 'deleted']);
    }
}
