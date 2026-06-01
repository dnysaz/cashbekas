import { Listing } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { storageUrl } from '@/utils';

interface Props {
    listings: Listing[];
}

const conditionLabels: Record<string, string> = {
    new: 'Baru',
    like_new: 'Seperti Baru',
    good: 'Baik',
    fair: 'Cukup',
    damaged: 'Rusak',
};

const conditionColors: Record<string, string> = {
    new: 'bg-green-100 text-green-800',
    like_new: 'bg-blue-100 text-blue-800',
    good: 'bg-yellow-100 text-yellow-800',
    fair: 'bg-cyan-100 text-cyan-900',
    damaged: 'bg-red-100 text-red-800',
};

const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(price);
};

export default function LatestListingsSection({ listings }: Props) {
    const page = usePage();
    const props = page.props as Record<string, unknown>;
    const adEnabled = (props.adEnabled as Record<string, boolean> | undefined)?.['between'] ?? true;

    // Insert Google ad every 5 listings
    const items: React.ReactNode[] = [];
    listings.forEach((listing, index) => {
        items.push(
            <Link
                key={listing.id}
                href={route('listings.show', listing.slug)}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-cyan-200 transition-all duration-200"
            >
                {/* Image */}
                <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                    {listing.primary_image ? (
                        <img
                            src={storageUrl(listing.primary_image.thumbnail_path || listing.primary_image.path)}
                            alt={listing.primary_image.alt_text || listing.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                                const target = e.currentTarget;
                                target.style.display = 'none';
                                const placeholder = target.nextElementSibling;
                                if (placeholder) placeholder.classList.remove('hidden');
                            }}
                        />
                    ) : null}
                    <div className={`absolute inset-0 flex items-center justify-center ${listing.primary_image ? 'hidden' : ''}`}>
                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto bg-white/80 rounded-2xl flex items-center justify-center mb-2">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <span className="text-xs text-gray-400 font-medium">{listing.image_count} foto</span>
                        </div>
                    </div>

                    {listing.status === 'sold' && (
                        <div className="absolute inset-0 z-10 pointer-events-none">
                            <div className="absolute inset-0 bg-black/20" />
                            <div className="absolute top-0 right-0 overflow-hidden w-24 h-24">
                                <div className="absolute top-3 right-[-36px] bg-red-600 text-white text-[11px] font-bold uppercase px-10 py-1.5 rotate-45 shadow-lg text-center tracking-[0.1em]">
                                    Sold!
                                </div>
                            </div>
                        </div>
                    )}

                    {listing.image_count > 1 && (
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg">
                            <div className="flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {listing.image_count}
                            </div>
                        </div>
                    )}

                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                        className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
                    >
                        <svg className="w-4 h-4 text-gray-600 hover:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </button>

                    <div className="absolute bottom-3 left-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-lg backdrop-blur-sm ${conditionColors[listing.condition] || 'bg-gray-100 text-gray-800'}`}>
                            {conditionLabels[listing.condition] || listing.condition}
                        </span>
                    </div>
                </div>

                {/* Info */}
                <div className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-cyan-900 transition-colors min-h-[2.5rem]">
                        {listing.title}
                    </h3>

                    <p className="mt-1.5 text-lg font-bold text-cyan-900">
                        {formatPrice(listing.price)}
                    </p>

                    {listing.is_negotiable && (
                        <span className="inline-flex items-center mt-0.5 text-xs text-cyan-800 font-medium">
                            <svg className="w-3 h-3 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 15l3-3m0 0l3-3m-3 3l-3 3m3-3l3-3" />
                            </svg>
                            Bisa Nego
                        </span>
                    )}

                    <div className="mt-2.5 flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {listing.city || listing.location}
                        </div>
                        <span>{listing.created_at}</span>
                    </div>
                </div>
            </Link>
        );

        // Insert Google ad placeholder after every 5th listing (same card size)
        if ((index + 1) % 5 === 0 && index + 1 < listings.length && adEnabled) {
            items.push(
                <div key={`ad-${index}`} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 relative">
                    <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-full h-full bg-gray-100" />
                        </div>
                    </div>
                    <div className="p-4">
                        <div className="h-5 bg-gray-100 rounded-md w-3/4" />
                        <div className="mt-3 h-6 bg-gray-100 rounded-md w-1/2" />
                        <div className="mt-3 flex items-center gap-2">
                            <div className="h-3 bg-gray-100 rounded w-16" />
                            <div className="h-3 bg-gray-100 rounded w-12 ml-auto" />
                        </div>
                    </div>
                </div>
            );
        }
    });

    return (
        <section className="py-12 sm:py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Iklan Terbaru</h2>
                        <p className="mt-1 text-gray-500">Temukan barang bekas terbaru</p>
                    </div>
                    <Link href={route('listings.index')} className="hidden sm:inline-flex items-center gap-1 text-cyan-800 hover:text-cyan-900 font-medium text-sm transition-colors">
                        Lihat Semua
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                    {items}
                </div>

                {/* View All Button */}
                <div className="mt-10 text-center">
                    <Link
                        href={route('listings.index')}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-800 text-white text-sm font-medium rounded-xl hover:bg-cyan-900 transition-all duration-200 shadow-lg shadow-cyan-900/20 hover:shadow-xl hover:shadow-cyan-900/30 hover:-translate-y-0.5"
                    >
                        Lihat Semua Iklan
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </Link>
                </div>
            </div>
        </section>
    );
}
