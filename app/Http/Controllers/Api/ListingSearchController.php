<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use Illuminate\Http\Request;

class ListingSearchController extends Controller
{
    public function search(Request $request)
    {
        $query = $request->get('q');
        $lokasi = $request->cookie('cashbekas_lokasi');

        if (!$query || strlen($query) < 2) {
            return response()->json([]);
        }

        $listingsQuery = Listing::active()
            ->where('title', 'like', '%' . $query . '%')
            ->with(['images', 'category']);

        if ($lokasi && $lokasi !== 'Indonesia') {
            $listingsQuery->where('province', $lokasi);
        }

        $listings = $listingsQuery->latest()
            ->take(10)
            ->get()
            ->map(function ($listing) {
                return [
                    'id' => $listing->id,
                    'title' => $listing->title,
                    'slug' => $listing->slug,
                    'price' => $listing->price,
                    'location' => $listing->location,
                    'city' => $listing->city,
                    'province' => $listing->province,
                    'condition' => $listing->condition,
                    'status' => $listing->status,
                    'created_at' => $listing->created_at->diffForHumans(),
                    'category' => [
                        'name' => $listing->category->name,
                    ],
                    'primary_image' => $listing->images->first() ? [
                        'path' => $listing->images->first()->thumbnail_path ?: $listing->images->first()->path,
                        'alt_text' => $listing->images->first()->alt_text,
                    ] : null,
                ];
            });

        return response()->json($listings);
    }
}
