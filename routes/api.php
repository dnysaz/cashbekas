<?php

use App\Http\Controllers\Api\FooterController;
use App\Http\Controllers\Api\ListingSearchController;
use Illuminate\Support\Facades\Route;

Route::get('/listings/search', [ListingSearchController::class, 'search']);
Route::get('/footer/categories', [FooterController::class, 'categories']);
Route::get('/footer/settings', [FooterController::class, 'settings']);
