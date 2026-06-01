import { useEffect, useCallback } from 'react';
import { storageUrl } from '@/utils';

interface LightboxImage {
    id?: number;
    path: string;
    thumbnail_path?: string;
    alt_text?: string;
}

interface Props {
    images: LightboxImage[];
    currentIndex: number;
    onClose: () => void;
    onNavigate: (index: number) => void;
}

export default function ImageLightbox({ images, currentIndex, onClose, onNavigate }: Props) {
    const total = images.length;
    const hasMultiple = total > 1;

    const prev = useCallback(() => {
        onNavigate(currentIndex > 0 ? currentIndex - 1 : total - 1);
    }, [currentIndex, total, onNavigate]);

    const next = useCallback(() => {
        onNavigate(currentIndex < total - 1 ? currentIndex + 1 : 0);
    }, [currentIndex, total, onNavigate]);

    // Keyboard navigation
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'Escape':
                    onClose();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    prev();
                    break;
                case 'ArrowRight':
                case ' ':
                    e.preventDefault();
                    next();
                    break;
            }
        };
        document.addEventListener('keydown', handler);
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', handler);
            document.body.style.overflow = '';
        };
    }, [onClose, prev, next]);

    const current = images[currentIndex];

    return (
        <div
            className="fixed inset-0 z-[200] bg-black select-none"
            role="dialog"
            aria-label="Galeri Gambar"
            aria-modal="true"
        >
            {/* Full-screen image */}
            <div
                className="absolute inset-0 flex items-center justify-center"
                onClick={onClose}
            >
                {current ? (
                    <img
                        src={storageUrl(current.path)}
                        alt={current.alt_text || `Gambar ${currentIndex + 1}`}
                        className="max-w-[90vw] max-h-[90vh] w-auto h-auto object-contain select-none"
                        draggable={false}
                        onClick={(e) => e.stopPropagation()}
                    />
                ) : (
                    <p className="text-white/60 text-sm">Gambar tidak tersedia</p>
                )}
            </div>

            {/* Top bar — close + counter — absolute overlay */}
            <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 sm:px-6 py-4 bg-gradient-to-b from-black/40 to-transparent z-10">
                <button
                    onClick={onClose}
                    className="w-10 h-10 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center transition-colors backdrop-blur-sm"
                    aria-label="Tutup"
                >
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {hasMultiple && (
                    <div className="flex items-center gap-3">
                        <button
                            onClick={(e) => { e.stopPropagation(); prev(); }}
                            className="w-10 h-10 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center transition-colors backdrop-blur-sm"
                            aria-label="Sebelumnya"
                        >
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>

                        <span className="text-white/90 text-sm font-medium tabular-nums bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm">
                            {currentIndex + 1} / {total}
                        </span>

                        <button
                            onClick={(e) => { e.stopPropagation(); next(); }}
                            className="w-10 h-10 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center transition-colors backdrop-blur-sm"
                            aria-label="Selanjutnya"
                        >
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                )}

                <div className="w-10" />
            </div>

            {/* Side arrows — absolute overlay */}
            {current && hasMultiple && (
                <>
                    <button
                        onClick={(e) => { e.stopPropagation(); prev(); }}
                        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center transition-all z-10 hover:scale-110 backdrop-blur-sm"
                        aria-label="Sebelumnya"
                    >
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); next(); }}
                        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 bg-white/10 hover:bg-white/25 rounded-full flex items-center justify-center transition-all z-10 hover:scale-110 backdrop-blur-sm"
                        aria-label="Selanjutnya"
                    >
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </>
            )}

            {/* Bottom thumbnails strip — absolute overlay */}
            {current && hasMultiple && images.length > 1 && (
                <div
                    className="absolute bottom-0 left-0 right-0 px-4 py-4 bg-gradient-to-t from-black/40 to-transparent overflow-x-auto z-10 scrollbar-hide"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    <div className="flex items-center justify-center gap-2">
                        {images.map((img, idx) => (
                            <button
                                key={img.id || idx}
                                onClick={(e) => { e.stopPropagation(); onNavigate(idx); }}
                                className={`shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden border-2 transition-all ${
                                    idx === currentIndex
                                        ? 'border-white ring-2 ring-white/30 scale-110'
                                        : 'border-white/20 opacity-50 hover:opacity-90 hover:border-white/40'
                                }`}
                            >
                                <img
                                    src={storageUrl(img.thumbnail_path || img.path)}
                                    alt={img.alt_text || `${idx + 1}`}
                                    className="w-full h-full object-cover"
                                    draggable={false}
                                />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
