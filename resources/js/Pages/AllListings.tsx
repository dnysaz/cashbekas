import { Category, Listing, PageProps } from '@/types';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import NavbarSearch from '@/Components/NavbarSearch';
import GoogleAdBanner from '@/Components/GoogleAdBanner';
import { SkeletonGrid } from '@/Components/SkeletonCard';
import { storageUrl } from '@/utils';
import { useLocation } from '@/Context/LocationContext';
import Footer from '@/Components/Footer';

interface AllListingsProps {
    results: Listing[];
    categories: Category[];
    kategori: string | null;
    currentLokasi?: string | null;
    total: number;
    perPage: number;
    currentPage: number;
    [key: string]: unknown;
}

export default function AllListings({ auth, results, categories, kategori, currentLokasi, total, perPage, currentPage }: PageProps<AllListingsProps>) {
    const { location: userLocation, setShowModal } = useLocation();
    const ctx = usePage();
    const ctxProps = ctx.props as Record<string, unknown>;
    const adEnabled = (ctxProps.adEnabled as Record<string, boolean> | undefined)?.['between'] ?? true;
    const [allListings, setAllListings] = useState<Listing[]>(results);
    const [page, setPage] = useState(currentPage);
    const [hasMore, setHasMore] = useState(total > results.length);
    const [loading, setLoading] = useState(false);
    const loadingRef = useRef(false);
    const observerRef = useRef<HTMLDivElement>(null);

    // Determine active category from URL parameter
    const activeCategory = kategori
        ? categories.find((c) => c.slug === kategori)?.id
          ?? categories.find((c) => c.children?.some((child) => child.slug === kategori))?.id
          ?? null
        : null;

    // Determine if current kategori is a child slug
    const activeChildSlug = (() => {
        if (!kategori) return null;
        for (const cat of categories) {
            if (cat.children?.some(child => child.slug === kategori)) {
                return kategori;
            }
        }
        return null;
    })();

    // The parent category whose children we should show
    const parentForChildren = kategori
        ? categories.find(c => c.slug === kategori)
          ?? (activeChildSlug ? categories.find(c => c.children?.some(child => child.slug === kategori)) : null)
          ?? null
        : null;

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(price);
    };

    // Infinite scroll: load more listings when sentinel is visible
    const loadMore = useCallback(async () => {
        if (loadingRef.current || !hasMore) return;
        loadingRef.current = true;
        setLoading(true);
        try {
            const nextPage = page + 1;
            const params = new URLSearchParams({ page: String(nextPage) });
            if (kategori) params.set('kategori', kategori);
            if (currentLokasi) params.set('lokasi', currentLokasi);

            const res = await fetch(`/api/listings/more?${params}`);
            const data = await res.json();

            if (data.listings && data.listings.length > 0) {
                setAllListings((prev) => [...prev, ...data.listings]);
                setPage(nextPage);
                setHasMore(data.hasMore);
            } else {
                setHasMore(false);
            }
        } catch {
            // Silently fail — user can scroll again to retry
        } finally {
            loadingRef.current = false;
            setLoading(false);
        }
    }, [hasMore, page, kategori, currentLokasi]);

    // IntersectionObserver to trigger load more
    useEffect(() => {
        const sentinel = observerRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !loadingRef.current) {
                    loadMore();
                }
            },
            { rootMargin: '200px' }
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [loadMore, hasMore]);

    // Reset when kategori changes (page reload via Inertia)
    useEffect(() => {
        setAllListings(results);
        setPage(currentPage);
        setHasMore(total > results.length);
        setLoading(false);
    }, [kategori]);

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

    const handleCategoryClick = (slug: string | null) => {
        if (slug) {
            router.get(route('listings.index', { kategori: slug }));
        } else {
            router.get(route('listings.index'));
        }
    };

    return (
        <>
            <Head title="Semua Iklan — CashBekas" />

            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-700 to-teal-800 rounded-lg">
                                <span className="text-white font-bold text-sm">C</span>
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-cyan-800 to-teal-800 bg-clip-text text-transparent">
                                CashBekas
                            </span>
                        </Link>

                        {/* Location Badge */}
                        {userLocation && (
                            <div className="relative">
                                <button
                                    onClick={() => setShowModal(true)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-xs font-medium rounded-xl transition-colors"
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    {userLocation.province}
                                </button>
                            </div>
                        )}

                        {/* Search Bar */}
                        <div className="flex-1 max-w-lg mx-0 md:mx-4 lg:mx-8">
                            <NavbarSearch />
                        </div>

                        <div className="flex items-center gap-1 md:gap-3">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center px-3 md:px-4 py-2 bg-cyan-800 text-white text-sm font-medium rounded-xl hover:bg-cyan-900 transition-colors"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="px-2 md:px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="inline-flex items-center px-3 md:px-4 py-2 bg-cyan-800 text-white text-sm font-medium rounded-xl hover:bg-cyan-900 transition-colors"
                                    >
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="pt-16 bg-gray-50 min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
                    {/* Page Header */}
                    <div className="mb-6 sm:mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Semua Iklan</h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    {allListings.length} iklan tersedia
                                </p>
                            </div>
                            <Link
                                href="/"
                                className="hidden sm:inline-flex items-center gap-1 text-sm text-gray-500 hover:text-cyan-800 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Kembali
                            </Link>
                        </div>
                    </div>

                    {/* Category Cards — Same style as Home */}
                    <div className="mb-6">
                        <div className="flex md:grid md:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory md:overflow-visible md:pb-0"
                            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                            {/* All Categories */}
                            <div className="group relative flex flex-col items-center shrink-0 w-[100px] sm:w-auto snap-start md:shrink md:w-auto">
                                <button
                                    onClick={() => handleCategoryClick(null)}
                                    className={`flex flex-col items-center p-4 sm:p-5 bg-white rounded-2xl border transition-all duration-200 w-full ${
                                        activeCategory === null
                                            ? 'border-cyan-400 bg-cyan-50 shadow-sm'
                                            : 'border-gray-100 hover:border-cyan-200'
                                    }`}
                                >
                                    <div className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl text-2xl sm:text-3xl transition-colors ${
                                        activeCategory === null
                                            ? 'bg-cyan-100'
                                            : 'bg-cyan-50 group-hover:bg-cyan-100'
                                    }`}>
                                        📋
                                    </div>
                                    <span className={`mt-2.5 text-xs sm:text-sm font-medium text-center transition-colors ${
                                        activeCategory === null ? 'text-cyan-800' : 'text-gray-700 group-hover:text-cyan-900'
                                    }`}>
                                        Semua
                                    </span>
                                </button>
                            </div>

                            {categories.map((category) => {
                                const catListingCount = allListings.filter((r) => {
                                    if (!r.category) return false;
                                    if (r.category.slug === category.slug) return true;
                                    if (category.children?.length) {
                                        return category.children.some(child => child.slug === r.category!.slug);
                                    }
                                    return false;
                                }).length;

                                const isActive = activeCategory === category.id;

                                return (
                                    <div
                                        key={category.id}
                                        className="group relative flex flex-col items-center shrink-0 w-[100px] sm:w-auto snap-start md:shrink md:w-auto"
                                    >
                                        <button
                                            onClick={() => handleCategoryClick(category.slug)}
                                            className={`flex flex-col items-center p-4 sm:p-5 bg-white rounded-2xl border transition-all duration-200 w-full ${
                                                isActive
                                                    ? 'border-cyan-400 bg-cyan-50 shadow-sm'
                                                    : 'border-gray-100 hover:border-cyan-200'
                                            }`}
                                        >
                                            <div className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl text-2xl sm:text-3xl transition-colors ${
                                                isActive
                                                    ? 'bg-cyan-100'
                                                    : 'bg-cyan-50 group-hover:bg-cyan-100'
                                            }`}>
                                                {category.icon || '📦'}
                                            </div>
                                            <span className={`mt-2.5 text-xs sm:text-sm font-medium text-center transition-colors ${
                                                isActive ? 'text-cyan-800' : 'text-gray-700 group-hover:text-cyan-900'
                                            }`}>
                                                {category.name}
                                            </span>
                                            {catListingCount > 0 && (
                                                <span className="text-[10px] text-gray-400 -mt-0.5">
                                                    {catListingCount}
                                                </span>
                                            )}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Subcategory Pills — based on URL kategori */}
                        {parentForChildren && parentForChildren.children && parentForChildren.children.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                                {parentForChildren.children.map((child) => {
                                    const childCount = allListings.filter(r => r.category?.slug === child.slug).length;
                                    const isActive = activeChildSlug === child.slug;
                                    return (
                                        <button
                                            key={child.id}
                                            onClick={() => handleCategoryClick(child.slug)}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                                                isActive
                                                    ? 'bg-cyan-800 text-white shadow-sm'
                                                    : 'bg-white border border-gray-200 text-gray-600 hover:border-cyan-300 hover:text-cyan-800'
                                            }`}
                                        >
                                            <span>{child.icon || '•'}</span>
                                            {child.name}
                                            {childCount > 0 && (
                                                <span className={`ml-0.5 ${isActive ? 'text-cyan-200' : 'text-gray-400'}`}>
                                                    ({childCount})
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Results Grid — 5 columns on xl */}
                    <div>
                        {allListings.length > 0 ? (
                            <>
                                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                                    {(() => {
                                        const items: React.ReactNode[] = [];
                                        allListings.forEach((listing, index) => {
                                            items.push(
                                                <Link
                                                    key={listing.id}
                                                    href={route('listings.show', listing.slug)}
                                                    className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-cyan-200 transition-all duration-200"
                                                >
                                                    <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                                                        {listing.primary_image ? (
                                                            <img
                                                                src={storageUrl(listing.primary_image.thumbnail_path || listing.primary_image.path)}
                                                                alt={listing.primary_image.alt_text || listing.title}
                                                                loading="lazy"
                                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center">
                                                                <div className="text-center">
                                                                    <div className="w-16 h-16 mx-auto bg-white/80 rounded-2xl flex items-center justify-center mb-2">
                                                                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                                        </svg>
                                                                    </div>
                                                                    <span className="text-xs text-gray-400 font-medium">{listing.image_count} foto</span>
                                                                </div>
                                                            </div>
                                                        )}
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

                                                        <div className="absolute bottom-3 left-3">
                                                            <span className={`text-xs font-medium px-2 py-1 rounded-lg backdrop-blur-sm ${conditionColors[listing.condition] || 'bg-gray-100 text-gray-800'}`}>
                                                                {conditionLabels[listing.condition] || listing.condition}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="p-3">
                                                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-cyan-800 transition-colors min-h-[2.5rem]">
                                                            {listing.title}
                                                        </h3>
                                                        <p className="mt-1.5 text-base font-bold text-cyan-900">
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
                                                        <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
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

                                            // Insert Google ad placeholder after every 6th listing
                                            if ((index + 1) % 6 === 0 && index + 1 < allListings.length && adEnabled) {
                                                items.push(
                                                    <div key={`ad-${index}`} className="group bg-white rounded-xl overflow-hidden border border-gray-100 relative">
                                                        <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                                                            <div className="absolute inset-0 flex items-center justify-center">
                                                                <div className="w-full h-full bg-gray-100" />
                                                            </div>
                                                        </div>
                                                        <div className="p-3">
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
                                        return items;
                                    })()}
                                </div>

                                {/* Infinite scroll — show skeleton when loading */}
                                {loading && (
                                    <div className="mt-6">
                                        <SkeletonGrid count={5} cols="grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" />
                                    </div>
                                )}

                                {/* Infinite scroll sentinel */}
                                {hasMore && <div ref={observerRef} className="h-4" />}

                                {!hasMore && allListings.length > perPage && (
                                    <div className="mt-8 text-center">
                                        <p className="text-sm text-gray-400">Semua iklan sudah ditampilkan ({total} iklan)</p>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                                <div className="w-20 h-20 mx-auto bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum ada iklan</h3>
                                <p className="text-sm text-gray-500 mb-6">
                                    Belum ada barang bekas yang dipasang. Jadilah yang pertama!
                                </p>
                                <Link
                                    href={route('register')}
                                    className="inline-flex items-center px-6 py-3 bg-cyan-800 text-white font-medium rounded-xl hover:bg-cyan-900 transition-colors"
                                >
                                    Pasang Iklan Sekarang
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <GoogleAdBanner position="between" />

            <Footer />
        </>
    );
}
