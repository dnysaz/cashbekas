<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Helpers\StorageHelper;
use App\Models\CreditPurchase;
use App\Models\Listing;
use App\Models\ListingReport;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\ListingApproved;
use App\Notifications\ListingRejected;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    // ─── USERS ───────────────────────────────────────────

    public function users(Request $request): Response
    {
        $query = User::query();

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%");
            });
        }

        if ($role = $request->get('role')) {
            $query->where('role', $role);
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        $users = $query->withCount('listings')
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(function ($user) {
                $user->member_since = $user->created_at->format('F Y');
                return $user;
            });

        $stats = [
            'total' => User::count(),
            'admins' => User::where('role', 'admin')->count(),
            'active' => User::where('status', 'active')->count(),
            'banned' => User::where('status', 'banned')->count(),
            'with_listings' => User::has('listings', '>', 0)->count(),
        ];

        return Inertia::render('Admin/Users', [
            'users' => $users,
            'stats' => $stats,
            'filters' => $request->only(['search', 'role', 'status']),
        ]);
    }

    public function userDetail(User $user): Response
    {
        $user->loadCount('listings', 'favorites');
        $user->member_since = $user->created_at->format('F Y');

        return Inertia::render('Admin/UserDetail', [
            'userData' => $user,
            'listings' => $user->listings()
                ->with('primaryImage', 'category')
                ->latest()
                ->take(20)
                ->get(),
        ]);
    }

    public function updateUserCredits(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'credit_balance' => 'required|integer|min:0|max:999999',
        ]);

        $increase = max(0, $validated['credit_balance'] - $user->credit_balance);
        if ($increase > 0) {
            $user->total_credits_granted += $increase;
        }

        $user->credit_balance = $validated['credit_balance'];
        $user->save();

        return redirect()->back()->with('success', "Kredit {$user->name} berhasil diubah menjadi {$validated['credit_balance']}.");
    }

    public function updateUserStatus(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:active,banned',
            'ban_reason' => 'nullable|string|max:500',
        ]);

        // Prevent banning admins (including self)
        if ($user->isAdmin() && $validated['status'] === 'banned') {
            return redirect()->back()->with('error', 'Tidak bisa menonaktifkan akun admin.');
        }

        $user->status = $validated['status'];
        $user->banned_at = $validated['status'] === 'banned' ? now() : null;
        $user->ban_reason = $validated['status'] === 'banned' ? ($validated['ban_reason'] ?? null) : null;
        $user->save();

        $action = $validated['status'] === 'banned' ? ' dibanned' : ' diaktifkan';

        return redirect()->back()->with('success', "User {$user->name}{$action}.");
    }

    // ─── ADS / LISTINGS ──────────────────────────────────

    public function ads(Request $request): Response
    {
        $query = Listing::query();

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                // Search by listing code (CB-XXXXXX...)
                if (preg_match('/^CB-([0-9A-Fa-f]+)$/i', $search, $matches)) {
                    $hex = $matches[1];
                    $idHex = substr($hex, -4);
                    $listingId = hexdec($idHex);
                    $q->where('listings.id', $listingId);
                } else {
                    $q->where('title', 'like', "%{$search}%")
                      ->orWhere('description', 'like', "%{$search}%");
                }
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($moderation = $request->get('moderation')) {
            $query->where('moderation_status', $moderation);
        }

        $listings = $query->with('user:id,name,email,avatar,username', 'category', 'primaryImage')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $stats = [
            'total' => Listing::count(),
            'active' => Listing::where('status', 'active')->count(),
            'pending_moderation' => Listing::where('moderation_status', 'pending')->count(),
            'sold' => Listing::where('status', 'sold')->count(),
        ];

        return Inertia::render('Admin/Ads', [
            'listings' => $listings,
            'stats' => $stats,
            'filters' => $request->only(['search', 'status', 'moderation']),
        ]);
    }

    public function adDetail(Listing $listing): Response
    {
        $listing->load('user', 'category', 'images', 'primaryImage');

        return Inertia::render('Admin/AdDetail', [
            'listing' => $listing,
        ]);
    }

    public function previewListing(Listing $listing): \Illuminate\Http\JsonResponse
    {
        $listing->load('user:id,name,username,avatar', 'category:id,name', 'primaryImage', 'images');

        return response()->json([
            'id' => $listing->id,
            'title' => $listing->title,
            'slug' => $listing->slug,
            'description' => $listing->description,
            'price' => $listing->price,
            'condition' => $listing->condition,
            'location' => $listing->location,
            'city' => $listing->city,
            'province' => $listing->province,
            'is_negotiable' => $listing->is_negotiable,
            'views_count' => $listing->views_count,
            'created_at' => $listing->created_at->format('d M Y H:i'),
            'category' => $listing->category,
            'user' => $listing->user,
            'primary_image' => $listing->primaryImage,
            'images' => $listing->images,
        ]);
    }

    public function moderateListing(Request $request, Listing $listing): RedirectResponse
    {
        $validated = $request->validate([
            'moderation_status' => 'required|in:approved,rejected,pending',
            'moderation_note' => 'nullable|string|max:1000',
        ]);

        $listing->moderation_status = $validated['moderation_status'];
        $listing->moderation_note = $validated['moderation_note'] ?? null;

        if ($validated['moderation_status'] === 'approved' && $listing->status === 'pending') {
            $listing->status = 'active';
        }

        if ($validated['moderation_status'] === 'approved' && is_null($listing->expires_at)) {
            $listing->expires_at = now()->addDays(config('admin.listing_active_days', 30));
        }

        if ($validated['moderation_status'] === 'rejected') {
            $listing->status = 'rejected';
        }

        $listing->save();

        // Notify user about moderation result
        try {
            if ($validated['moderation_status'] === 'approved') {
                $listing->user->notify(new ListingApproved($listing));
            } elseif ($validated['moderation_status'] === 'rejected') {
                $reason = $validated['moderation_note'] ?? 'Iklan melanggar aturan Cashbekas.';
                $listing->user->notify(new ListingRejected($listing, $reason));
            }
        } catch (\Exception $e) {
            Log::error('Failed to send moderation notification', [
                'listing_id' => $listing->id,
                'error' => $e->getMessage(),
            ]);
        }

        return redirect()->back()->with('success', 'Iklan berhasil dimoderasi.');
    }

    public function updateListingStatus(Request $request, Listing $listing): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:active,inactive,pending,sold,rejected,draft',
        ]);

        $listing->status = $validated['status'];

        if ($validated['status'] === 'active' && $listing->moderation_status === 'pending') {
            $listing->moderation_status = 'approved';
        }

        if ($validated['status'] === 'active') {
            $listing->expires_at = now()->addDays(config('admin.listing_active_days', 30));
        }

        if ($validated['status'] === 'rejected') {
            $listing->moderation_status = 'rejected';
        }

        $listing->save();

        // Notify user if listing was rejected via status update
        try {
            if ($validated['status'] === 'rejected') {
                $listing->user->notify(new ListingRejected($listing, 'Iklan dinonaktifkan oleh admin.'));
            } elseif ($validated['status'] === 'active') {
                $listing->user->notify(new ListingApproved($listing));
            }
        } catch (\Exception $e) {
            Log::error('Failed to send status change notification', [
                'listing_id' => $listing->id,
                'error' => $e->getMessage(),
            ]);
        }

        return redirect()->back()->with('success', 'Status iklan berhasil diubah.');
    }

    // ─── REPORTS ────────────────────────────────────────

    public function reports(Request $request): Response
    {
        $query = ListingReport::with('listing:id,title,slug,created_at', 'user:id,name,email,username,avatar');

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                // Search by listing code (CB-XXXXXX...)
                if (preg_match('/^CB-([0-9A-Fa-f]+)$/i', $search, $matches)) {
                    $hex = $matches[1];
                    $idHex = substr($hex, -4);
                    $listingId = hexdec($idHex);
                    $q->whereHas('listing', function ($lq) use ($listingId) {
                        $lq->where('id', $listingId);
                    });
                } else {
                    $q->whereHas('listing', function ($lq) use ($search) {
                        $lq->where('title', 'like', "%{$search}%");
                    });
                }
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        $reports = $query->latest()->paginate(15)->withQueryString();

        $stats = [
            'total' => ListingReport::count(),
            'pending' => ListingReport::where('status', 'pending')->count(),
            'reviewed' => ListingReport::where('status', 'reviewed')->count(),
            'dismissed' => ListingReport::where('status', 'dismissed')->count(),
        ];

        return Inertia::render('Admin/Reports', [
            'reports' => $reports,
            'stats' => $stats,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function updateReportStatus(Request $request, ListingReport $report): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:reviewed,dismissed',
            'admin_note' => 'nullable|string|max:1000',
        ]);

        $report->status = $validated['status'];
        $report->admin_note = $validated['admin_note'] ?? null;
        $report->save();

        return redirect()->back()->with('success', 'Status laporan berhasil diperbarui.');
    }

    // ─── CREDIT PURCHASES ───────────────────────────────

    public function credits(Request $request): Response|\Illuminate\Http\JsonResponse
    {
        $query = CreditPurchase::with('user:id,name,email,username,avatar');

        if ($search = $request->get('search')) {
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($request->get('export') === 'all') {
            $allPurchases = $query->latest()->get();
            return response()->json([
                'purchases' => $allPurchases,
                'stats' => [
                    'total_purchases' => CreditPurchase::count(),
                    'successful_purchases' => CreditPurchase::where('status', 'success')->count(),
                    'pending_purchases' => CreditPurchase::where('status', 'pending')->count(),
                    'total_revenue' => (float) CreditPurchase::where('status', 'success')->sum('amount'),
                    'total_credits_sold' => (int) CreditPurchase::where('status', 'success')->sum('credits'),
                ],
            ]);
        }

        $purchases = $query->latest()->paginate(15)->withQueryString();

        $stats = [
            'total_purchases' => CreditPurchase::count(),
            'successful_purchases' => CreditPurchase::where('status', 'success')->count(),
            'pending_purchases' => CreditPurchase::where('status', 'pending')->count(),
            'total_revenue' => (float) CreditPurchase::where('status', 'success')->sum('amount'),
            'total_credits_sold' => (int) CreditPurchase::where('status', 'success')->sum('credits'),
        ];

        return Inertia::render('Admin/CreditPurchases', [
            'purchases' => $purchases,
            'stats' => $stats,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    // ─── GOOGLE ADS ──────────────────────────────────────

    public function googleAds(): Response
    {
        return Inertia::render('Admin/GoogleAd', [
            'adScripts' => [
                'search' => Setting::get('ad_search', ''),
                'home_top' => Setting::get('ad_home_top', ''),
                'between' => Setting::get('ad_between', ''),
                'detail' => Setting::get('ad_detail', ''),
                'detail_top' => Setting::get('ad_detail_top', ''),
                'footer' => Setting::get('ad_footer', ''),
            ],
            'analyticsCode' => Setting::get('analytics_code', ''),
            'adEnabled' => [
                'search' => Setting::get('ad_search_enabled', '1') === '1',
                'home_top' => Setting::get('ad_home_top_enabled', '1') === '1',
                'between' => Setting::get('ad_between_enabled', '1') === '1',
                'detail' => Setting::get('ad_detail_enabled', '1') === '1',
                'detail_top' => Setting::get('ad_detail_top_enabled', '1') === '1',
                'footer' => Setting::get('ad_footer_enabled', '1') === '1',
            ],
            'analyticsEnabled' => Setting::get('analytics_enabled', '1') === '1',
        ]);
    }

    public function updateGoogleAds(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ad_search' => 'nullable|string',
            'ad_home_top' => 'nullable|string',
            'ad_between' => 'nullable|string',
            'ad_detail' => 'nullable|string',
            'ad_detail_top' => 'nullable|string',
            'ad_footer' => 'nullable|string',
            'analytics_code' => 'nullable|string',
            'ad_enabled' => 'required|array',
            'ad_enabled.search' => 'boolean',
            'ad_enabled.home_top' => 'boolean',
            'ad_enabled.between' => 'boolean',
            'ad_enabled.detail' => 'boolean',
            'ad_enabled.detail_top' => 'boolean',
            'ad_enabled.footer' => 'boolean',
            'analytics_enabled' => 'boolean',
        ]);

        foreach ($validated as $key => $value) {
            if (str_starts_with($key, 'ad_') && !str_ends_with($key, '_enabled')) {
                Setting::set($key, $value ?? '', 'ads');
            }
        }

        foreach ($validated['ad_enabled'] as $pos => $enabled) {
            Setting::set("ad_{$pos}_enabled", $enabled ? '1' : '0', 'ads');
        }
        Setting::set('analytics_enabled', $validated['analytics_enabled'] ? '1' : '0', 'ads');

        return redirect()->back()->with('success', 'Kode iklan Google berhasil disimpan.');
    }

    // ─── SETTINGS ────────────────────────────────────────

    private function getDbSettings(): array
    {
        $dbSettings = Setting::getAll();

        return [
            'site_name' => $dbSettings['site_name'] ?? config('app.name'),
            'site_logo' => $dbSettings['site_logo'] ?? null,
            'admin_email' => $dbSettings['admin_email'] ?? config('admin.admin_email'),
            'seo_title' => $dbSettings['seo_title'] ?? config('app.name'),
            'seo_description' => $dbSettings['seo_description'] ?? '',
            'seo_keywords' => $dbSettings['seo_keywords'] ?? '',
            'og_image' => $dbSettings['og_image'] ?? null,
            'terms_and_conditions' => $dbSettings['terms_and_conditions'] ?? '',
            'privacy_policy' => $dbSettings['privacy_policy'] ?? '',
            'about' => $dbSettings['about'] ?? '',
            'contact' => $dbSettings['contact'] ?? '',
            'tiktok_url' => $dbSettings['tiktok_url'] ?? null,
            'instagram_url' => $dbSettings['instagram_url'] ?? null,
            'facebook_url' => $dbSettings['facebook_url'] ?? null,
            'moderation_required' => config('admin.moderation_required'),
            'max_listings_per_user' => config('admin.max_listings_per_user'),
            'listing_active_days' => config('admin.listing_active_days'),
            'listing_auto_approve' => config('admin.listing_auto_approve'),
            'ai_moderation_enabled' => config('admin.ai_moderation_enabled', true),
            'deepseek_api_key' => config('admin.deepseek_api_key', ''),
            'midtrans_server_key' => config('midtrans.server_key'),
            'midtrans_client_key' => config('midtrans.client_key'),
            'midtrans_is_production' => config('midtrans.is_production'),
            'credit_price' => config('midtrans.credit_price'),
            'default_credits' => (int) (Setting::get('default_credits', 5)),
        ];
    }

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings', [
            'settings' => $this->getDbSettings(),
        ]);
    }

    public function updateGeneral(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'site_name' => 'required|string|max:255',
            'admin_email' => 'required|email|max:255',
            'default_credits' => 'required|integer|min:0|max:1000',
            'current_password' => 'nullable|required_with:new_password|string',
            'new_password' => 'nullable|string|min:8|confirmed',
        ]);

        Setting::set('site_name', $validated['site_name'], 'general');
        Setting::set('admin_email', $validated['admin_email'], 'general');
        Setting::set('default_credits', (string) $validated['default_credits'], 'general');

        if (!empty($validated['current_password']) && !empty($validated['new_password'])) {
            if (!Hash::check($validated['current_password'], $user->password)) {
                return redirect()->back()->withErrors([
                    'current_password' => 'Password saat ini tidak sesuai.',
                ]);
            }
            $user->password = Hash::make($validated['new_password']);
            $user->save();
        }

        return redirect()->back()->with('success', 'Pengaturan umum berhasil disimpan.');
    }

    public function uploadLogo(Request $request): RedirectResponse
    {
        $request->validate([
            'logo' => ['required', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:2048'],
        ]);

        $disk = StorageHelper::disk();
        $oldLogo = Setting::get('site_logo');
        if ($oldLogo && !str_starts_with($oldLogo, 'http')) {
            Storage::disk($disk)->delete($oldLogo);
        }

        $path = $request->file('logo')->store('settings', $disk);
        Setting::set('site_logo', $path, 'general');

        return redirect()->back()->with('success', 'Logo berhasil diupload.');
    }

    public function removeLogo(): RedirectResponse
    {
        $disk = StorageHelper::disk();
        $oldLogo = Setting::get('site_logo');
        if ($oldLogo && !str_starts_with($oldLogo, 'http')) {
            Storage::disk($disk)->delete($oldLogo);
        }
        Setting::set('site_logo', null, 'general');

        return redirect()->back()->with('success', 'Logo berhasil dihapus.');
    }

    public function updateSeo(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'seo_keywords' => 'nullable|string|max:500',
        ]);

        Setting::set('seo_title', $validated['seo_title'] ?? '', 'general');
        Setting::set('seo_description', $validated['seo_description'] ?? '', 'general');
        Setting::set('seo_keywords', $validated['seo_keywords'] ?? '', 'general');

        return redirect()->back()->with('success', 'Pengaturan SEO berhasil disimpan.');
    }

    public function uploadOgImage(Request $request): RedirectResponse
    {
        $request->validate([
            'og_image' => ['required', 'image', 'mimes:jpeg,png,jpg,webp', 'max:2048'],
        ]);

        $disk = StorageHelper::disk();
        $oldOgImage = Setting::get('og_image');
        if ($oldOgImage && !str_starts_with($oldOgImage, 'http')) {
            Storage::disk($disk)->delete($oldOgImage);
        }

        $path = $request->file('og_image')->store('settings', $disk);
        Setting::set('og_image', $path, 'general');

        return redirect()->back()->with('success', 'OG Image berhasil diupload.');
    }

    public function removeOgImage(): RedirectResponse
    {
        $disk = StorageHelper::disk();
        $oldOgImage = Setting::get('og_image');
        if ($oldOgImage && !str_starts_with($oldOgImage, 'http')) {
            Storage::disk($disk)->delete($oldOgImage);
        }
        Setting::set('og_image', null, 'general');

        return redirect()->back()->with('success', 'OG Image berhasil dihapus.');
    }

    public function updateContent(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'terms_and_conditions' => 'nullable|string',
            'privacy_policy' => 'nullable|string',
            'about' => 'nullable|string',
            'contact' => 'nullable|string',
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value ?? '', 'content');
        }

        return redirect()->back()->with('success', 'Halaman konten berhasil disimpan.');
    }

    public function updateSocial(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'tiktok_url' => 'nullable|string|max:500',
            'instagram_url' => 'nullable|string|max:500',
            'facebook_url' => 'nullable|string|max:500',
            'admin_email' => 'nullable|email|max:255',
        ]);

        if ($request->filled('tiktok_url')) {
            Setting::set('tiktok_url', $validated['tiktok_url'], 'social');
        }
        if ($request->filled('instagram_url')) {
            Setting::set('instagram_url', $validated['instagram_url'], 'social');
        }
        if ($request->filled('facebook_url')) {
            Setting::set('facebook_url', $validated['facebook_url'], 'social');
        }
        if ($request->filled('admin_email')) {
            Setting::set('admin_email', $validated['admin_email'], 'general');
        }

        return redirect()->back()->with('success', 'Social media settings saved successfully!');
    }

    public function updateAds(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'moderation_required' => 'boolean',
            'max_listings_per_user' => 'integer|min:1|max:100',
            'listing_active_days' => 'integer|min:1|max:365',
            'listing_auto_approve' => 'boolean',
            'ai_moderation_enabled' => 'boolean',
            'deepseek_api_key' => 'nullable|string|max:200',
        ]);

        // Save to database (safe, no .env file manipulation)
        Setting::set('moderation_required', $validated['moderation_required'] ? 'true' : 'false', 'ads');
        Setting::set('max_listings_per_user', (string) $validated['max_listings_per_user'], 'ads');
        Setting::set('listing_active_days', (string) $validated['listing_active_days'], 'ads');
        Setting::set('listing_auto_approve', $validated['listing_auto_approve'] ? 'true' : 'false', 'ads');
        Setting::set('ai_moderation_enabled', $validated['ai_moderation_enabled'] ? 'true' : 'false', 'ads');

        if (!empty($validated['deepseek_api_key'])) {
            Setting::set('deepseek_api_key', $validated['deepseek_api_key'], 'ads');
        }

        // Update in-memory config for the current request
        config()->set([
            'admin.moderation_required' => $validated['moderation_required'],
            'admin.max_listings_per_user' => $validated['max_listings_per_user'],
            'admin.listing_active_days' => $validated['listing_active_days'],
            'admin.listing_auto_approve' => $validated['listing_auto_approve'],
            'admin.ai_moderation_enabled' => $validated['ai_moderation_enabled'],
        ]);

        if (!empty($validated['deepseek_api_key'])) {
            config()->set('admin.deepseek_api_key', $validated['deepseek_api_key']);
        }

        return redirect()->back()->with('success', 'Pengaturan iklan berhasil disimpan.');
    }

    public function updateMidtrans(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'midtrans_server_key' => 'nullable|string|max:255',
            'midtrans_client_key' => 'nullable|string|max:255',
            'midtrans_is_production' => 'boolean',
            'credit_price' => 'nullable|integer|min:1000|max:1000000',
        ]);

        // Save to database (safe, no .env file manipulation)
        Setting::set('midtrans_is_production', $validated['midtrans_is_production'] ? 'true' : 'false', 'midtrans');

        if (!empty($validated['midtrans_server_key'])) {
            Setting::set('midtrans_server_key', $validated['midtrans_server_key'], 'midtrans');
        }

        if (!empty($validated['midtrans_client_key'])) {
            Setting::set('midtrans_client_key', $validated['midtrans_client_key'], 'midtrans');
        }

        if (!empty($validated['credit_price'])) {
            Setting::set('credit_price', (string) $validated['credit_price'], 'midtrans');
        }

        // Update in-memory config for the current request
        config()->set([
            'midtrans.is_production' => $validated['midtrans_is_production'],
        ]);

        if (!empty($validated['midtrans_server_key'])) {
            config()->set('midtrans.server_key', $validated['midtrans_server_key']);
        }

        if (!empty($validated['midtrans_client_key'])) {
            config()->set('midtrans.client_key', $validated['midtrans_client_key']);
        }

        if (!empty($validated['credit_price'])) {
            config()->set('midtrans.credit_price', (int) $validated['credit_price']);
        }

        return redirect()->back()->with('success', 'Pengaturan Midtrans berhasil disimpan.');
    }
}