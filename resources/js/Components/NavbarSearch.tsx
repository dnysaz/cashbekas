import { Link } from '@inertiajs/react';
import { storageUrl } from '@/utils';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface SearchResult {
    id: number;
    title: string;
    slug: string;
    price: number;
    location: string;
    condition: string;
    created_at: string;
    category: {
        name: string;
    };
    primary_image: {
        path: string;
        thumbnail_path?: string;
        alt_text: string | null;
    } | null;
}

export default function NavbarSearch() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const debounceRef = useRef<ReturnType<typeof setTimeout>>();
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const mobileInputRef = useRef<HTMLInputElement>(null);

    // Click outside to close (desktop)
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Debounced search
    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        const trimmed = query.trim();

        if (trimmed.length < 2) {
            setResults([]);
            if (!mobileOpen) setIsOpen(false);
            return;
        }

        debounceRef.current = setTimeout(async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`/api/listings/search?q=${encodeURIComponent(trimmed)}`);
                if (res.ok) {
                    const data = await res.json();
                    setResults(data);
                    setIsOpen(data.length > 0);
                }
            } catch {
                // silent fail
            } finally {
                setIsLoading(false);
            }
        }, 300);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, [query, mobileOpen]);

    // Close mobile search on Escape
    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape' && mobileOpen) {
                closeMobile();
            }
        }
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [mobileOpen]);

    // Lock body scroll when mobile search is open
    useEffect(() => {
        if (mobileOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(price);
    };

    const handleSelect = () => {
        setIsOpen(false);
        setQuery('');
    };

    const openMobile = () => {
        setMobileOpen(true);
        setTimeout(() => mobileInputRef.current?.focus(), 100);
    };

    const closeMobile = () => {
        setMobileOpen(false);
        setQuery('');
        setResults([]);
        setIsOpen(false);
    };

    // Desktop dropdown
    const DesktopDropdown = () => {
        if (!isOpen && query.trim().length < 2) return null;

        const showNoResults = query.trim().length >= 2 && !isLoading && results.length === 0;

        return (
            <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden z-50">
                {results.length > 0 && (
                    <div className="p-2">
                        {results.map((item) => (
                            <Link
                                key={item.id}
                                href={route('listings.show', item.slug)}
                                onClick={handleSelect}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors group"
                            >
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden shrink-0">
                                    {item.primary_image ? (
                                        <img
                                                        src={storageUrl(item.primary_image.thumbnail_path || item.primary_image.path)}
                                                        alt={item.primary_image.alt_text || item.title}
                                                        loading="lazy"
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate group-hover:text-cyan-800 transition-colors">
                                        {item.title}
                                    </p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-sm font-semibold text-cyan-800">
                                            {formatPrice(item.price)}
                                        </span>
                                        <span className="text-xs text-gray-400">•</span>
                                        <span className="text-xs text-gray-500 truncate">
                                            {item.location}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {showNoResults && (
                    <div className="p-6 text-center">
                        <p className="text-sm text-gray-500">Tidak ada hasil untuk "{query}"</p>
                    </div>
                )}

                {/* Lihat Hasil Pencarian link */}
                <Link
                    href={route('search', { q: query.trim() })}
                    onClick={handleSelect}
                    className="block px-4 py-3 text-center text-sm font-medium text-cyan-800 bg-gray-50 hover:bg-gray-100 transition-colors border-t border-gray-100"
                >
                    Lihat Hasil Pencarian
                </Link>
            </div>
        );
    };

    // Mobile overlay rendered via portal to avoid parent CSS constraints
    const MobileOverlay = mobileOpen ? createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100dvh', zIndex: 9999, display: 'flex', flexDirection: 'column', backgroundColor: 'white' }}>
            {/* Top bar: back + search input */}
            <div className="flex items-center gap-2 px-3 h-14 shrink-0 border-b border-gray-100">
                <button
                    onClick={closeMobile}
                    className="p-1 text-gray-500 hover:text-gray-700 transition-colors shrink-0"
                    aria-label="Tutup"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>

                <div className="flex-1 relative">
                    <input
                        ref={mobileInputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari barang bekas..."
                        className="w-full pl-9 pr-9 py-2.5 bg-gray-100 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-0 focus:bg-gray-100 transition-colors"
                    />
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    {isLoading ? (
                        <div className="absolute right-2 top-1/2 -translate-y-1/2">
                            <div className="w-4 h-4 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : query.length > 0 && (
                        <button
                            onClick={() => { setQuery(''); setResults([]); mobileInputRef.current?.focus(); }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {/* Results — clean list */}
            <div className="flex-1 overflow-y-auto min-h-0">
                {results.length > 0 && (
                    <div className="divide-y divide-gray-50">
                        {results.slice(0, 10).map((item) => (
                            <Link
                                key={item.id}
                                href={route('listings.show', item.slug)}
                                onClick={closeMobile}
                                className="flex items-center gap-3 px-4 py-3 active:bg-gray-50 transition-colors"
                            >
                                <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                                    {item.primary_image ? (
                                        <img
                                            src={storageUrl(item.primary_image.thumbnail_path || item.primary_image.path)}
                                            alt={item.primary_image.alt_text || item.title}
                                            loading="lazy"
                                            className="w-full h-full object-cover"
                                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">
                                        {item.title}
                                    </p>
                                    <p className="text-sm text-gray-500 mt-0.5">
                                        {formatPrice(item.price)}
                                    </p>
                                </div>
                            </Link>
                        ))}

                        {/* Lihat Hasil Pencarian */}
                        <Link
                            href={route('search', { q: query.trim() })}
                            onClick={closeMobile}
                            className="flex items-center justify-center gap-1.5 px-4 py-3.5 text-sm font-medium text-cyan-800 active:bg-gray-50 transition-colors"
                        >
                            Lihat Semua Hasil "{query.trim()}"
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>
                )}

                {query.trim().length >= 2 && !isLoading && results.length === 0 && (
                    <div className="px-4 pt-8 text-center">
                        <p className="text-sm text-gray-400">Tidak ada hasil untuk "{query.trim()}"</p>
                    </div>
                )}
            </div>
        </div>,
        document.body
    ) : null;

    return (
        <>
            {/* Desktop */}
            <div ref={wrapperRef} className="hidden md:block relative w-full">
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => { if (results.length > 0) setIsOpen(true); }}
                    placeholder="Cari barang bekas..."
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cyan-700 focus:border-transparent transition-all"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {isLoading && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="w-4 h-4 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                )}

                <DesktopDropdown />
            </div>

            {/* Mobile — search icon */}
            <div className="md:hidden">
                <button
                    onClick={openMobile}
                    className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                    aria-label="Cari barang"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </button>
            </div>

            {/* Mobile overlay portal */}
            {MobileOverlay}
        </>
    );
}
