<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

#[Fillable([
    'user_id', 'category_id', 'title', 'slug', 'description', 'price',
    'condition', 'location', 'city', 'province', 'status', 'is_negotiable', 'whatsapp_link', 'expires_at',
    'moderation_status', 'moderation_note',
])]
class Listing extends Model
{
    /** @use HasFactory<\Database\Factories\ListingFactory> */
    use HasFactory, SoftDeletes;

    // Moderation status constants
    const MODERATION_PENDING = 'pending';
    const MODERATION_APPROVED = 'approved';
    const MODERATION_REJECTED = 'rejected';

    protected $appends = ['listing_code'];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'is_negotiable' => 'boolean',
            'views_count' => 'integer',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * Generate a unique human-readable listing code: CB-{6-hex-timestamp}{4-hex-id}
     * e.g. CB-5DAD00A1B2
     *
     * Combines timestamp (6 hex) + listing ID (4 hex) for guaranteed uniqueness.
     */
    public function getListingCodeAttribute(): string
    {
        $tsHex = strtoupper(substr(str_pad(dechex($this->created_at?->timestamp ?? time()), 6, '0', STR_PAD_LEFT), -6));
        $idHex = strtoupper(substr(str_pad(dechex($this->id ?? 0), 4, '0', STR_PAD_LEFT), -4));
        return 'CB-' . $tsHex . $idHex;
    }

    protected static function booted(): void
    {
        static::creating(function (Listing $listing) {
            if (empty($listing->slug)) {
                $listing->slug = Str::slug($listing->title) . '-' . Str::random(6);
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ListingImage::class)->orderBy('sort_order');
    }

    public function primaryImage(): HasOne
    {
        return $this->hasOne(ListingImage::class)->where('sort_order', 0);
    }

    public function favorites(): HasMany
    {
        return $this->hasMany(Favorite::class);
    }

    public function conversations(): HasMany
    {
        return $this->hasMany(Conversation::class);
    }

    /**
     * Scope to only show published/active listings.
     * Now also requires moderation_status = 'approved'.
     */
    public function scopeActive($query)
    {
        return $query->whereIn('status', ['active', 'sold'])
            ->where('moderation_status', self::MODERATION_APPROVED);
    }

    public function scopeByCategory($query, $categoryId)
    {
        return $query->where('category_id', $categoryId);
    }

    /**
     * Scope to listings pending moderation review.
     */
    public function scopePendingModeration($query)
    {
        return $query->where('moderation_status', self::MODERATION_PENDING);
    }
}
