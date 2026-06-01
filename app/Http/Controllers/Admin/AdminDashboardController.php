<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CreditPurchase;
use App\Models\Listing;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminDashboardController extends Controller
{
    public function index(): \Inertia\Response
    {
        $stats = $this->getStats();
        $pendingListings = $this->getPendingListings();

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'pendingListings' => $pendingListings,
        ]);
    }

    public function stats(): array
    {
        return $this->getStats();
    }

    private function getStats(): array
    {
        return [
            'total_users' => User::count(),
            'total_listings' => Listing::count(),
            'total_views' => Listing::sum('views_count'),
            'total_revenue' => (float) CreditPurchase::where('status', 'success')->sum('amount'),
            'pending_count' => Listing::where('moderation_status', Listing::MODERATION_PENDING)->count(),
            'chart_data' => $this->getChartData(),
        ];
    }

    private function getPendingListings(): array
    {
        $listings = Listing::with('user:id,name,username')
            ->where('moderation_status', Listing::MODERATION_PENDING)
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn ($listing) => [
                'id' => $listing->id,
                'title' => $listing->title,
                'slug' => $listing->slug,
                'seller_name' => $listing->user?->name ?? '-',
                'seller_username' => $listing->user?->username ?? '',
                'created_at' => $listing->created_at->format('d M Y H:i'),
            ]);

        return $listings->toArray();
    }

    private function getChartData(): array
    {
        $days = 30;

        $usersPerDay = User::selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->where('created_at', '>=', now()->subDays($days))
            ->groupBy('date')
            ->orderBy('date')
            ->pluck('count', 'date');

        $listingsPerDay = Listing::selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->where('created_at', '>=', now()->subDays($days))
            ->groupBy('date')
            ->orderBy('date')
            ->pluck('count', 'date');

        $revenuePerDay = CreditPurchase::selectRaw('DATE(created_at) as date, SUM(amount) as total')
            ->where('status', 'success')
            ->where('created_at', '>=', now()->subDays($days))
            ->groupBy('date')
            ->orderBy('date')
            ->pluck('total', 'date');

        $dates = collect();
        for ($i = $days; $i >= 0; $i--) {
            $dates->push(now()->subDays($i)->format('Y-m-d'));
        }

        return [
            'labels' => $dates->toArray(),
            'users' => $dates->map(fn($d) => $usersPerDay[$d] ?? 0)->toArray(),
            'listings' => $dates->map(fn($d) => $listingsPerDay[$d] ?? 0)->toArray(),
            'revenue' => $dates->map(fn($d) => (float) ($revenuePerDay[$d] ?? 0))->toArray(),
        ];
    }
}
