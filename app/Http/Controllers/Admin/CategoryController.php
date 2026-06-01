<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Helpers\StorageHelper;
use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(): Response
    {
        // Fetch parent categories with their direct children
        $categories = Category::withCount('listings')
            ->with(['children' => function ($q) {
                $q->withCount('listings')->orderBy('sort_order');
            }])
            ->parents()
            ->get();

        // For each parent category, compute total listings including subcategories
        $categories->each(function ($cat) {
            $cat->total_listings = $cat->listings_count + $cat->children->sum('listings_count');
        });

        $stats = [
            'total' => Category::count(),
            'parents' => Category::whereNull('parent_id')->count(),
            'subcategories' => Category::whereNotNull('parent_id')->count(),
            'with_listings' => Category::where(function ($q) {
                $q->has('listings', '>', 0)
                  ->orWhereHas('children', fn ($q2) => $q2->has('listings', '>', 0));
            })->count(),
        ];

        return Inertia::render('Admin/Categories', [
            'categories' => $categories,
            'stats' => $stats,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255',
            'icon' => 'nullable|string|max:255',
            'parent_id' => 'nullable|exists:categories,id',
            'sort_order' => 'nullable|integer|min:0|max:999',
            'description' => 'nullable|string|max:1000',
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['name']);
        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        // Ensure unique slug
        $baseSlug = $validated['slug'];
        $counter = 1;
        while (Category::where('slug', $validated['slug'])->exists()) {
            $validated['slug'] = $baseSlug . '-' . $counter;
            $counter++;
        }

        // Handle icon image upload
        if ($request->hasFile('icon_image')) {
            $path = $request->file('icon_image')->store('categories', StorageHelper::disk());
            $validated['icon'] = $path;
        }

        Category::create($validated);

        $type = $validated['parent_id'] ? 'Subkategori' : 'Kategori';
        return redirect()->back()->with('success', "{$type} berhasil ditambahkan.");
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255',
            'icon' => 'nullable|string|max:255',
            'parent_id' => 'nullable|exists:categories,id',
            'sort_order' => 'nullable|integer|min:0|max:999',
            'description' => 'nullable|string|max:1000',
        ]);

        // Prevent setting parent to itself or its own child
        if ($validated['parent_id'] == $category->id) {
            return redirect()->back()->with('error', 'Kategori tidak bisa menjadi parent dari dirinya sendiri.');
        }

        if ($validated['parent_id']) {
            $childIds = $this->getAllChildIds($category);
            if (in_array($validated['parent_id'], $childIds)) {
                return redirect()->back()->with('error', 'Tidak bisa memilih subkategori sebagai parent.');
            }
        }

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['name']);
        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        // Ensure unique slug (excluding self)
        $baseSlug = $validated['slug'];
        $counter = 1;
        while (Category::where('slug', $validated['slug'])->where('id', '!=', $category->id)->exists()) {
            $validated['slug'] = $baseSlug . '-' . $counter;
            $counter++;
        }

        // Handle icon image upload (replace old image if exists)
        if ($request->hasFile('icon_image')) {
            // Delete old icon if it's an uploaded image (file paths contain '/')
            $oldIcon = $category->icon;
            if ($oldIcon && str_contains($oldIcon, '/') && !str_starts_with($oldIcon, 'http')) {
                Storage::disk(StorageHelper::disk())->delete($oldIcon);
            }
            $path = $request->file('icon_image')->store('categories', StorageHelper::disk());
            $validated['icon'] = $path;
        }

        $category->update($validated);

        $type = $category->parent_id ? 'Subkategori' : 'Kategori';
        return redirect()->back()->with('success', "{$type} berhasil diperbarui.");
    }

    public function destroy(Category $category): RedirectResponse
    {
        if ($category->listings()->count() > 0) {
            return redirect()->back()->with('error', 'Kategori tidak bisa dihapus karena masih memiliki iklan terkait.');
        }

        // Move children to parent's parent level
        $parentId = $category->parent_id;
        $category->children()->update(['parent_id' => $parentId]);

        $name = $category->name;
        $category->delete();

        $type = $parentId ? 'Subkategori' : 'Kategori';
        return redirect()->back()->with('success', "{$type} {$name} berhasil dihapus.");
    }

    public function removeIcon(Category $category): RedirectResponse
    {
        $oldIcon = $category->icon;
        if ($oldIcon && str_contains($oldIcon, '/') && !str_starts_with($oldIcon, 'http')) {
            Storage::disk(StorageHelper::disk())->delete($oldIcon);
        }

        $category->icon = '';
        $category->save();

        return redirect()->back()->with('success', 'Icon kategori berhasil dihapus.');
    }

    private function getAllChildIds(Category $category): array
    {
        $ids = [];
        foreach ($category->children as $child) {
            $ids[] = $child->id;
            $ids = array_merge($ids, $this->getAllChildIds($child));
        }
        return $ids;
    }
}
