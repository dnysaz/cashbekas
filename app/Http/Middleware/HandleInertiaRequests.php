<?php

namespace App\Http\Middleware;

use App\Models\Category;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $disk = config('filesystems.default', 'local');
        $r2Url = config('filesystems.disks.r2.url', '');

        // In local dev, proxy images through Laravel (/media/*) to avoid R2 SSL issues
        // In production, use the R2 URL directly (faster, CDN-cached)
        $useDirectUrl = $disk === 'r2' && $r2Url && !app()->environment('local');
        $baseUrl = $useDirectUrl ? rtrim($r2Url, '/') : '/media';

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'adScripts' => [
                'search' => Setting::get('ad_search', ''),
                'home_top' => Setting::get('ad_home_top', ''),
                'between' => Setting::get('ad_between', ''),
                'detail' => Setting::get('ad_detail', ''),
                'detail_top' => Setting::get('ad_detail_top', ''),
                'footer' => Setting::get('ad_footer', ''),
            ],
            'adEnabled' => [
                'search' => Setting::get('ad_search_enabled', '1') === '1',
                'home_top' => Setting::get('ad_home_top_enabled', '1') === '1',
                'between' => Setting::get('ad_between_enabled', '1') === '1',
                'detail' => Setting::get('ad_detail_enabled', '1') === '1',
                'detail_top' => Setting::get('ad_detail_top_enabled', '1') === '1',
                'footer' => Setting::get('ad_footer_enabled', '1') === '1',
            ],
            'analyticsEnabled' => Setting::get('analytics_enabled', '1') === '1',
            'analyticsCode' => Setting::get('analytics_code', ''),
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
            'storageBaseUrl' => $baseUrl,
        ];
    }
}