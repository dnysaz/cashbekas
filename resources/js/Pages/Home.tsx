import { Category, Listing, PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { storageUrl } from '@/utils';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from '@/Context/LocationContext';

// Above-the-fold: loaded eagerly
import HeroSection from '@/Components/HeroSection';
import GoogleAdBanner from '@/Components/GoogleAdBanner';
import { SkeletonGrid } from '@/Components/SkeletonCard';

// Below-the-fold: lazy loaded
const CategoriesSection = lazy(() => import('@/Components/CategoriesSection'));
const LatestListingsSection = lazy(() => import('@/Components/LatestListingsSection'));
const FAQSection = lazy(() => import('@/Components/FAQSection'));
const CTASection = lazy(() => import('@/Components/CTASection'));
const FooterLazy = lazy(() => import('@/Components/Footer'));

interface HomeStats {
    totalUsers: number;
    totalActiveListings: number;
    freeCredits?: number;
    creditPrice?: number;
}

interface SiteSettings {
    site_name: string;
    site_logo: string | null;
    seo_title: string;
    seo_description: string;
    seo_keywords: string;
    og_image: string | null;
}

interface HomeProps {
    categories: Category[];
    latestListings: Listing[];
    currentLokasi?: string | null;
    stats: HomeStats;
    siteSettings: SiteSettings;
    [key: string]: unknown;
}

function SectionFallback({ type }: { type?: 'grid' | 'default' }) {
    if (type === 'grid') {
        return (
            <section className="py-12 sm:py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <div className="h-7 bg-gray-200 rounded-lg w-48 relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                        </div>
                        <div className="mt-1 h-4 bg-gray-200 rounded-lg w-36 relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                        </div>
                    </div>
                    <SkeletonGrid count={8} cols="grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" />
                </div>
            </section>
        );
    }
    return (
        <section className="py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-center py-10">
                    <div className="w-8 h-8 border-2 border-cyan-800 border-t-transparent rounded-full animate-spin" />
                </div>
            </div>
        </section>
    );
}

function LocationMenu({ show, onClose, location }: {
    show: boolean;
    onClose: () => void;
    location: { province: string } | null;
}) {
    const { setShowModal, setLocation } = useLocation();
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                onClose();
            }
        }
        if (show) {
            document.addEventListener('mousedown', handleClick);
        }
        return () => document.removeEventListener('mousedown', handleClick);
    }, [show, onClose]);

    if (!show || !location) return null;

    return (
        <div ref={ref} className="absolute top-full mt-2 right-0 bg-white rounded-2xl border border-gray-200 p-3 w-64 z-50">
            <p className="text-xs text-gray-400 mb-2">Lokasi kamu</p>
            <p className="text-sm font-medium text-gray-900 mb-3">
                {location.province}
            </p>
            <button
                onClick={() => { onClose(); setShowModal(true); }}
                className="w-full text-left px-3 py-2 rounded-xl text-sm text-cyan-800 hover:bg-cyan-50 transition-colors"
            >
                Ganti lokasi
            </button>
            <button
                onClick={() => {
                    onClose();
                    setLocation({ province: 'Indonesia' });
                    const currentPath = window.location.pathname + window.location.search;
                    router.visit(currentPath, { preserveScroll: true, preserveState: false });
                }}
                className="block w-full text-left px-3 py-2 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
                Lihat semua iklan Indonesia
            </button>
        </div>
    );
}

export default function Home({ auth, categories, latestListings, stats, siteSettings }: PageProps<HomeProps>) {
    const { location: userLocation } = useLocation();
    const [showLocMenu, setShowLocMenu] = useState(false);
    const closeLocMenu = useCallback(() => setShowLocMenu(false), []);

    const ogImageUrl = siteSettings.og_image ? storageUrl(siteSettings.og_image) : undefined;

    return (
        <>
            <Head title={siteSettings.seo_title || siteSettings.site_name}>
                <meta name="description" content={siteSettings.seo_description} />
                <meta name="keywords" content={siteSettings.seo_keywords} />
                <meta property="og:title" content={siteSettings.seo_title || siteSettings.site_name} />
                <meta property="og:description" content={siteSettings.seo_description} />
                <meta property="og:site_name" content={siteSettings.site_name} />
                {ogImageUrl && <meta property="og:image" content={ogImageUrl} />}
                <meta name="twitter:title" content={siteSettings.seo_title || siteSettings.site_name} />
                <meta name="twitter:description" content={siteSettings.seo_description} />
                {ogImageUrl && <meta name="twitter:image" content={ogImageUrl} />}
            </Head>

            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-700 to-teal-800 rounded-lg">
                                {siteSettings.site_logo ? (
                                    <img src={storageUrl(siteSettings.site_logo)} alt={siteSettings.site_name} className="w-6 h-6 object-contain" />
                                ) : (
                                    <span className="text-white font-bold text-sm">{siteSettings.site_name.charAt(0)}</span>
                                )}
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-cyan-800 to-teal-800 bg-clip-text text-transparent">
                                {siteSettings.site_name}
                            </span>
                        </Link>

                        {/* Location Badge */}
                        {userLocation && (
                            <div className="relative">
                                <button
                                    onClick={() => setShowLocMenu((v) => !v)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-xs font-medium rounded-xl transition-colors"
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    {userLocation.province}
                                </button>

                                <LocationMenu
                                    show={showLocMenu}
                                    onClose={closeLocMenu}
                                    location={userLocation}
                                />
                            </div>
                        )}

                        {/* Nav Menu */}
                        <div className="hidden md:flex items-center gap-1">
                            <Link
                                href={route('listings.index')}
                                className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-cyan-800 hover:bg-cyan-50 rounded-xl transition-all"
                            >
                                Semua Iklan
                            </Link>
                            <a
                                href="#kategori"
                                onClick={(e) => { e.preventDefault(); document.getElementById('kategori')?.scrollIntoView({ behavior: 'smooth' }); }}
                                className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-cyan-800 hover:bg-cyan-50 rounded-xl transition-all"
                            >
                                Kategori
                            </a>
                            <a
                                href="#faq"
                                onClick={(e) => { e.preventDefault(); document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }); }}
                                className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-cyan-800 hover:bg-cyan-50 rounded-xl transition-all"
                            >
                                FAQ
                            </a>
                            <Link
                                href={route('about')}
                                className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-cyan-800 hover:bg-cyan-50 rounded-xl transition-all"
                            >
                                Tentang
                            </Link>
                        </div>

                        {/* Auth Buttons */}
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
            <div className="pt-16">
                {/* Hero — eager (above the fold) */}
                <HeroSection stats={stats} />

                {/* Google Ad — Home Top */}
                <GoogleAdBanner position="home_top" />

                {/* Categories — lazy (below the fold on mobile) */}
                <Suspense fallback={<SectionFallback />}>
                    <CategoriesSection categories={categories} />
                </Suspense>

                {/* Latest Listings — lazy with skeleton grid */}
                <Suspense fallback={<SectionFallback type="grid" />}>
                    <LatestListingsSection listings={latestListings} />
                </Suspense>

                {/* Google Ad — di atas FAQ */}
                <GoogleAdBanner position="between" />

                {/* FAQ — lazy */}
                <Suspense fallback={<SectionFallback />}>
                    <FAQSection />
                </Suspense>

                {/* CTA — lazy */}
                <Suspense fallback={<SectionFallback />}>
                    <CTASection />
                </Suspense>

                {/* Footer — lazy */}
                <Suspense fallback={null}>
                    <FooterLazy />
                </Suspense>
            </div>
        </>
    );
}
