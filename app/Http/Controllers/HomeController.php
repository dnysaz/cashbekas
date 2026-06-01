<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Listing;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\ListingViewed;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index(Request $request)
    {
        $lokasi = $request->get('lokasi') ?? $request->cookie('cashbekas_lokasi');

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

        // Real stats for hero section
        $totalUsers = User::count();
        $totalActiveListings = Listing::where('status', 'active')->where('moderation_status', 'approved')->count();

        $listingsQuery = Listing::active()
            ->with(['user', 'category', 'images']);

        if ($lokasi && $lokasi !== 'Indonesia') {
            $listingsQuery->where('province', $lokasi);
        }

        $latestListings = $listingsQuery->latest()
            ->take(20)
            ->get()
            ->map(function ($listing) {
                return [
                    'id' => $listing->id,
                    'title' => $listing->title,
                    'slug' => $listing->slug,
                    'price' => $listing->price,
                    'condition' => $listing->condition,
                    'location' => $listing->location,
                    'city' => $listing->city,
                    'province' => $listing->province,
                    'is_negotiable' => $listing->is_negotiable,
                    'status' => $listing->status,
                    'created_at' => $listing->created_at->diffForHumans(),
                    'user' => [
                        'name' => $listing->user->name,
                        'username' => $listing->user->username,
                    ],
                    'category' => [
                        'name' => $listing->category->name,
                        'slug' => $listing->category->slug,
                    ],
                    'primary_image' => $listing->images->first() ? [
                        'path' => $listing->images->first()->path,
                        'thumbnail_path' => $listing->images->first()->thumbnail_path,
                        'alt_text' => $listing->images->first()->alt_text,
                    ] : null,
                    'image_count' => $listing->images->count(),
                ];
            });

        $siteSettings = [
            'site_name' => Setting::get('site_name', config('app.name')),
            'site_logo' => Setting::get('site_logo'),
            'seo_title' => Setting::get('seo_title', config('app.name')),
            'seo_description' => Setting::get('seo_description'),
            'seo_keywords' => Setting::get('seo_keywords'),
            'og_image' => Setting::get('og_image'),
        ];

        return Inertia::render('Home', [
            'categories' => $categories,
            'latestListings' => $latestListings,
            'currentLokasi' => $lokasi,
            'stats' => [
                'totalUsers' => $totalUsers,
                'totalActiveListings' => $totalActiveListings,
                'freeCredits' => 5,
                'creditPrice' => (int) config('midtrans.credit_price', 20000),
            ],
            'siteSettings' => $siteSettings,
        ]);
    }

    public function show(Request $request, $slug)
    {
        $lokasi = $request->get('lokasi') ?? $request->cookie('cashbekas_lokasi');

        // Allow listing owners to view their own listings even if rejected/pending
        $listing = Listing::where('slug', $slug)
            ->with(['user', 'category', 'images'])
            ->firstOrFail();

        // If listing is not active/sold (rejected/pending/inactive/draft), only show to the owner
        if (!in_array($listing->status, ['active', 'sold']) || $listing->moderation_status !== Listing::MODERATION_APPROVED) {
            if (!Auth::check() || Auth::id() !== $listing->user_id) {
                abort(404);
            }
        }

        // Only count views and notify for live listings (not rejected/pending)
        if ($listing->status === 'active' && $listing->moderation_status === Listing::MODERATION_APPROVED) {
            $listing->increment('views_count');
            if (Auth::check() && Auth::id() !== $listing->user_id) {
                $listing->user->notify(new ListingViewed($listing, $listing->fresh()->views_count));
            } elseif (!Auth::check()) {
                $listing->user->notify(new ListingViewed($listing, $listing->fresh()->views_count));
            }
        }

        // Related listings (same category, exclude current, same location)
        $relatedQuery = Listing::active()
            ->where('category_id', $listing->category_id)
            ->where('id', '!=', $listing->id)
            ->with(['user', 'category', 'images']);

        if ($lokasi && $lokasi !== 'Indonesia') {
            $relatedQuery->where('province', $lokasi);
        }

        $relatedListings = $relatedQuery->latest()
            ->take(6)
            ->get()
            ->map(function ($related) {
                return [
                    'id' => $related->id,
                    'title' => $related->title,
                    'slug' => $related->slug,
                    'price' => $related->price,
                    'condition' => $related->condition,
                    'location' => $related->location,
                    'is_negotiable' => $related->is_negotiable,
                    'status' => $related->status,
                    'created_at' => $related->created_at->diffForHumans(),
                    'user' => [
                        'name' => $related->user->name,
                    ],
                    'category' => [
                        'name' => $related->category->name,
                        'slug' => $related->category->slug,
                    ],
                    'primary_image' => $related->images->first() ? [
                        'path' => $related->images->first()->path,
                        'thumbnail_path' => $related->images->first()->thumbnail_path,
                        'alt_text' => $related->images->first()->alt_text,
                    ] : null,
                    'image_count' => $related->images->count(),
                ];
            });

        $detail = [
            'id' => $listing->id,
            'listing_code' => $listing->listing_code,
            'title' => $listing->title,
            'slug' => $listing->slug,
            'price' => $listing->price,
            'description' => $listing->description,
            'condition' => $listing->condition,
            'location' => $listing->location,
            'city' => $listing->city,
            'province' => $listing->province,
            'is_negotiable' => $listing->is_negotiable,
            'whatsapp_link' => $listing->whatsapp_link,
            'status' => $listing->status,
            'views_count' => $listing->views_count ?? 0,
            'created_at' => $listing->created_at->format('d F Y'),
            'moderation_status' => $listing->moderation_status,
            'moderation_note' => $listing->moderation_note,
            'category' => [
                'id' => $listing->category->id,
                'name' => $listing->category->name,
                'slug' => $listing->category->slug,
                'parent' => $listing->category->parent ? [
                    'id' => $listing->category->parent->id,
                    'name' => $listing->category->parent->name,
                    'slug' => $listing->category->parent->slug,
                ] : null,
            ],
            'user' => [
                'id' => $listing->user->id,
                'name' => $listing->user->name,
                'username' => $listing->user->username,
                'avatar' => $listing->user->avatar,
                'phone' => $listing->user->phone,
                'phone_2' => $listing->user->phone_2,
                'address' => $listing->user->address,
                'location' => $listing->user->city && $listing->user->province
                ? $listing->user->city . ', ' . $listing->user->province
                : ($listing->user->province ?: ($listing->user->city ?: $listing->user->location)),
                'city' => $listing->user->city,
                'province' => $listing->user->province,
                'member_since' => $listing->user->created_at->format('F Y'),
                'listings_count' => $listing->user->listings()->count(),
            ],
            'images' => $listing->images->map(fn ($img) => [
                'id' => $img->id,
                'path' => $img->path,
                'thumbnail_path' => $img->thumbnail_path,
                'alt_text' => $img->alt_text,
            ]),
            'relatedListings' => $relatedListings,
        ];

        return Inertia::render('ListingDetail', [
            'listing' => $detail,
        ]);
    }

    public function allListings(Request $request)
    {
        $kategori = $request->get('kategori');
        $lokasi = $request->get('lokasi') ?? $request->cookie('cashbekas_lokasi');

        $query = Listing::active()
            ->with(['user', 'category', 'images']);

        if ($lokasi && $lokasi !== 'Indonesia') {
            $query->where('province', $lokasi);
        }

        if ($kategori) {
            $query                ->whereHas('category', function ($q) use ($kategori) {
                $q->where('slug', $kategori)
                  ->orWhereHas('parent', function ($q) use ($kategori) {
                      $q->where('slug', $kategori);
                  });
            });
        }

        $perPage = 10;
        $page = $request->get('page', 1);
        $paginated = $query->latest()->paginate($perPage, ['*'], 'page', $page);
        $total = $paginated->total();
        $listings = collect($paginated->items())->map(function ($listing) {
            return [
                'id' => $listing->id,
                'title' => $listing->title,
                'slug' => $listing->slug,
                'price' => $listing->price,
                'condition' => $listing->condition,
                'location' => $listing->location,
                'city' => $listing->city,
                'province' => $listing->province,                    'is_negotiable' => $listing->is_negotiable,
                    'status' => $listing->status,
                    'created_at' => $listing->created_at->diffForHumans(),
                    'user' => [
                        'name' => $listing->user->name,
                        'username' => $listing->user->username,
                    ],
                    'category' => [
                        'name' => $listing->category->name,
                        'slug' => $listing->category->slug,
                    ],
                    'primary_image' => $listing->images->first() ? [
                        'path' => $listing->images->first()->path,
                        'thumbnail_path' => $listing->images->first()->thumbnail_path,
                        'alt_text' => $listing->images->first()->alt_text,
                    ] : null,
                    'image_count' => $listing->images->count(),
                ];
            })->values()->all();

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

        return Inertia::render('AllListings', [
            'results' => $listings,
            'categories' => $categories,
            'kategori' => $kategori,
            'currentLokasi' => $lokasi,
            'total' => $total,
            'perPage' => $perPage,
            'currentPage' => (int) $page,
        ]);
    }

    public function loadMoreListings(Request $request)
    {
        $kategori = $request->get('kategori');
        $lokasi = $request->get('lokasi') ?? $request->cookie('cashbekas_lokasi');
        $page = $request->get('page', 1);

        $query = Listing::active()
            ->with(['user', 'category', 'images']);

        if ($lokasi && $lokasi !== 'Indonesia') {
            $query->where('province', $lokasi);
        }

        if ($kategori) {
            $query->whereHas('category', function ($q) use ($kategori) {
                $q->where('slug', $kategori)
                  ->orWhereHas('parent', function ($q) use ($kategori) {
                      $q->where('slug', $kategori);
                  });
            });
        }

        $perPage = 10;
        $paginated = $query->latest()->paginate($perPage, ['*'], 'page', $page);
        $listings = collect($paginated->items())->map(function ($listing) {
            return [
                'id' => $listing->id,
                'title' => $listing->title,
                'slug' => $listing->slug,
                'price' => $listing->price,
                'condition' => $listing->condition,
                'location' => $listing->location,
                'city' => $listing->city,
                'province' => $listing->province,
                'is_negotiable' => $listing->is_negotiable,
                'status' => $listing->status,
                'created_at' => $listing->created_at->diffForHumans(),
                'user' => [
                    'name' => $listing->user->name,
                    'username' => $listing->user->username,
                ],
                'category' => [
                    'name' => $listing->category->name,
                    'slug' => $listing->category->slug,
                ],
                'primary_image' => $listing->images->first() ? [
                    'path' => $listing->images->first()->path,
                    'thumbnail_path' => $listing->images->first()->thumbnail_path,
                    'alt_text' => $listing->images->first()->alt_text,
                ] : null,
                'image_count' => $listing->images->count(),
            ];
        })->values()->all();

        return response()->json([
            'listings' => $listings,
            'hasMore' => $paginated->hasMorePages(),
            'total' => $paginated->total(),
            'nextPage' => $paginated->currentPage() + 1,
        ]);
    }

    public function showProfile($username)
    {
        $user = User::where('username', $username)->firstOrFail();

        $listings = Listing::active()
            ->where('user_id', $user->id)
            ->with(['category', 'images'])
            ->latest()
            ->get()
            ->map(function ($listing) {
                return [
                    'id' => $listing->id,
                    'title' => $listing->title,
                    'slug' => $listing->slug,
                    'price' => $listing->price,
                    'condition' => $listing->condition,
                    'location' => $listing->location,
                    'city' => $listing->city,
                    'province' => $listing->province,
                'is_negotiable' => $listing->is_negotiable,
                'status' => $listing->status,
                'created_at' => $listing->created_at->diffForHumans(),
                'category' => [
                        'name' => $listing->category->name,
                        'slug' => $listing->category->slug,
                    ],
                    'primary_image' => $listing->images->first() ? [
                        'path' => $listing->images->first()->path,
                        'thumbnail_path' => $listing->images->first()->thumbnail_path,
                        'alt_text' => $listing->images->first()->alt_text,
                    ] : null,
                    'image_count' => $listing->images->count(),
                ];
            });

        $profile = [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'avatar' => $user->avatar,
            'location' => $user->city && $user->province
                ? $user->city . ', ' . $user->province
                : ($user->province ?: ($user->city ?: $user->location)),
            'bio' => $user->bio,
            'member_since' => $user->created_at->format('F Y'),
            'listings_count' => $listings->count(),
        ];

        return Inertia::render('UserProfile', [
            'profile' => $profile,
            'listings' => $listings,
        ]);
    }

    public function publicPage(Request $request)
    {
        $route = $request->route()->getName();

        $keyMap = [
            'terms' => 'terms_and_conditions',
            'privacy' => 'privacy_policy',
            'about' => 'about',
            'contact' => 'contact',
        ];

        $contentKey = $keyMap[$route] ?? null;
        $content = $contentKey ? Setting::get($contentKey, '') : '';
        $title = ucfirst($route);

        return Inertia::render('PublicPage', [
            'pageTitle' => $title,
            'content' => $content,
            'route' => $route,
        ]);
    }

    public function search(Request $request)
    {
        $query = $request->get('q');
        $kategori = $request->get('kategori');
        $lokasi = $request->get('lokasi') ?? $request->cookie('cashbekas_lokasi');

        $listings = collect();
        if ($query) {
            $listingsQuery = Listing::active()
                ->where('title', 'like', '%' . $query . '%')
                ->with(['user', 'category', 'images']);

            if ($kategori) {
                $listingsQuery->whereHas('category', function ($q) use ($kategori) {
                    $q->where('slug', $kategori)
                      ->orWhereHas('parent', function ($q) use ($kategori) {
                          $q->where('slug', $kategori);
                      });
                });
            }

            if ($lokasi && $lokasi !== 'Indonesia') {
                $listingsQuery->where('province', $lokasi);
            }

            $listings = $listingsQuery->latest()->get()
                ->map(function ($listing) {
                    return [
                        'id' => $listing->id,
                        'title' => $listing->title,
                        'slug' => $listing->slug,
                        'price' => $listing->price,
                        'condition' => $listing->condition,
                        'location' => $listing->location,
                    'city' => $listing->city,
                    'province' => $listing->province,
                'is_negotiable' => $listing->is_negotiable,
                'status' => $listing->status,
                'created_at' => $listing->created_at->diffForHumans(),
                'user' => [
                    'name' => $listing->user->name,
                ],
                        'category' => [
                            'name' => $listing->category->name,
                            'slug' => $listing->category->slug,
                        ],
                        'primary_image' => $listing->images->first() ? [
                            'path' => $listing->images->first()->path,
                            'thumbnail_path' => $listing->images->first()->thumbnail_path,
                            'alt_text' => $listing->images->first()->alt_text,
                        ] : null,
                        'image_count' => $listing->images->count(),
                    ];
                });
        }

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

        return Inertia::render('SearchResults', [
            'query' => $query,
            'results' => $listings,
            'categories' => $categories,
            'currentLokasi' => $lokasi,
            'kategori' => $kategori,
        ]);
    }
}
