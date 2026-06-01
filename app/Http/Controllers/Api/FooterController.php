<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Setting;
use Illuminate\Http\Request;

class FooterController extends Controller
{
    /**
     * Get categories for footer
     */
    public function categories(Request $request)
    {
        $categories = Category::parents()
            ->with(['children' => function ($query) {
                $query->orderBy('sort_order');
            }])
            ->get()
            ->map(function ($category) {
                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'icon' => $category->icon,
                    'children' => $category->children->map(fn ($child) => [
                        'id' => $child->id,
                        'name' => $child->name,
                        'slug' => $child->slug,
                        'icon' => $child->icon,
                    ]),
                ];
            });

        return response()->json($categories);
    }

    /**
     * Get social media settings for footer
     */
    public function settings(Request $request)
    {
        $settings = [
            'tiktok' => Setting::get('tiktok_url', '#'),
            'instagram' => Setting::get('instagram_url', '#'),
            'facebook' => Setting::get('facebook_url', '#'),
            'email' => Setting::get('admin_email', 'admin@cashbekas.com'),
            'admin_email' => Setting::get('admin_email', 'admin@cashbekas.com'),
        ];

        return response()->json($settings);
    }
}