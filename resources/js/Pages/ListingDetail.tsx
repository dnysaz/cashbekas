import { ListingDetail, PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect, useCallback } from 'react';
import NavbarSearch from '@/Components/NavbarSearch';
import GoogleAdBanner from '@/Components/GoogleAdBanner';
import LocationMap from '@/Components/LocationMap';
import SkeletonDetail from '@/Components/SkeletonDetail';
import ImageLightbox from '@/Components/ImageLightbox';
import { storageUrl, csrfToken } from '@/utils';
import Footer from '@/Components/Footer';
import { useToast } from '@/Context/ToastContext';

interface ListingDetailProps {
    listing: ListingDetail;
    [key: string]: unknown;
}

export default function DetailPage({ auth, listing }: PageProps<ListingDetailProps>) {
    const toast = useToast();
    const [pageLoading, setPageLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [isFavorited, setIsFavorited] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportReason, setReportReason] = useState('');
    const [reportDescription, setReportDescription] = useState('');
    const [reporting, setReporting] = useState(false);

    // Show skeleton on mount and when navigating between listings
    useEffect(() => {
        setPageLoading(true);
        const timer = setTimeout(() => setPageLoading(false), 250);
        return () => clearTimeout(timer);
    }, [listing.id]);

    // Check favorite status on mount
    useEffect(() => {
        if (!auth.user) return;
        fetch(route('favorites.check', listing.id))
            .then(res => res.json())
            .then(data => setIsFavorited(data.favorited))
            .catch(() => {});
    }, [auth.user, listing.id]);

    const handleToggleFavorite = useCallback(() => {
        if (!auth.user) {
            router.visit(route('login'));
            return;
        }
        fetch(route('favorites.toggle'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-XSRF-TOKEN': csrfToken(),
            },
            credentials: 'include',
            body: JSON.stringify({ listing_id: listing.id }),
        })
            .then(res => res.json())                .then(data => {
                setIsFavorited(data.favorited);
                toast.success(data.message);
            })
            .catch(() => toast.error('Gagal menyimpan. Coba lagi.'));
    }, [auth.user, listing.id, toast]);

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

    const currentImage = listing.images[selectedImage];

    // Get phone numbers from seller
    const phoneNumbers = [listing.user.phone, listing.user.phone_2].filter(Boolean) as string[];

    const formatWaPhone = (phone: string) => {
        const digits = phone.replace(/\D/g, '');
        if (digits.startsWith('0')) return '62' + digits.slice(1);
        if (digits.startsWith('62')) return digits;
        return '62' + digits;
    };
    const waMessage = encodeURIComponent(`Halo, saya melihat iklan Anda di CashBekas dengan judul "${listing.title}", saya tertarik apakah bisa saya tanya lebih banyak terkait barang ini?`);
    const waUrl = (phone: string) => `https://wa.me/${formatWaPhone(phone)}?text=${waMessage}`;

    const handleShare = useCallback(() => {
        const shareText = `Halo, mungkin kamu tertarik dengan barang ini?\n\n${listing.title}\n${listing.description ? listing.description.substring(0, 150) : ''}\n\nBisa cek di ${window.location.href} ya!`;

        if (navigator.share) {
            navigator.share({
                title: listing.title,
                text: shareText,
                url: window.location.href,
            }).catch(() => {});
        } else {
            navigator.clipboard.writeText(shareText).then(() => {
                toast.success('Link berhasil disalin!');
            }).catch(() => {
                toast.error('Gagal menyalin link.');
            });
        }
    }, [listing.title, listing.description, toast]);

    const handleReport = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        if (!reportReason.trim()) return;
        setReporting(true);
        router.post(route('report.store', listing.slug), {
            reason: reportReason,
            description: reportDescription,
        }, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                setShowReportModal(false);
                setReportReason('');
                setReportDescription('');
                setReporting(false);
                toast.success('Laporan berhasil dikirim. Terima kasih!');
            },
            onError: () => {
                setReporting(false);
                toast.error('Gagal mengirim laporan. Coba lagi.');
            },
        });
    }, [listing.slug, reportReason, reportDescription, router, toast]);

    const reportReasons = [
        'Iklan mencurigakan atau penipuan',
        'Barang tidak sesuai deskripsi',
        'Harga tidak wajar',
        'Barang ilegal atau dilarang',
        'Iklan duplikat atau spam',
        'Kategori tidak sesuai',
        'Lainnya',
    ];

    // Truncate description for OG meta
    const ogDescription = listing.description
        ? listing.description.substring(0, 200).replace(/\n/g, ' ') + (listing.description.length > 200 ? '...' : '')
        : `Jual ${listing.title} harga ${formatPrice(listing.price)} di CashBekas`;

    const ogImage = listing.images[0]?.path || '';

    return (
        <>
            <Head title={`${listing.title} — CashBekas`}>
                {/* Open Graph / SEO */}
                <meta property="og:title" content={`${listing.title} — CashBekas`} />
                <meta property="og:description" content={ogDescription} />
                {ogImage && <meta property="og:image" content={ogImage} />}
                <meta property="og:image:alt" content={listing.title} />
                <meta property="og:url" content={window.location.href} />
                <meta property="og:type" content="website" />
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={`${listing.title} — CashBekas`} />
                <meta name="twitter:description" content={ogDescription} />
                {ogImage && <meta name="twitter:image" content={ogImage} />}
                <meta name="description" content={ogDescription} />
            </Head>

            {/* Image Lightbox */}
            {lightboxOpen && (
                <ImageLightbox
                    images={listing.images}
                    currentIndex={selectedImage}
                    onClose={() => setLightboxOpen(false)}
                    onNavigate={(index) => setSelectedImage(index)}
                />
            )}

            {/* Top Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-4">
                            <Link href={route('home')} className="flex items-center gap-2">
                                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-600 to-teal-700 rounded-lg">
                                    <span className="text-white font-bold text-sm">C</span>
                                </div>
                                <span className="text-xl font-bold bg-gradient-to-r from-cyan-700 to-teal-700 bg-clip-text text-transparent">
                                    CashBekas
                                </span>
                            </Link>

                        </div>

                        {/* Search Bar */}
                        <div className="flex-1 max-w-lg mx-0 md:mx-4 lg:mx-8">
                            <NavbarSearch />
                        </div>

                        <div className="flex items-center gap-1 md:gap-3">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center px-3 md:px-4 py-2 bg-cyan-700 text-white text-sm font-medium rounded-xl hover:bg-cyan-800 transition-colors"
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
                                        className="inline-flex items-center px-3 md:px-4 py-2 bg-cyan-700 text-white text-sm font-medium rounded-xl hover:bg-cyan-800 transition-colors"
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
                {pageLoading && <SkeletonDetail />}

                {!pageLoading && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
                    {/* Google Ad — Above Breadcrumb */}
                    <GoogleAdBanner position="detail_top" />

                    {/* Breadcrumb */}
                    <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6" aria-label="Breadcrumb">
                        <Link href={route('home')} className="hover:text-cyan-700 transition-colors">
                            Beranda
                        </Link>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        {listing.category.parent ? (
                            <>
                                <Link
                                    href={route('listings.index', { kategori: listing.category.parent.slug })}
                                    className="hover:text-cyan-700 transition-colors"
                                >
                                    {listing.category.parent.name}
                                </Link>
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </>
                        ) : null}
                        <Link
                            href={route('listings.index', { kategori: listing.category.slug })}
                            className="hover:text-cyan-700 transition-colors"
                        >
                            {listing.category.name}
                        </Link>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        <span className="text-gray-600 font-medium truncate max-w-[200px]">
                            {listing.title}
                        </span>
                    </nav>

                    {/* Moderation Status Banner */}
                    {listing.moderation_status === 'rejected' && (
                        <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5">
                            <div className="flex items-start gap-3">
                                <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
                                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                    </svg>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-red-800 text-sm">Iklan Ditolak</p>
                                    {listing.moderation_note ? (
                                        <p className="text-sm text-red-700 mt-1">{listing.moderation_note}</p>
                                    ) : (
                                        <p className="text-sm text-red-700 mt-1">Iklan ini tidak memenuhi aturan CashBekas dan telah ditolak oleh moderator.</p>
                                    )}
                                    <p className="text-xs text-red-500 mt-2">Hanya kamu yang bisa melihat halaman ini. Iklan tidak tampil untuk pengguna lain.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {listing.moderation_status === 'pending' && (
                        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5">
                            <div className="flex items-start gap-3">
                                <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
                                    <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-amber-800 text-sm">Menunggu Moderasi</p>
                                    <p className="text-sm text-amber-700 mt-1">Iklan sedang diperiksa oleh moderator dan akan segera tayang jika disetujui.</p>
                                    <p className="text-xs text-amber-500 mt-2">Hanya kamu yang bisa melihat halaman ini. Iklan tidak tampil untuk pengguna lain.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="lg:grid lg:grid-cols-3 lg:gap-8">
                        {/* Left Column - Images & Description */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Listing Title — Above Image */}
                            <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                <div className="flex items-start justify-between gap-3">
                                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
                                        {listing.title}
                                    </h1>
                                    {listing.status === 'sold' && (
                                        <span className="shrink-0 px-4 py-1.5 bg-red-600 text-white text-sm font-bold rounded-lg shadow-lg">
                                            Terjual
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mt-3">
                                    <span className={`inline-flex text-xs font-medium px-2.5 py-1 rounded-md ${conditionColors[listing.condition] || 'bg-gray-100 text-gray-800'}`}>
                                        {conditionLabels[listing.condition] || listing.condition}
                                    </span>
                                    <span className="text-gray-300">|</span>
                                    <span className="text-sm text-gray-500">{listing.category.name}</span>
                                </div>
                            </div>

                            {/* Image Gallery */}
                            <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
                                {/* Main Image */}
                                <div
                                    className="relative aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 cursor-pointer group"
                                    onClick={() => setLightboxOpen(true)}
                                >
                                    {listing.status === 'sold' && (
                                        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30">
                                            <div className="bg-red-600 text-white text-4xl sm:text-5xl font-extrabold uppercase px-8 py-4 -rotate-12 shadow-2xl tracking-wider">
                                                Terjual
                                            </div>
                                        </div>
                                    )}
                                    {currentImage ? (
                                        <img
                                            src={storageUrl(currentImage.path)}
                                            alt={currentImage.alt_text || listing.title}
                                            className="w-full h-full object-contain"
                                            onError={(e) => {
                                                const target = e.currentTarget;
                                                target.style.display = 'none';
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <div className="text-center">
                                                <div className="w-20 h-20 mx-auto bg-white/80 rounded-2xl flex items-center justify-center mb-3">
                                                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                                <span className="text-sm text-gray-400 font-medium">Tidak ada gambar</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Hover hint */}
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm text-white text-xs px-3 py-2 rounded-xl flex items-center gap-2">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                                            </svg>
                                            Klik untuk memperbesar
                                        </div>
                                    </div>

                                    {/* Image Counter — clickable badge */}
                                    {listing.images.length > 1 && (
                                        <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full">
                                            {selectedImage + 1} / {listing.images.length}
                                        </div>
                                    )}
                                </div>

                                {/* Thumbnail Strip */}
                                {listing.images.length > 1 && (
                                    <div className="flex gap-2 p-4 overflow-x-auto scrollbar-hide border-t border-gray-100"
                                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                                        {listing.images.map((img, idx) => (
                                            <button
                                                key={img.id || idx}
                                                onClick={() => setSelectedImage(idx)}
                                                className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all ${
                                                    idx === selectedImage
                                                        ? 'border-cyan-600 ring-2 ring-cyan-200'
                                                        : 'border-gray-200 hover:border-gray-300 opacity-70 hover:opacity-100'
                                                }`}
                                            >
                                                <img
                                                    src={storageUrl(img.thumbnail_path || img.path)}
                                                    alt={img.alt_text || `${listing.title} - ${idx + 1}`}
                                                    loading="lazy"
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        const target = e.currentTarget;
                                                        target.style.display = 'none';
                                                        const parent = target.parentElement;
                                                        if (parent) {
                                                            parent.classList.add('bg-gray-100', 'flex', 'items-center', 'justify-center');
                                                            parent.innerHTML = '<span class="text-xs text-gray-400">' + (idx + 1) + '</span>';
                                                        }
                                                    }}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Listing Description */}
                            <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Deskripsi</h2>
                                <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
                                    {listing.description || 'Tidak ada deskripsi.'}
                                </div>
                            </div>

                            {/* Seller Info (Mobile) */}
                            <div className="lg:hidden bg-white rounded-2xl p-6 border border-gray-100">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Informasi Penjual</h2>
                                <div className="flex items-start gap-4">
                                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-100 to-teal-100 flex items-center justify-center text-2xl font-bold text-cyan-700 shrink-0">                                            {listing.user.avatar ? (
                                            <img src={storageUrl(listing.user.avatar)} alt={listing.user.name} loading="lazy" className="w-full h-full rounded-full object-cover" />
                                        ) : (
                                            listing.user.name.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <Link
                                            href={route('user.profile', listing.user.username || listing.user.id)}
                                            className="font-semibold text-gray-900 hover:text-cyan-800 transition-colors"
                                        >
                                            {listing.user.name}
                                        </Link>
                                        {listing.user.location && (
                                            <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                {listing.user.location}
                                            </p>
                                        )}
                                        <p className="text-xs text-gray-400 mt-1">
                                            Bergabung {listing.user.member_since} &middot; {listing.user.listings_count} iklan
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-4 flex gap-3">
                                    {auth.user ? (
                                        phoneNumbers.length > 0 ? (
                                            phoneNumbers.length === 1 ? (
                                                    <a href={waUrl(phoneNumbers[0])} target="_blank" rel="noopener noreferrer" className="flex-1 px-4 py-2.5 bg-green-500 text-white font-medium rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                        </svg>
                                                        WhatsApp
                                                    </a>
                                                ) : (
                                                    <>
                                                        <a href={waUrl(phoneNumbers[0])} target="_blank" rel="noopener noreferrer" className="flex-1 px-4 py-2.5 bg-green-500 text-white font-medium rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                            </svg>
                                                            WhatsApp 1
                                                        </a>
                                                        <a href={waUrl(phoneNumbers[1])} target="_blank" rel="noopener noreferrer" className="flex-1 px-4 py-2.5 bg-green-500 text-white font-medium rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                            </svg>
                                                            WhatsApp 2
                                                        </a>
                                                    </>
                                                )
                                            ) : (
                                                <span className="flex-1 px-4 py-2.5 bg-gray-300 text-white font-medium rounded-xl flex items-center justify-center gap-2 cursor-not-allowed">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                    </svg>
                                                    Tidak ada kontak
                                                </span>
                                            )
                                        ) : (
                                            <Link
                                                href={route('login')}
                                                className="flex-1 px-4 py-2.5 bg-cyan-700 text-white font-medium rounded-xl hover:bg-cyan-800 transition-colors flex items-center justify-center gap-2 text-center"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                                </svg>
                                                Hubungi Penjual
                                            </Link>
                                        )}
                                    {listing.whatsapp_link && (
                                        <a
                                            href={listing.whatsapp_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2.5 bg-green-500 text-white font-medium rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center"
                                        >
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                            </svg>
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Location Card with Map (Mobile) */}
                            <div className="lg:hidden bg-white rounded-2xl p-6 border border-gray-100">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Lokasi Penjual</h2>
                                
                                {listing.user.location && (
                                    <LocationMap 
                                        address={listing.user.address || listing.user.location}
                                    />
                                )}

                                <div className="flex items-start gap-3 mt-4">
                                    <div className="w-10 h-10 bg-cyan-50 rounded-xl flex items-center justify-center shrink-0">
                                        <svg className="w-5 h-5 text-cyan-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{listing.user.address}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Related Listings */}
                            {listing.relatedListings.length > 0 && (
                                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Iklan Terkait</h2>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                                        {listing.relatedListings.map((item) => (
                                            <Link
                                                key={item.id}
                                                href={route('listings.show', item.slug)}
                                                className="group"
                                            >
                                                <div className="aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl overflow-hidden mb-2">
                                                    {item.primary_image ? (
                                                        <img
                                                            src={storageUrl(item.primary_image.thumbnail_path || item.primary_image.path)}
                                                            alt={item.title}
                                                            loading="lazy"
                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = 'none';
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center">
                                                            <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                            </svg>
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-cyan-800 transition-colors">
                                                    {item.title}
                                                </p>
                                                <p className="text-sm font-bold text-cyan-800 mt-0.5">
                                                    {formatPrice(item.price)}
                                                </p>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Mobile: Share, Favorite, ID Iklan & Laporkan */}
                            <div className="lg:hidden space-y-4">
                                {/* Share & Favorite */}
                                <div className="bg-white rounded-2xl p-4 border border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={handleToggleFavorite}
                                            disabled={!auth.user}
                                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${
                                                isFavorited
                                                    ? 'bg-red-50 text-red-600'
                                                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                            } ${!auth.user ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <svg className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} fill={isFavorited ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                            </svg>
                                            {isFavorited ? 'Tersimpan' : 'Simpan'}
                                        </button>
                                        <button
                                            onClick={handleShare}
                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all text-sm font-medium"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                            </svg>
                                            Bagikan
                                        </button>
                                    </div>
                                </div>

                                {/* ID Iklan & Laporkan */}
                                <div className="bg-white rounded-2xl p-4 border border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs text-gray-400 font-medium">ID Iklan</p>
                                            <p className="text-sm font-semibold text-gray-800 font-mono">{listing.listing_code}</p>
                                        </div>
                                        <button
                                            onClick={() => setShowReportModal(true)}
                                            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-all"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                                            </svg>
                                            Laporkan Iklan
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Sticky Sidebar */}
                        <div className="hidden lg:block space-y-6">
                            <div className="sticky top-24 space-y-6">
                                {/* Price Card */}
                                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                    <p className="text-3xl font-bold text-cyan-800">
                                        {formatPrice(listing.price)}
                                    </p>
                                    {listing.status === 'sold' && (
                                        <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-red-50 text-red-700 text-sm font-bold rounded-lg">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Terjual
                                        </span>
                                    )}
                                    {listing.is_negotiable && (
                                        <span className="inline-flex items-center gap-1 mt-1.5 text-xs text-cyan-700 font-medium bg-cyan-50 px-2.5 py-1 rounded-lg">
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 15l3-3m0 0l3-3m-3 3l-3 3m3-3l3-3" />
                                            </svg>
                                            Bisa Nego
                                        </span>
                                    )}

                                    <div className="mt-4 space-y-3">
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <span className={`inline-flex text-xs font-medium px-2 py-0.5 rounded-md ${conditionColors[listing.condition] || 'bg-gray-100 text-gray-800'}`}>
                                                {conditionLabels[listing.condition] || listing.condition}
                                            </span>
                                            <span className="text-gray-300">|</span>
                                            <span className="flex items-center gap-1">
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                                {listing.views_count} dilihat
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            Diposting {listing.created_at}
                                        </div>
                                    </div>

                                    <div className="mt-6 flex gap-3">
                                        {auth.user ? (
                                            phoneNumbers.length > 0 ? (
                                                phoneNumbers.length === 1 ? (
                                                    <a href={waUrl(phoneNumbers[0])} target="_blank" rel="noopener noreferrer" className="flex-1 px-4 py-3 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                        </svg>
                                                        WhatsApp
                                                    </a>
                                                ) : (
                                                    <>
                                                        <a href={waUrl(phoneNumbers[0])} target="_blank" rel="noopener noreferrer" className="flex-1 px-4 py-3 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                            </svg>
                                                            WhatsApp 1
                                                        </a>
                                                        <a href={waUrl(phoneNumbers[1])} target="_blank" rel="noopener noreferrer" className="flex-1 px-4 py-3 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                            </svg>
                                                            WhatsApp 2
                                                        </a>
                                                    </>
                                                )
                                            ) : (
                                                <span className="flex-1 px-4 py-3 bg-gray-300 text-white font-semibold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                    </svg>
                                                    Tidak ada kontak
                                                </span>
                                            )
                                        ) : (
                                            <Link
                                                href={route('login')}
                                                className="flex-1 px-4 py-3 bg-cyan-700 text-white font-semibold rounded-xl hover:bg-cyan-800 transition-colors flex items-center justify-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                                </svg>
                                                Hubungi Penjual
                                            </Link>
                                        )}
                                    </div>
                                </div>

                                {/* Seller Card */}
                                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-900 mb-4">Informasi Penjual</h3>
                                    <div className="flex items-start gap-4">
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-100 to-teal-100 flex items-center justify-center text-2xl font-bold text-cyan-700 shrink-0">
                                            {listing.user.avatar ? (
                                                <img src={storageUrl(listing.user.avatar)} alt={listing.user.name} loading="lazy" className="w-full h-full rounded-full object-cover" />
                                            ) : (
                                                listing.user.name.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <Link
                                                href={route('user.profile', listing.user.username || listing.user.id)}
                                                className="font-semibold text-gray-900 hover:text-cyan-800 transition-colors truncate block"
                                            >
                                                {listing.user.name}
                                            </Link>
                                            {listing.user.location && (
                                                <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    {listing.user.location}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                                                <span>Bergabung {listing.user.member_since}</span>
                                                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                                <span>{listing.user.listings_count} iklan</span>
                                            </div>
                                        </div>
                                    </div>
                                    <Link
                                        href={route('user.profile', listing.user.username || listing.user.id)}
                                        className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-cyan-200 text-cyan-800 font-medium rounded-xl hover:bg-cyan-50 transition-colors text-sm"
                                    >
                                        Lihat Semua Iklan Penjual
                                    </Link>
                                </div>

                                {/* Google Ad — In Sidebar Above Map */}
                                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                                    <GoogleAdBanner position="detail" />
                                </div>

                                {/* Location Card with Map — Below Seller */}
                                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-900 mb-4">Lokasi Penjual</h3>
                                    
                                    {/* Map */}
                                    {listing.user.location && (
                                        <LocationMap 
                                            address={listing.user.address || listing.user.location}
                                        />
                                    )}

                                    {/* Address info */}
                                    <div className="flex items-start gap-3 mt-4">
                                        <div className="w-10 h-10 bg-cyan-50 rounded-xl flex items-center justify-center shrink-0">
                                            <svg className="w-5 h-5 text-cyan-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">{listing.user.address}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Share & Favorite */}
                                <div className="bg-white rounded-2xl p-4 border border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={handleToggleFavorite}
                                            disabled={!auth.user}
                                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${
                                                isFavorited
                                                    ? 'bg-red-50 text-red-600'
                                                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                            } ${!auth.user ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <svg className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} fill={isFavorited ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                            </svg>
                                            {isFavorited ? 'Tersimpan' : 'Simpan'}
                                        </button>
                                        <button
                                            onClick={handleShare}
                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all text-sm font-medium"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                            </svg>
                                            Bagikan
                                        </button>
                                    </div>
                                </div>

                                {/* ID Iklan & Laporkan */}
                                <div className="bg-white rounded-2xl p-4 border border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs text-gray-400 font-medium">ID Iklan</p>
                                            <p className="text-sm font-semibold text-gray-800 font-mono">{listing.listing_code}</p>
                                        </div>
                                        <button
                                            onClick={() => setShowReportModal(true)}
                                            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-all"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                                            </svg>
                                            Laporkan Iklan
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Bottom Action Bar */}
                    <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 p-4 lg:hidden z-40">
                        <div className="flex items-center justify-between gap-4 max-w-lg mx-auto">
                            <div>
                                <p className="text-lg font-bold text-cyan-800">{formatPrice(listing.price)}</p>
                                {listing.is_negotiable && (
                                    <span className="text-xs text-cyan-700 font-medium">Bisa Nego</span>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={handleShare}
                                    className="w-12 h-12 rounded-xl flex items-center justify-center border border-gray-200 text-gray-400 hover:text-cyan-700 hover:border-cyan-200 transition-all"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={handleToggleFavorite}
                                    disabled={!auth.user}
                                    className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${
                                        isFavorited
                                            ? 'bg-red-50 border-red-200 text-red-500'
                                            : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'
                                    } ${!auth.user ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <svg className={`w-5 h-5 ${isFavorited ? 'fill-red-500' : ''}`} fill={isFavorited ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                </button>
                                {auth.user ? (
                                    phoneNumbers.length > 0 ? (
                                        <a href={waUrl(phoneNumbers[0])} target="_blank" rel="noopener noreferrer" className="flex-1 px-6 py-3 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2 whitespace-nowrap">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                            </svg>
                                            WhatsApp
                                        </a>
                                    ) : (
                                        <span className="flex-1 px-6 py-3 bg-gray-300 text-white font-semibold rounded-xl flex items-center justify-center gap-2 whitespace-nowrap cursor-not-allowed">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                            No. Kontak
                                        </span>
                                    )
                                ) : (
                                    <Link
                                        href={route('login')}
                                        className="flex-1 px-6 py-3 bg-cyan-700 text-white font-semibold rounded-xl hover:bg-cyan-800 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                        Hubungi Penjual
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Spacer for mobile bottom bar */}
                    <div className="h-20 lg:hidden"></div>
                </div>
            )}
            </div>

            {/* Report Modal */}
            {showReportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => { setShowReportModal(false); setReportReason(''); setReportDescription(''); }}>
                    <div className="absolute inset-0 bg-black/60" />
                    <div
                        className="relative bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close button */}
                        <button
                            onClick={() => { setShowReportModal(false); setReportReason(''); setReportDescription(''); }}
                            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Header */}
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Laporkan Iklan</h3>
                                <p className="text-sm text-gray-500 mt-0.5">Mengapa Anda melaporkan iklan ini?</p>
                            </div>
                        </div>

                        <form onSubmit={handleReport} className="space-y-4">
                            {/* Reason selection */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">Alasan Pelaporan</label>
                                <div className="space-y-2">
                                    {reportReasons.map((reason) => (
                                        <label
                                            key={reason}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                                                reportReason === reason
                                                    ? 'border-red-300 bg-red-50 ring-1 ring-red-200'
                                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="reason"
                                                value={reason}
                                                checked={reportReason === reason}
                                                onChange={(e) => setReportReason(e.target.value)}
                                                className="w-4 h-4 text-red-600 border-gray-300 focus:ring-red-500"
                                            />
                                            <span className="text-sm text-gray-700">{reason}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">
                                    Deskripsi Tambahan <span className="text-gray-400 font-normal">(opsional)</span>
                                </label>
                                <textarea
                                    value={reportDescription}
                                    onChange={(e) => setReportDescription(e.target.value)}
                                    placeholder="Jelaskan detail pelaporan Anda..."
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-300 resize-none placeholder:text-gray-400"
                                    rows={3}
                                    maxLength={2000}
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => { setShowReportModal(false); setReportReason(''); setReportDescription(''); }}
                                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50 transition-all"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={!reportReason.trim() || reporting}
                                    className="flex-1 px-4 py-2.5 bg-red-600 text-white text-sm font-medium rounded-xl hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {reporting ? (
                                        <>
                                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                            Mengirim...
                                        </>
                                    ) : (
                                        'Kirim Laporan'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <Footer />
        </>
    );
}
