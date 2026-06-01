<?php

namespace App\Http\Controllers;

use App\Jobs\ModerateListingJob;
use App\Models\Category;
use App\Models\Listing;
use App\Models\Favorite;
use App\Models\ListingImage;
use App\Models\User;
use App\Notifications\ListingDeleted;
use App\Notifications\ListingSubmitted;
use App\Services\ImageService;
use App\Helpers\StorageHelper;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user = Auth::user();

        $favorites = Favorite::where('user_id', $user->id)
            ->with(['listing' => function ($query) {
                $query->with(['category', 'images']);
            }])
            ->latest()
            ->get()
            ->map(function ($favorite) {
                $listing = $favorite->listing;
                if (!$listing) return null;

                return [
                    'id' => $listing->id,
                    'title' => $listing->title,
                    'slug' => $listing->slug,
                    'price' => $listing->price,
                    'condition' => $listing->condition,
                    'location' => $listing->location,
                    'status' => $listing->status,
                    'is_negotiable' => $listing->is_negotiable,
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
            })
            ->filter()
            ->values();

        $myListings = Listing::where('user_id', $user->id)
            ->with(['category', 'images'])
            ->latest()
            ->get()
            ->map(function ($listing) {
                return [
                    'id' => $listing->id,
                    'title' => $listing->title,
                    'slug' => $listing->slug,
                    'price' => $listing->price,
                    'description' => $listing->description,
                    'condition' => $listing->condition,
                    'status' => $listing->status,
                    'moderation_status' => $listing->moderation_status,
                    'moderation_note' => $listing->moderation_note,
                    'location' => $listing->location,
                    'category_id' => $listing->category_id,
                    'views_count' => $listing->views_count ?? 0,
                    'is_negotiable' => $listing->is_negotiable,
                    'created_at' => $listing->created_at->diffForHumans(),
                    'category' => [
                        'id' => $listing->category->id,
                        'name' => $listing->category->name,
                        'slug' => $listing->category->slug,
                    ],
                    'primary_image' => $listing->images->first() ? [
                        'path' => $listing->images->first()->path,
                        'thumbnail_path' => $listing->images->first()->thumbnail_path,
                        'alt_text' => $listing->images->first()->alt_text,
                    ] : null,
                    'images' => $listing->images->map(fn ($img) => [
                        'id' => $img->id,
                        'path' => $img->path,
                        'thumbnail_path' => $img->thumbnail_path,
                        'alt_text' => $img->alt_text,
                    ]),
                    'image_count' => $listing->images->count(),
                ];
            });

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

        // Get notifications for this user
        $notifications = $user->notifications()
            ->latest()
            ->take(20)
            ->get()
            ->map(function ($notification) {
                $data = $notification->data;
                return [
                    'id' => $notification->id,
                    'type' => $data['type'] ?? 'info',
                    'title' => $data['title'] ?? '',
                    'message' => $data['message'] ?? '',
                    'listing_slug' => $data['listing_slug'] ?? null,
                    'actor_name' => $data['actor_name'] ?? null,
                    'read_at' => $notification->read_at,
                    'created_at' => $notification->created_at->diffForHumans(),
                ];
            });

        $unreadCount = $user->unreadNotifications()->count();

        $listingsCount = Listing::where('user_id', $user->id)->count();
        $activeListingsCount = Listing::where('user_id', $user->id)
            ->whereIn('status', ['active', 'pending'])
            ->count();
        $maxListingsPerUser = (int) config('admin.max_listings_per_user', 5);

        return Inertia::render('Dashboard', [
            'favorites' => $favorites,
            'myListings' => $myListings,
            'categories' => $categories,
            'isGoogleUser' => $user->auth_provider === 'google',
            'notifications' => $notifications,
            'unreadCount' => $unreadCount,
            'listingsCount' => $listingsCount,
            'activeListingsCount' => $activeListingsCount,
            'maxListingsPerUser' => $maxListingsPerUser,
            'creditBalance' => $user->credit_balance,
            'totalCreditsGranted' => $user->total_credits_granted,
            'midtransConfigured' => !empty(config('midtrans.server_key')) && !empty(config('midtrans.client_key')),
            'creditPrice' => config('midtrans.credit_price', 20000),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = Auth::user();

        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'price' => ['required', 'numeric', 'min:1000', 'max:9999999999'],
            'condition' => ['required', 'string', 'in:new,like_new,good,fair,damaged'],
            'is_negotiable' => ['boolean'],
            'status' => ['required', 'string', 'in:active,draft'],
            'images' => ['nullable', 'array', 'max:3'],
            'images.*' => ['required', 'string'],
        ]);

        $isActive = $validated['status'] === 'active';

        // Check credit balance — every listing costs 1 credit
        if ($user->credit_balance < 1) {
            return Redirect::back()
                ->withErrors(['credit' => 'Kredit iklan Anda habis. Silakan beli kredit tambahan.'])
                ->withInput();
        }

        // Deduct 1 credit for every listing
        $user->decrement('credit_balance', 1);

        $listing = Listing::create([
            'user_id' => $user->id,
            'category_id' => $validated['category_id'],
            'title' => $validated['title'],
            'slug' => Str::slug($validated['title']) . '-' . Str::random(6),
            'description' => $validated['description'],
            'price' => $validated['price'],
            'condition' => $validated['condition'],
            'location' => $user->location,
            'city' => $user->city,
            'province' => $user->province,
            'is_negotiable' => $validated['is_negotiable'] ?? true,
            'status' => $isActive ? 'pending' : 'draft',
            'moderation_status' => $isActive ? Listing::MODERATION_PENDING : Listing::MODERATION_APPROVED,
            'expires_at' => $isActive ? now()->addDays(config('admin.listing_active_days', 30)) : null,
        ]);

        if (!empty($validated['images'])) {
            foreach ($validated['images'] as $index => $base64Image) {
                $this->saveImageWithThumbnail($listing->id, $base64Image, $index);
            }
        }

        // Dispatch moderation job for listings published as active
        if ($isActive) {
            ModerateListingJob::dispatch($listing);
        }

        // Notify all admins about new listing
        try {
            $admins = User::where('role', 'admin')->get();
            foreach ($admins as $admin) {
                $admin->notify(new ListingSubmitted($listing, $user));
            }
        } catch (\Exception $e) {
            Log::error('Failed to notify admin about new listing', [
                'listing_id' => $listing->id,
                'error' => $e->getMessage(),
            ]);
        }

        $statusText = $isActive ? 'sedang diperiksa moderator' : 'disimpan sebagai draft';

        return Redirect::route('dashboard')->with('success', "Iklan \"{$listing->title}\" berhasil {$statusText}.");
    }

    public function update(Request $request, $id): RedirectResponse
    {
        $user = Auth::user();
        $listing = Listing::where('user_id', $user->id)->findOrFail($id);

        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'price' => ['required', 'numeric', 'min:1000', 'max:9999999999'],
            'condition' => ['required', 'string', 'in:new,like_new,good,fair,damaged'],
            'is_negotiable' => ['boolean'],
            'status' => ['required', 'string', 'in:active,draft,sold,inactive'],
            'existing_images' => ['nullable', 'array'],
            'existing_images.*' => ['integer', 'exists:listing_images,id'],
            'new_images' => ['nullable', 'array', 'max:3'],
            'new_images.*' => ['required', 'string'],
        ]);

        $newStatus = $validated['status'];
        $isActive = $newStatus === 'active';

        // If changing to active or editing an already-approved active listing — re-moderate
        if ($isActive) {
            $newStatus = 'pending';
        }

        $listing->update([
            'category_id' => $validated['category_id'],
            'title' => $validated['title'],
            'description' => $validated['description'],
            'price' => $validated['price'],
            'condition' => $validated['condition'],
            'is_negotiable' => $validated['is_negotiable'] ?? true,
            'status' => $newStatus,
            'moderation_status' => $isActive ? Listing::MODERATION_PENDING : $listing->moderation_status,
            'moderation_note' => $isActive ? null : $listing->moderation_note,
            'expires_at' => $isActive ? now()->addDays(config('admin.listing_active_days', 30)) : null,
        ]);

        // Re-dispatch moderation when listing goes to active
        if ($isActive) {
            ModerateListingJob::dispatch($listing);
        }

        // Handle images: keep existing, delete removed, add new
        $keepImageIds = $validated['existing_images'] ?? [];
        // Delete images not in keep list
        $deletedImages = $listing->images()->whereNotIn('id', $keepImageIds)->get();
        $disk = StorageHelper::disk();
        foreach ($deletedImages as $img) {
            if (!str_starts_with($img->path, 'http')) {
                Storage::disk($disk)->delete($img->path);
            }
            if ($img->thumbnail_path && !str_starts_with($img->thumbnail_path, 'http')) {
                Storage::disk($disk)->delete($img->thumbnail_path);
            }
            $img->delete();
        }

        // Add new images
        if (!empty($validated['new_images'])) {
            $currentCount = $listing->images()->count();
            foreach ($validated['new_images'] as $index => $base64Image) {
                $this->saveImageWithThumbnail($listing->id, $base64Image, $currentCount + $index);
            }
        }

        return Redirect::route('dashboard')->with('success', "Iklan \"{$listing->title}\" berhasil diperbarui.");
    }

    public function destroy($id): RedirectResponse
    {
        $user = Auth::user();
        $listing = Listing::where('user_id', $user->id)->findOrFail($id);

        $title = $listing->title;

        // Delete images from storage
        $disk = StorageHelper::disk();
        foreach ($listing->images as $img) {
            if (!str_starts_with($img->path, 'http')) {
                Storage::disk($disk)->delete($img->path);
            }
            if ($img->thumbnail_path && !str_starts_with($img->thumbnail_path, 'http')) {
                Storage::disk($disk)->delete($img->thumbnail_path);
            }
        }

        $listing->delete(); // Soft delete

        // Refund credit — every deletion restores the credit
        $user->increment('credit_balance', 1);

        // Send deletion notification
        try {
            $user->notify(new ListingDeleted($listing, 'dihapus'));
        } catch (\Exception $e) {
            Log::error('Failed to send listing deletion notification', [
                'listing_id' => $listing->id,
                'error' => $e->getMessage(),
            ]);
        }

        return Redirect::route('dashboard')->with('success', "Iklan \"{$title}\" berhasil dihapus.");
    }

    public function markNotificationRead($id): RedirectResponse
    {
        $user = Auth::user();
        $notification = $user->notifications()->findOrFail($id);
        $notification->markAsRead();

        return Redirect::back();
    }

    public function markAllNotificationsRead(): RedirectResponse
    {
        $user = Auth::user();
        $user->unreadNotifications->markAsRead();

        return Redirect::back();
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $user = Auth::user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'phone_2' => ['nullable', 'string', 'max:20'],
            'province' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'bio' => ['nullable', 'string', 'max:500'],
        ]);

        $user->fill($validated);

        // Sync location — prioritize province over city
        if ($validated['province']) {
            $user->location = $validated['province'];
        } elseif ($validated['city']) {
            $user->location = $validated['city'];
        }

        $user->save();

        return Redirect::back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function updateAvatar(Request $request): RedirectResponse
    {
        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpeg,png,jpg,webp', 'max:2048'],
        ]);

        $user = Auth::user();
        $disk = StorageHelper::disk();

        if ($user->avatar && !str_starts_with($user->avatar, 'http')) {
            Storage::disk($disk)->delete($user->avatar);
        }

        $path = $request->file('avatar')->store('avatars', $disk);
        $user->avatar = $path;
        $user->save();

        return Redirect::back()->with('success', 'Foto profil berhasil diperbarui.');
    }

    public function removeAvatar(): RedirectResponse
    {
        $user = Auth::user();
        $disk = StorageHelper::disk();

        if ($user->avatar && !str_starts_with($user->avatar, 'http')) {
            Storage::disk($disk)->delete($user->avatar);
        }

        $user->avatar = null;
        $user->save();

        return Redirect::back()->with('success', 'Foto profil berhasil dihapus.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $user = Auth::user();

        if ($user->auth_provider === 'google') {
            return Redirect::back()->withErrors([
                'password' => 'Akun Google tidak dapat mengubah password.',
            ]);
        }

        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user->password = Hash::make($validated['password']);
        $user->save();

        return Redirect::back()->with('success', 'Password berhasil diubah.');
    }

    /**
     * Save a base64 image with an auto-generated thumbnail.
     */
    private function saveImageWithThumbnail(int $listingId, string $base64Image, int $sortOrder): void
    {
        $imageData = base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $base64Image));

        $filename = 'listings/' . $listingId . '/' . Str::random(20) . '.webp';
        $thumbFilename = 'listings/' . $listingId . '/' . Str::random(20) . '_thumb.webp';

        $disk = StorageHelper::disk();

        // Save full image - convert to webp and compress
        Storage::disk($disk)->put($filename, $this->compressImage($imageData));

        $thumbnailPath = null;

        // Generate thumbnail using GD
        $img = @imagecreatefromstring($imageData);
        if ($img !== false) {
            $width = imagesx($img);
            $height = imagesy($img);

            // Max dimension 320px for thumbnail
            $maxDim = 320;
            if ($width > $maxDim) {
                $ratio = $maxDim / $width;
                $newWidth = $maxDim;
                $newHeight = (int) ($height * $ratio);

                $thumb = imagecreatetruecolor($newWidth, $newHeight);
                // Preserve transparency for non-webp sources
                imagealphablending($thumb, false);
                imagesavealpha($thumb, true);
                imagecopyresampled($thumb, $img, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);

                ob_start();
                imagewebp($thumb, null, 80);
                $thumbData = ob_get_clean();
                Storage::disk($disk)->put($thumbFilename, $thumbData);

                imagedestroy($thumb);

                $thumbnailPath = $thumbFilename;
            }

            imagedestroy($img);
        }

        // If thumbnail generation failed or image was small, use original as thumbnail too
        if (!$thumbnailPath) {
            $thumbnailPath = $filename;
        }

        ListingImage::create([
            'listing_id' => $listingId,
            'path' => $filename,
            'thumbnail_path' => $thumbnailPath,
            'sort_order' => $sortOrder,
        ]);
    }

    /**
     * Compress image data to approximately 128KB.
     */
    private function compressImage(string $imageData, int $maxSize = 128000, int $quality = 85): string
    {
        $img = @imagecreatefromstring($imageData);
        if (!$img) {
            return $imageData;
        }

        $width = imagesx($img);
        $height = imagesy($img);

        // Scale down large images
        if ($width > 1200 || $height > 1200) {
            $ratio = min(1200 / $width, 1200 / $height);
            $newWidth = (int) ($width * $ratio);
            $newHeight = (int) ($height * $ratio);

            $scaled = imagecreatetruecolor($newWidth, $newHeight);
            imagealphablending($scaled, true);
            imagesavealpha($scaled, true);
            imagecopyresampled($scaled, $img, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
            imagedestroy($img);
            $img = $scaled;
        }

        // Encode with quality adjustment
        ob_start();
        while ($quality > 30) {
            imagejpeg($img, null, $quality);
            $encoded = ob_get_clean();
            if (strlen($encoded) <= $maxSize) {
                imagedestroy($img);
                return $encoded;
            }
            $quality -= 5;
        }

        // Final attempt at lowest quality
        ob_start();
        imagejpeg($img, null, 30);
        $encoded = ob_get_clean();
        imagedestroy($img);

        return $encoded;
    }
}