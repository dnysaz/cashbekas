<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/api/listings/more', [HomeController::class, 'loadMoreListings'])->name('listings.load-more');

// Public pages (loaded from settings)
Route::get('/terms', [HomeController::class, 'publicPage'])->name('terms');
Route::get('/privacy', [HomeController::class, 'publicPage'])->name('privacy');
Route::get('/about', [HomeController::class, 'publicPage'])->name('about');
Route::get('/contact', [HomeController::class, 'publicPage'])->name('contact');

Route::middleware('auth')->group(function () {
    Route::get('/listing/{slug}', [HomeController::class, 'show'])->name('listings.show');
    Route::get('/search', [HomeController::class, 'search'])->name('search');
    Route::get('/listings', [HomeController::class, 'allListings'])->name('listings.index');
    Route::get('/user/{username}', [HomeController::class, 'showProfile'])->name('user.profile');

    Route::get('/dashboard', [App\Http\Controllers\DashboardController::class, 'index'])
        ->middleware('verified')
        ->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Listing CRUD
    Route::post('/listings', [App\Http\Controllers\DashboardController::class, 'store'])->name('listings.store');
    Route::put('/listings/{id}', [App\Http\Controllers\DashboardController::class, 'update'])->name('listings.update');
    Route::delete('/listings/{id}', [App\Http\Controllers\DashboardController::class, 'destroy'])->name('listings.destroy');

    // Dashboard profile routes
    Route::patch('/dashboard/profile', [App\Http\Controllers\DashboardController::class, 'updateProfile'])->name('dashboard.profile.update');
    Route::post('/dashboard/avatar', [App\Http\Controllers\DashboardController::class, 'updateAvatar'])->name('dashboard.avatar.update');
    Route::delete('/dashboard/avatar', [App\Http\Controllers\DashboardController::class, 'removeAvatar'])->name('dashboard.avatar.remove');
    Route::put('/dashboard/password', [App\Http\Controllers\DashboardController::class, 'updatePassword'])->name('dashboard.password.update');

    // Favorites
    Route::post('/favorites/toggle', [App\Http\Controllers\FavoriteController::class, 'toggle'])->name('favorites.toggle');
    Route::get('/favorites/check/{listingId}', [App\Http\Controllers\FavoriteController::class, 'check'])->name('favorites.check');

    // Credit / Payment routes
    Route::post('/credits/create-transaction', [App\Http\Controllers\PaymentController::class, 'createTransaction'])->name('credits.create-transaction');
    Route::get('/credits/{orderId}/check', [App\Http\Controllers\PaymentController::class, 'checkTransaction'])->name('credits.check');
    Route::post('/credits/{orderId}/retry', [App\Http\Controllers\PaymentController::class, 'retryPayment'])->name('credits.retry');
    Route::get('/credits/info', [App\Http\Controllers\PaymentController::class, 'getCreditInfo'])->name('credits.info');
    Route::post('/credits/{orderId}/cancel', [App\Http\Controllers\PaymentController::class, 'cancelTransaction'])->name('credits.cancel');
    Route::delete('/credits/{orderId}/delete', [App\Http\Controllers\PaymentController::class, 'deletePurchase'])->name('credits.delete');
    Route::get('/credits/{orderId}/verify-status', [App\Http\Controllers\PaymentController::class, 'verifyStatus'])->name('credits.verify-status');
    Route::post('/credits/{orderId}/confirm', [App\Http\Controllers\PaymentController::class, 'confirmPayment'])->name('credits.confirm');
    Route::get('/midtrans/client-key', [App\Http\Controllers\PaymentController::class, 'getClientKey'])->name('midtrans.client-key');

    // Notifications
    Route::post('/notifications/{id}/read', [App\Http\Controllers\DashboardController::class, 'markNotificationRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [App\Http\Controllers\DashboardController::class, 'markAllNotificationsRead'])->name('notifications.read-all');
});

// Report a listing
Route::post('/report/{listing:slug}', [App\Http\Controllers\ReportController::class, 'store'])->name('report.store');

// Midtrans payment notification webhook (no auth)
Route::post('/payments/notification', [App\Http\Controllers\PaymentController::class, 'handleNotification'])->name('payments.notification');

// Storage proxy for R2 images (catches /media/* — proxies from R2 with local fallback)
Route::get('/media/{path}', [App\Http\Controllers\StorageProxyController::class, 'serve'])
    ->where('path', '.*')
    ->name('media.proxy');

require __DIR__.'/auth.php';
require __DIR__.'/admin.php';
