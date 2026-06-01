<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use App\Models\ListingReport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function store(Request $request, Listing $listing): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:255',
            'description' => 'nullable|string|max:2000',
        ]);

        ListingReport::create([
            'listing_id' => $listing->id,
            'user_id' => $request->user()?->id,
            'reason' => $validated['reason'],
            'description' => $validated['description'] ?? null,
        ]);

        return redirect()->back()->with('success', 'Laporan berhasil dikirim. Terima kasih atas partisipasi Anda.');
    }
}
