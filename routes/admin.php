<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\CategoryController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    // Dashboard
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::get('/stats', [AdminDashboardController::class, 'stats'])->name('stats');

    // Users (use username for route model binding)
    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::get('/users/{user:username}', [AdminController::class, 'userDetail'])->name('users.detail');
    Route::post('/users/{user:username}/status', [AdminController::class, 'updateUserStatus'])->name('users.status');
    Route::post('/users/{user:username}/credits', [AdminController::class, 'updateUserCredits'])->name('users.credits');

    // Ads / Listings (use slug for route model binding)
    Route::get('/ads', [AdminController::class, 'ads'])->name('ads');
    Route::get('/ads/{listing:slug}', [AdminController::class, 'adDetail'])->name('ads.detail');
    Route::get('/ads/{listing:slug}/preview', [AdminController::class, 'previewListing'])->name('ads.preview');
    Route::post('/ads/{listing:slug}/moderate', [AdminController::class, 'moderateListing'])->name('ads.moderate');
    Route::post('/ads/{listing:slug}/status', [AdminController::class, 'updateListingStatus'])->name('ads.status');

    // Google Ads
    Route::get('/google-ads', [AdminController::class, 'googleAds'])->name('google-ads');
    Route::post('/google-ads', [AdminController::class, 'updateGoogleAds'])->name('google-ads.update');

    // Credit Purchases
    Route::get('/credits', [AdminController::class, 'credits'])->name('credits');

    // Categories
    Route::get('/categories', [CategoryController::class, 'index'])->name('categories');
    Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::post('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');
    Route::post('/categories/{category}/remove-icon', [CategoryController::class, 'removeIcon'])->name('categories.remove-icon');

    // Reports
    Route::get('/reports', [AdminController::class, 'reports'])->name('reports');
    Route::post('/reports/{report}/status', [AdminController::class, 'updateReportStatus'])->name('reports.status');

    // Settings
    Route::get('/settings', [AdminController::class, 'settings'])->name('settings');
    Route::post('/settings/update-general', [AdminController::class, 'updateGeneral'])->name('settings.update-general');
    Route::post('/settings/update-seo', [AdminController::class, 'updateSeo'])->name('settings.update-seo');
    Route::post('/settings/update-content', [AdminController::class, 'updateContent'])->name('settings.update-content');
    Route::post('/settings/upload-logo', [AdminController::class, 'uploadLogo'])->name('settings.upload-logo');
    Route::delete('/settings/remove-logo', [AdminController::class, 'removeLogo'])->name('settings.remove-logo');
    Route::post('/settings/upload-og-image', [AdminController::class, 'uploadOgImage'])->name('settings.upload-og-image');
    Route::delete('/settings/remove-og-image', [AdminController::class, 'removeOgImage'])->name('settings.remove-og-image');
    Route::post('/settings/update-midtrans', [AdminController::class, 'updateMidtrans'])->name('settings.update-midtrans');
    Route::post('/settings/update-social', [AdminController::class, 'updateSocial'])->name('settings.update-social');
    Route::post('/settings/update-ads', [AdminController::class, 'updateAds'])->name('settings.update-ads');
});
