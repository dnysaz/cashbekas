import { Listing, PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import NavbarSearch from '@/Components/NavbarSearch';
import { storageUrl } from '@/utils';
import Footer from '@/Components/Footer';

interface UserProfileData {
    id: number;
    name: string;
    username: string;
    avatar?: string | null;
    location?: string | null;
    bio?: string | null;
    member_since: string;
    listings_count: number;
}

interface UserProfileProps {
    profile: UserProfileData;
    listings: Listing[];
    [key: string]: unknown;
}

export default function UserProfile({ auth, profile, listings }: PageProps<UserProfileProps>) {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(price);
    };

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

    return (
        <>
            <Head title={`${profile.name} — CashBekas`}>
                <meta name="description" content={`Lihat semua iklan dari ${profile.name} di CashBekas. ${profile.listings_count} iklan aktif.`} />
                <meta property="og:title" content={`${profile.name} — CashBekas`} />
                <meta property="og:description" content={`Lihat semua iklan dari ${profile.name} di CashBekas. ${profile.listings_count} iklan aktif.`} />
                {profile.avatar && <meta property="og:image" content={profile.avatar} />}
            </Head>

            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-700 to-teal-800 rounded-lg">
                                <span className="text-white font-bold text-sm">C</span>
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-cyan-800 to-teal-800 bg-clip-text text-transparent">
                                CashBekas
                            </span>
                        </Link>

                        {/* Search Bar */}
                        <div className="flex-1 max-w-lg mx-0 md:mx-4 lg:mx-8">
                            <NavbarSearch />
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
                {/* Profile Header */}
                <section className="bg-white border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                            {/* Avatar */}
                            <div className="shrink-0">
                                {profile.avatar ? (
                                    <img
                                        src={storageUrl(profile.avatar)}
                                        alt={profile.name}
                                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-gray-200"
                                    />
                                ) : (
                                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-cyan-600 to-teal-700 flex items-center justify-center">
                                        <span className="text-white font-bold text-2xl sm:text-3xl">
                                            {profile.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 text-center sm:text-left">
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                    {profile.name}
                                </h1>

                                {profile.bio && (
                                    <p className="mt-1.5 text-sm text-gray-500 max-w-lg">
                                        {profile.bio}
                                    </p>
                                )}

                                <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-sm text-gray-500">
                                    {profile.location && (
                                        <span className="flex items-center gap-1.5">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            {profile.location}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        Bergabung {profile.member_since}
                                    </span>
                                    <span className="flex items-center gap-1.5 text-cyan-800 font-medium">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                        </svg>
                                        {profile.listings_count} Iklan
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Listings Grid */}
                <section className="py-8 sm:py-12 bg-gray-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">
                                Semua Iklan
                            </h2>
                            <span className="text-sm text-gray-500">
                                {listings.length} iklan ditemukan
                            </span>
                        </div>

                        {listings.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="w-20 h-20 mx-auto bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                    </svg>
                                </div>
                                <p className="text-gray-500 font-medium">Belum ada iklan</p>
                                <p className="text-sm text-gray-400 mt-1">{profile.name} belum memiliki iklan aktif.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                                {listings.map((listing) => (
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

                                            {/* Condition badge */}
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
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                <Footer />
            </div>
        </>
    );
}
