<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use App\Models\Listing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class FavoriteController extends Controller
{
    public function toggle(Request $request): JsonResponse
    {
        $request->validate([
            'listing_id' => ['required', 'exists:listings,id'],
        ]);

        $user = Auth::user();
        $listingId = (int) $request->listing_id;

        $existing = Favorite::where('user_id', $user->id)
            ->where('listing_id', $listingId)
            ->first();

        if ($existing) {
            $existing->delete();
            return response()->json([
                'favorited' => false,
                'message' => 'Iklan dihapus dari favorit.',
            ]);
        }

        Favorite::create([
            'user_id' => $user->id,
            'listing_id' => $listingId,
        ]);

        // Send notification to listing owner
        $listing = Listing::find($listingId);
        if ($listing && $listing->user_id !== $user->id) {
            $listing->user->notify(new \App\Notifications\ListingFavorited($listing, $user));
        }

        return response()->json([
            'favorited' => true,
            'message' => 'Iklan ditambahkan ke favorit.',
        ]);
    }

    public function check($listingId): JsonResponse
    {
        $user = Auth::user();
        $isFavorited = Favorite::where('user_id', $user->id)
            ->where('listing_id', $listingId)
            ->exists();

        return response()->json(['favorited' => $isFavorited]);
    }
}
