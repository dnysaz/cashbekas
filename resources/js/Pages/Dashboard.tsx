import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Category as CategoryType, Listing, PageProps } from '@/types';
import { storageUrl } from '@/utils';
import { Transition } from '@headlessui/react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useCallback, useEffect, useRef, useState } from 'react';

interface Notification {
    id: string;
    type: string;
    title: string;
    message: string;
    listing_slug: string | null;
    actor_name: string | null;
    read_at: string | null;
    created_at: string;
}

interface DashboardProps {
    favorites: Listing[];
    myListings: Listing[];
    categories: CategoryType[];
    isGoogleUser: boolean;
    notifications: Notification[];
    unreadCount: number;
    listingsCount: number;
    activeListingsCount: number;
    maxListingsPerUser: number;
    creditBalance: number;
    totalCreditsGranted: number;
    midtransConfigured: boolean;
    creditPrice: number;
    [key: string]: unknown;
}

type TabType = 'create' | 'mine' | 'saved' | 'profile' | 'credits';

interface ListingWithEdit extends Listing {
    description?: string;
    category_id?: number;
    moderation_status?: string;
    moderation_note?: string | null;
    images?: { id: number; path: string; alt_text?: string }[];
}

export default function Dashboard({ favorites, myListings, categories, isGoogleUser, notifications, unreadCount, listingsCount, activeListingsCount, maxListingsPerUser, creditBalance, totalCreditsGranted, midtransConfigured, creditPrice }: PageProps<DashboardProps>) {
    const user = usePage().props.auth.user;
    const tabs: TabType[] = ['create', 'mine', 'saved', 'credits', 'profile'];
    const initialTab = (() => {
        const params = new URLSearchParams(window.location.search);
        const t = params.get('tab') as TabType | null;
        return t && tabs.includes(t) ? t : 'create';
    })();
    const [activeTab, setActiveTab] = useState<TabType>(initialTab);
    const [showNotifDropdown, setShowNotifDropdown] = useState(false);
    const [showBuyCredits, setShowBuyCredits] = useState(false);
    const [creditBalanceState, setCreditBalanceState] = useState(creditBalance);
    const [totalGrantedState, setTotalGrantedState] = useState(totalCreditsGranted);
    const notifRef = useRef<HTMLDivElement>(null);

    // Sync creditBalanceState when Inertia refreshes page props
    useEffect(() => {
        setCreditBalanceState(creditBalance);
    }, [creditBalance]);

    useEffect(() => {
        setTotalGrantedState(totalCreditsGranted);
    }, [totalCreditsGranted]);

    // Persist active tab in URL without page reload
    useEffect(() => {
        const url = new URL(window.location.href);
        if (url.searchParams.get('tab') !== activeTab) {
            url.searchParams.set('tab', activeTab);
            window.history.replaceState(null, '', url.toString());
        }
    }, [activeTab]);

    // Close notification dropdown on outside click
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setShowNotifDropdown(false);
            }
        }
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="py-6 sm:py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header + Credit Card + Notification Bell */}
                    <div className="flex items-start sm:items-center justify-between mb-6 gap-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard</h1>
                            <p className="text-sm text-gray-500 mt-0.5">Selamat datang, {user.name}</p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                            {/* Credit Usage Badge — klik buka tab Kredit */}
                            <button
                                onClick={() => { setActiveTab('credits'); }}
                                className="flex items-center gap-2 px-3.5 py-2 bg-white rounded-xl border border-gray-200 hover:border-cyan-300 hover:bg-cyan-50/40 transition-all group shrink-0"
                                title="Kelola kredit iklan"
                            >
                                <div className="flex items-center gap-1">
                                    <svg className="w-4 h-4 text-gray-400 group-hover:text-cyan-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-sm text-gray-500 group-hover:text-gray-700 transition-colors">
                                        <span className="font-semibold text-gray-900 group-hover:text-cyan-800">{totalGrantedState - creditBalanceState}/{totalGrantedState}</span>
                                    </span>
                                </div>
                                <span className="text-[10px] font-medium text-cyan-700 bg-cyan-50 px-1.5 py-0.5 rounded-md group-hover:bg-cyan-100 transition-colors">
                                    {creditBalanceState} sisa
                                </span>
                            </button>

                            {/* Notification Bell */}
                            <div className="relative" ref={notifRef}>
                            <button
                                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                                className="relative w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-all flex items-center justify-center"
                            >
                                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {showNotifDropdown && (
                                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-gray-200 z-50 max-h-[400px] flex flex-col">
                                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                                        <h3 className="text-sm font-semibold text-gray-900">Notifikasi</h3>
                                        {unreadCount > 0 && (
                                            <button
                                                onClick={() => {
                                                    router.post(route('notifications.read-all'), {}, { preserveScroll: true });
                                                    setShowNotifDropdown(false);
                                                }}
                                                className="text-xs text-cyan-700 hover:text-cyan-800 font-medium transition-colors"
                                            >
                                                Tandai semua dibaca
                                            </button>
                                        )}
                                    </div>
                                    <div className="overflow-y-auto flex-1">
                                        {notifications.length === 0 ? (
                                            <div className="py-8 text-center">
                                                <svg className="w-8 h-8 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                                </svg>
                                                <p className="text-xs text-gray-500">Belum ada notifikasi</p>
                                            </div>
                                        ) : (
                                            notifications.map((notif) => (
                                                <div
                                                    key={notif.id}
                                                    className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${
                                                        !notif.read_at ? 'bg-cyan-50/30' : ''
                                                    }`}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                                            notif.type === 'favorite' ? 'bg-red-100' : 'bg-cyan-100'
                                                        }`}>
                                                            <svg className={`w-4 h-4 ${notif.type === 'favorite' ? 'text-red-500' : 'text-cyan-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                {notif.type === 'favorite' ? (
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                                                ) : (
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                )}
                                                            </svg>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-gray-900">{notif.title}</p>
                                                            <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{notif.message}</p>
                                                            <div className="flex items-center gap-2 mt-1.5">
                                                                <span className="text-[10px] text-gray-400">{notif.created_at}</span>
                                                                {notif.listing_slug && (
                                                                    <Link href={route('listings.show', notif.listing_slug)} className="text-[10px] text-cyan-700 hover:text-cyan-800 font-medium" onClick={() => setShowNotifDropdown(false)}>
                                                                        Lihat Iklan
                                                                    </Link>
                                                                )}
                                                                {!notif.read_at && (
                                                                    <button
                                                                        onClick={() => {
                                                                            router.post(route('notifications.read', notif.id), {}, { preserveScroll: true });
                                                                        }}
                                                                        className="text-[10px] text-gray-400 hover:text-gray-600 ml-auto"
                                                                    >
                                                                        Tandai dibaca
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                            </div>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex gap-1 bg-white rounded-2xl border border-gray-100 p-1.5 mb-6 overflow-x-auto scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
                        {([
                            { key: 'create' as TabType, icon: 'M12 4v16m8-8H4', label: 'Buat Iklan' },
                            { key: 'mine' as TabType, icon: 'M4 6h16M4 10h16M4 14h16M4 18h16', label: 'Iklan Saya' },
                            { key: 'saved' as TabType, icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z', label: 'Disimpan' },
                            { key: 'credits' as TabType, icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-13.69c-.48-.48-1.26-.48-1.74 0l-3.37 3.37c-.48.48-.48 1.26 0 1.74l3.37 3.37c.48.48 1.26.48 1.74 0s.48-1.26 0-1.74L10.41 12l1.89-1.89c.48-.48.48-1.26 0-1.74zM8 13c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm8 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z', label: 'Kredit' },
                            { key: 'profile' as TabType, icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z', label: 'Pengaturan' },
                        ] as const).map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                                    activeTab === tab.key
                                        ? 'bg-cyan-700 text-white'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                            >
                                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                                </svg>
                                {tab.label}
                                {tab.key === 'mine' && myListings.length > 0 && (
                                    <span className="px-1.5 py-0.5 text-xs rounded-full bg-white/20">{myListings.length}</span>
                                )}
                                {tab.key === 'saved' && favorites.length > 0 && (
                                    <span className="px-1.5 py-0.5 text-xs rounded-full bg-white/20">{favorites.length}</span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'create' && <CreateListingTab categories={categories} creditBalance={creditBalanceState} onBuyCredits={() => setActiveTab('credits')} />}
                    {activeTab === 'mine' && <MyListingsTab listings={myListings as ListingWithEdit[]} categories={categories} />}
                    {activeTab === 'saved' && <SavedListingsTab favorites={favorites} />}
                    {activeTab === 'credits' && <CreditsTab creditBalance={creditBalanceState} creditPrice={creditPrice} onBuyCredits={() => setShowBuyCredits(true)} onBalanceUpdate={(balance: number) => setCreditBalanceState(balance)} />}
                    {activeTab === 'profile' && <ProfileTab isGoogleUser={isGoogleUser} />}
                </div>
            </div>

            {/* Buy Credits Modal */}
            {showBuyCredits && (
                <BuyCreditsModal
                    creditBalance={creditBalanceState}
                    creditPrice={creditPrice}
                    onClose={() => setShowBuyCredits(false)}
                    onBalanceUpdate={(balance: number, credits?: number) => {
                        setCreditBalanceState(balance);
                        if (credits) setTotalGrantedState(g => g + credits);
                    }}
                />
            )}
        </AuthenticatedLayout>
    );
}

/* ==============================================
   TAB 1: BUAT IKLAN (Multi-step Form)
   ============================================== */
function CreateListingTab({ categories, creditBalance, onSuccess, onBuyCredits }: { categories: CategoryType[]; creditBalance: number; onSuccess?: (msg: string) => void; onBuyCredits?: () => void }) {
    const user = usePage().props.auth.user;
    const [step, setStep] = useState(1);
    const totalSteps = 4;
    const [selectedCategory, setSelectedCategory] = useState<{ parentId: number; childId: number | null }>({ parentId: 0, childId: null });
    const [title, setTitle] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [condition, setCondition] = useState('good');
    const [isNegotiable, setIsNegotiable] = useState(true);
    const [images, setImages] = useState<{ file: File; preview: string; compressed: string | null }[]>([]);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isDragging, setIsDragging] = useState(false);
    const dragCounter = useRef(0);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const descRef = useRef<HTMLTextAreaElement>(null);

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const addImagesFromFiles = useCallback((files: File[]) => {
        const remaining = 3 - images.length;
        const toAdd = files.slice(0, remaining);
        toAdd.forEach((file) => {
            const preview = URL.createObjectURL(file);
            setImages((prev) => [...prev, { file, preview, compressed: null }]);
        });
    }, [images.length]);

    const moveImage = (fromIndex: number, toIndex: number) => {
        if (toIndex < 0 || toIndex >= images.length) return;
        setImages((prev) => {
            const updated = [...prev];
            const [moved] = updated.splice(fromIndex, 1);
            updated.splice(toIndex, 0, moved);
            return updated;
        });
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current++;
        if (dragCounter.current === 1) setIsDragging(true);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current--;
        if (dragCounter.current <= 0) {
            dragCounter.current = 0;
            setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        dragCounter.current = 0;
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files).filter((f) =>
            ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(f.type)
        );
        addImagesFromFiles(files);
    };

    const handleDropzoneKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
        }
    };

    const compressImage = (file: File, maxSizeKB = 128): Promise<string> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let { width, height } = img;
                const maxW = 1200;
                if (width > maxW) {
                    height = (height * maxW) / width;
                    width = maxW;
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d')!;
                ctx.drawImage(img, 0, 0, width, height);
                let quality = 0.8;
                const tryCompress = () => {
                    canvas.toBlob((blob) => {
                        if (!blob) { reject(new Error('Compression failed')); return; }
                        if (blob.size > maxSizeKB * 1024 && quality > 0.1) {
                            quality -= 0.1;
                            tryCompress();
                        } else {
                            const reader = new FileReader();
                            reader.onloadend = () => resolve(reader.result as string);
                            reader.onerror = reject;
                            reader.readAsDataURL(blob);
                        }
                    }, 'image/webp', quality);
                };
                tryCompress();
            };
            img.onerror = reject;
            img.src = URL.createObjectURL(file);
        });
    };

    const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        addImagesFromFiles(files);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const removeImage = (index: number) => {
        setImages((prev) => {
            const img = prev[index];
            if (img) URL.revokeObjectURL(img.preview);
            return prev.filter((_, i) => i !== index);
        });
    };

    const validateStep = (s: number): boolean => {
        const errs: Record<string, string> = {};
        if (s === 1 && !selectedCategory.childId && !selectedCategory.parentId) {
            errs.category = 'Pilih kategori terlebih dahulu';
        }
        if (s === 2) {
            if (!title.trim()) errs.title = 'Judul iklan wajib diisi';
            if (!price || isNaN(Number(price)) || Number(price) < 1000) errs.price = 'Harga minimal Rp 1.000';
            if (!description.trim()) errs.description = 'Deskripsi wajib diisi';
        }
        if (s === 4 && !acceptedTerms) errs.terms = 'Harap setujui Syarat & Ketentuan';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const nextStep = () => {
        if (validateStep(step)) setStep((s) => Math.min(s + 1, totalSteps));
    };
    const prevStep = () => setStep((s) => Math.max(s - 1, 1));

    const handleSubmit = async (status: 'active' | 'draft') => {
        if (!validateStep(step)) return;
        setIsSubmitting(true);
        try {
            const compressedImages: string[] = [];
            for (const img of images) {
                const compressed = await compressImage(img.file);
                compressedImages.push(compressed);
            }
            router.post(route('listings.store'), {
                category_id: selectedCategory.childId || selectedCategory.parentId,
                title: title.trim(),
                description,
                price: Number(price),
                condition,
                is_negotiable: isNegotiable,
                status,
                images: compressedImages,
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    setStep(1);
                    setSelectedCategory({ parentId: 0, childId: null });
                    setTitle('');
                    setPrice('');
                    setDescription('');
                    setCondition('good');
                    setIsNegotiable(true);
                    setImages([]);
                    setAcceptedTerms(false);
                    setErrors({});
                    onSuccess?.(status === 'active' ? 'Iklan berhasil dipublikasikan!' : 'Iklan disimpan sebagai draft.');
                },
                onError: (err) => setErrors(err),
                onFinish: () => setIsSubmitting(false),
            });
        } catch {
            setErrors({ submit: 'Gagal memproses gambar. Coba lagi.' });
            setIsSubmitting(false);
        }
    };

    const formatPriceInput = (val: string) => {
        const num = val.replace(/[^0-9]/g, '');
        setPrice(num);
    };

    const formatPriceDisplay = (val: string) => {
        if (!val) return '';
        return new Intl.NumberFormat('id-ID').format(Number(val));
    };

    const selectedParent = categories.find((c) => c.id === selectedCategory.parentId);

    const wrapSelection = (before: string, after: string) => {
        const textarea = descRef.current;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = description;
        const newText = text.slice(0, start) + before + text.slice(start, end) + after + text.slice(end);
        setDescription(newText);
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + before.length, end + before.length);
        }, 0);
    };

    const insertBulletList = () => {
        const textarea = descRef.current;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const text = description;
        const beforeNewline = text.lastIndexOf('\n', start - 1);
        const atStart = start === 0 || beforeNewline === start - 1;
        const prefix = atStart ? '' : '\n';
        setDescription(text.slice(0, start) + `${prefix}- ` + text.slice(start));
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + prefix.length + 2, start + prefix.length + 2);
        }, 0);
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
            {creditBalance < 1 && (
                <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-amber-900">Kredit tidak mencukupi</p>
                        <p className="text-xs text-amber-700 mt-0.5">Kamu perlu membeli kredit tambahan untuk membuat iklan baru.</p>
                    </div>
                </div>
            )}
            {/* Step Indicator */}
            <div className="flex items-center gap-2 mb-8">
                {[1, 2, 3, 4].map((s) => (
                    <div key={s} className="flex items-center gap-2 flex-1">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
                            s <= step ? 'bg-cyan-700 text-white' : 'bg-gray-100 text-gray-400'
                        }`}>
                            {s < step ? (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                </svg>
                            ) : s}
                        </div>
                        <div className={`hidden sm:block text-xs font-medium ${s <= step ? 'text-gray-900' : 'text-gray-400'}`}>
                            {s === 1 ? 'Kategori' : s === 2 ? 'Detail' : s === 3 ? 'Foto' : 'Konfirmasi'}
                        </div>
                        {s < totalSteps && <div className={`flex-1 h-0.5 rounded ${s < step ? 'bg-cyan-700' : 'bg-gray-200'}`} />}
                    </div>
                ))}
            </div>

            {step === 1 && (
                <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Pilih Kategori</h3>
                    <p className="text-sm text-gray-500 mb-6">Pilih kategori yang sesuai dengan barang yang kamu jual.</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory({ parentId: cat.id, childId: null })}
                                className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${
                                    selectedCategory.parentId === cat.id
                                        ? 'border-cyan-700 bg-cyan-50'
                                        : 'border-gray-100 hover:border-gray-200 bg-white'
                                }`}
                            >
                                <span className="text-2xl mb-1.5">{cat.icon || '📦'}</span>
                                <span className="text-xs font-medium text-gray-700 text-center">{cat.name}</span>
                                {cat.children && cat.children.length > 0 && (
                                    <svg className="w-3 h-3 text-gray-400 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                )}
                            </button>
                        ))}
                    </div>
                    {selectedCategory.parentId > 0 && selectedParent && selectedParent.children && selectedParent.children.length > 0 && (
                        <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-3">Sub Kategori — {selectedParent.name}</h4>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                                {selectedParent.children.map((child) => (
                                    <button
                                        key={child.id}
                                        onClick={() => setSelectedCategory((prev) => ({ ...prev, childId: child.id }))}
                                        className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                                            selectedCategory.childId === child.id
                                                ? 'border-cyan-700 bg-cyan-50'
                                                : 'border-gray-100 hover:border-gray-200'
                                        }`}
                                    >
                                        <span className="text-lg">{child.icon || '•'}</span>
                                        <span className="text-sm font-medium text-gray-700">{child.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {errors.category && <p className="mt-3 text-sm text-red-600">{errors.category}</p>}
                </div>
            )}

            {step === 2 && (
                <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Detail Iklan</h3>
                    <p className="text-sm text-gray-500 mb-6">Buat judul yang menarik, tentukan harga, dan deskripsikan barangmu.</p>
                    <div className="space-y-5 max-w-2xl">
                        <div>
                            <InputLabel htmlFor="title" value="Judul Iklan" />
                            <TextInput id="title" className="mt-1.5 block w-full" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contoh: iPhone 13 Pro Max 256GB Fullset" maxLength={255} />
                            <div className="flex justify-between mt-1">
                                {errors.title && <InputError message={errors.title} />}
                                <span className="ml-auto text-xs text-gray-400">{title.length}/255</span>
                            </div>
                        </div>
                        <div>
                            <InputLabel htmlFor="price" value="Harga" />
                            <div className="mt-1.5 relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500">Rp</span>
                                <input id="price" type="text" inputMode="numeric" value={formatPriceDisplay(price)} onChange={(e) => formatPriceInput(e.target.value)} placeholder="0" className="w-full rounded-xl border-gray-200 bg-gray-50 focus:border-cyan-600 focus:ring-cyan-600 focus:bg-white transition-all pl-12 pr-4 py-2.5 text-sm" />
                            </div>
                            {errors.price && <InputError className="mt-2" message={errors.price} />}
                        </div>
                        <div>
                            <InputLabel value="Kondisi Barang" />
                            <div className="mt-1.5 flex flex-wrap gap-2">
                                {[{ value: 'new', label: 'Baru' }, { value: 'like_new', label: 'Seperti Baru' }, { value: 'good', label: 'Baik' }, { value: 'fair', label: 'Cukup' }, { value: 'damaged', label: 'Rusak' }].map((c) => (
                                    <button key={c.value} type="button" onClick={() => setCondition(c.value)} className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${condition === c.value ? 'border-cyan-700 bg-cyan-50 text-cyan-800' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>{c.label}</button>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button type="button" onClick={() => setIsNegotiable(!isNegotiable)} className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all ${isNegotiable ? 'bg-cyan-700 border-cyan-700' : 'border-gray-300'}`}>
                                {isNegotiable && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                            </button>
                            <label onClick={() => setIsNegotiable(!isNegotiable)} className="text-sm text-gray-700 cursor-pointer select-none">Bisa nego</label>
                        </div>
                        <div>
                            <InputLabel htmlFor="description" value="Deskripsi" />
                            <div className="mt-1.5 border border-gray-200 rounded-xl overflow-hidden focus-within:border-cyan-600 focus-within:ring-1 focus-within:ring-cyan-600 transition-all">
                                <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200">
                                    <button type="button" onClick={() => wrapSelection('**', '**')} className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-gray-600 hover:bg-gray-200 transition-colors" title="Bold"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6zM6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" /></svg></button>
                                    <button type="button" onClick={() => wrapSelection('_', '_')} className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-gray-600 hover:bg-gray-200 transition-colors italic" title="Italic"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 4h8M6 20h8M14 4L10 20" /></svg></button>
                                    <div className="w-px h-6 bg-gray-200 mx-1" />
                                    <button type="button" onClick={insertBulletList} className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-gray-600 hover:bg-gray-200 transition-colors" title="Bullet List"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg></button>
                                    <div className="ml-auto text-xs text-gray-400">Markdown</div>
                                </div>
                                <textarea ref={descRef} id="description" rows={8} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-4 py-3 text-sm text-gray-700 border-0 focus:outline-none focus:ring-0 resize-y min-h-[150px]" placeholder="Jelaskan kondisi barang, spesifikasi, alasan dijual, dll. Kamu bisa gunakan **bold**, _italic_, dan - list" />
                            </div>
                            {errors.description && <InputError className="mt-2" message={errors.description} />}
                        </div>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-100 to-cyan-50 flex items-center justify-center">
                            <svg className="w-5 h-5 text-cyan-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Foto Barang</h3>
                            <p className="text-sm text-gray-500">Upload maksimal 3 foto. Kompresi otomatis hingga ~128 KB per foto.</p>
                        </div>
                    </div>

                    <div className="mt-6 max-w-xl">
                        {/* Dropzone — shown when no images */}
                        {images.length === 0 && (
                            <div
                                role="button"
                                tabIndex={0}
                                onDragOver={handleDragOver}
                                onDragEnter={handleDragEnter}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                onKeyDown={handleDropzoneKeyDown}
                                className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 ${
                                    isDragging
                                        ? 'border-cyan-500 bg-cyan-50/80 scale-[1.02]'
                                        : 'border-gray-200 bg-gray-50/50 hover:border-cyan-400 hover:bg-cyan-50/30'
                                }`}
                            >
                                <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                                    isDragging ? 'bg-cyan-200 scale-110' : 'bg-gray-100'
                                }`}>
                                    <svg className={`w-8 h-8 transition-colors duration-200 ${isDragging ? 'text-cyan-700' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                    </svg>
                                </div>
                                <p className="mt-4 text-sm font-semibold text-gray-700">
                                    {isDragging ? 'Lepaskan gambar di sini' : 'Upload Foto Barang'}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    {isDragging ? '⋯' : 'Seret gambar ke sini atau klik untuk memilih file'}
                                </p>
                                <div className="mt-4 flex items-center justify-center gap-2">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 text-[10px] font-medium text-gray-500">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        PNG
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 text-[10px] font-medium text-gray-500">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        JPG
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 text-[10px] font-medium text-gray-500">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        WebP
                                    </span>
                                    <span className="text-[10px] text-gray-400 ml-1">Maks. 3 foto</span>
                                </div>
                            </div>
                        )}

                        {/* Image Gallery — shown when has images */}
                        {images.length > 0 && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    {images.map((img, index) => (
                                        <div key={index} className="group relative flex-1 min-w-0">
                                            {/* Image Card */}
                                            <div className="relative aspect-square rounded-2xl overflow-hidden border-2 border-gray-100 bg-gray-100 shadow-sm group-hover:shadow-md transition-all duration-200">
                                                <img
                                                    src={img.preview}
                                                    alt={`Foto ${index + 1}`}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                                {/* Gradient overlay at bottom for file info */}
                                                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/50 to-transparent" />
                                                {/* File name badge */}
                                                <div className="absolute bottom-2 left-2 right-2">
                                                    <p className="text-[11px] font-medium text-white truncate drop-shadow-sm">
                                                        {img.file.name.length > 20
                                                            ? img.file.name.substring(0, 17) + '...'
                                                            : img.file.name}
                                                    </p>
                                                </div>
                                                {/* Delete button */}
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(index)}
                                                    className="absolute top-2 right-2 w-7 h-7 bg-white/90 backdrop-blur-sm text-red-500 rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-500 hover:text-white hover:scale-110"
                                                    title="Hapus foto"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                </button>
                                                {/* Image order badge */}
                                                <div className="absolute top-2 left-2 w-6 h-6 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center text-[11px] font-bold text-gray-700 shadow-sm">
                                                    {index + 1}
                                                </div>
                                            </div>
                                            {/* File info below card */}
                                            <div className="mt-1.5 flex items-center justify-between px-0.5">
                                                <span className="text-[10px] text-gray-400">{formatFileSize(img.file.size)}</span>
                                                <div className="flex items-center gap-0.5">
                                                    {index > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => moveImage(index, index - 1)}
                                                            className="w-5 h-5 rounded-md flex items-center justify-center text-gray-400 hover:text-cyan-700 hover:bg-cyan-50 transition-all"
                                                            title="Geser ke kiri"
                                                        >
                                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                    {index < images.length - 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => moveImage(index, index + 1)}
                                                            className="w-5 h-5 rounded-md flex items-center justify-center text-gray-400 hover:text-cyan-700 hover:bg-cyan-50 transition-all"
                                                            title="Geser ke kanan"
                                                        >
                                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Add More Button */}
                                    {images.length < 3 && (
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="flex-1 aspect-square rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 hover:border-cyan-400 hover:bg-cyan-50/30 transition-all flex flex-col items-center justify-center gap-1.5 group"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-cyan-100 flex items-center justify-center transition-all">
                                                <svg className="w-5 h-5 text-gray-300 group-hover:text-cyan-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                                                </svg>
                                            </div>
                                            <span className="text-[11px] font-medium text-gray-400 group-hover:text-cyan-700 transition-colors">Tambah</span>
                                            <span className="text-[10px] text-gray-300 group-hover:text-cyan-500 transition-colors">{3 - images.length} slot tersisa</span>
                                        </button>
                                    )}
                                </div>

                                {/* Progress dots + counter */}
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1.5">
                                        {[0, 1, 2].map((i) => (
                                            <div
                                                key={i}
                                                className={`rounded-full transition-all duration-300 ${
                                                    i < images.length
                                                        ? 'w-2.5 h-2.5 bg-cyan-700'
                                                        : 'w-2 h-2 bg-gray-200'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-xs text-gray-400">
                                        <span className="font-semibold text-gray-700">{images.length}</span>/3 foto
                                    </span>
                                    {images.length > 0 && (
                                        <span className="text-[10px] text-gray-300">
                                            · Akan dikompres otomatis saat submit
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp" className="hidden" multiple onChange={handleImageAdd} />
                </div>
            )}

            {step === 4 && (
                <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Konfirmasi Iklan</h3>
                    <p className="text-sm text-gray-500 mb-6">Periksa kembali informasi iklanmu sebelum dipublikasikan.</p>
                    <div className="max-w-2xl space-y-4">
                        <div className="bg-gray-50 rounded-2xl p-5 space-y-4">
                            <div className="flex items-center gap-4">
                                {images[0] && <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0"><img src={images[0].preview} alt="" className="w-full h-full object-cover" /></div>}
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-gray-900 truncate">{title || '—'}</h4>
                                    <p className="text-lg font-bold text-cyan-900 mt-0.5">Rp {formatPriceDisplay(price)}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs px-2 py-0.5 rounded-lg bg-cyan-100 text-cyan-800 font-medium">{condition === 'new' ? 'Baru' : condition === 'like_new' ? 'Seperti Baru' : condition === 'good' ? 'Baik' : condition === 'fair' ? 'Cukup' : 'Rusak'}</span>
                                        {isNegotiable && <span className="text-xs text-cyan-800">Bisa nego</span>}
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-gray-500">Kategori</span>
                                    <p className="font-medium text-gray-900 mt-0.5">
                                        {selectedParent?.name}
                                        {selectedCategory.childId && selectedParent?.children?.find((c) => c.id === selectedCategory.childId) && (
                                            <> &rsaquo; {selectedParent.children.find((c) => c.id === selectedCategory.childId)!.name}</>
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Foto</span>
                                    <p className="font-medium text-gray-900 mt-0.5">{images.length} foto</p>
                                </div>
                            </div>
                            {description && <div><span className="text-sm text-gray-500">Deskripsi</span><p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap line-clamp-4">{description}</p></div>}
                        </div>
                        <label className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 hover:border-cyan-200 cursor-pointer transition-all">
                            <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300 text-cyan-700 focus:ring-cyan-600" />
                            <div>
                                <p className="text-sm font-medium text-gray-900">Saya setuju dengan <Link href={route('terms')} target="_blank" className="text-cyan-700 hover:text-cyan-800 underline">Syarat & Ketentuan</Link></p>
                                <p className="text-xs text-gray-500 mt-0.5">Dengan mempublikasikan iklan, saya menyatakan bahwa barang yang dijual sesuai dengan deskripsi dan foto yang diberikan.</p>
                            </div>
                        </label>
                        {errors.terms && <p className="text-sm text-red-600">{errors.terms}</p>}
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
                <div>{step > 1 ? <button type="button" onClick={prevStep} className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>Kembali</button> : <div />}</div>
                <div className="flex items-center gap-3">
                    {step < totalSteps ? (
                        <PrimaryButton onClick={nextStep} disabled={isSubmitting}>Lanjut</PrimaryButton>
                    ) : creditBalance < 1 ? (
                        <button onClick={onBuyCredits} className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-700 hover:bg-cyan-800 text-white font-semibold rounded-xl transition-all text-sm">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Beli Kredit
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button onClick={() => handleSubmit('draft')} disabled={isSubmitting} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
                                {isSubmitting ? 'Menyimpan...' : 'Simpan Draft'}
                            </button>
                            <button onClick={() => handleSubmit('active')} disabled={isSubmitting} className="inline-flex items-center px-5 py-2.5 bg-cyan-700 hover:bg-cyan-800 text-white font-semibold rounded-xl transition-all text-sm">
                                {isSubmitting ? 'Mempublikasikan...' : 'Publikasikan'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ==============================================
   TAB 2: IKLAN SAYA
   ============================================== */
function MyListingsTab({ listings, categories, onSuccess }: { listings: ListingWithEdit[]; categories: CategoryType[]; onSuccess?: (msg: string) => void }) {
    const [editingListing, setEditingListing] = useState<ListingWithEdit | null>(null);
    const [deletingListing, setDeletingListing] = useState<ListingWithEdit | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price);
    };

    const statusBadge: Record<string, { class: string; label: string }> = {
        active: { class: 'bg-green-100 text-green-800', label: 'Aktif' },
        pending: { class: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
        draft: { class: 'bg-yellow-100 text-yellow-800', label: 'Konsep' },
        sold: { class: 'bg-gray-100 text-gray-600', label: 'Terjual' },
        inactive: { class: 'bg-gray-100 text-gray-600', label: 'Nonaktif' },
    };

    const getDisplayStatus = (listing: ListingWithEdit) => {
        const mod = listing.moderation_status;
        if (mod === 'rejected') {
            return { class: 'bg-red-100 text-red-800', label: 'Ditolak' };
        }
        if (mod === 'pending') {
            return { class: 'bg-amber-100 text-amber-800', label: 'Menunggu Moderasi' };
        }
        return statusBadge[listing.status] || { class: 'bg-gray-100 text-gray-600', label: listing.status };
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
            {listings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                        </svg>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">Belum ada iklan</p>
                    <p className="text-xs text-gray-400 mb-4">Klik "Buat Iklan" untuk memulai.</p>
                    <button onClick={() => window.location.href = '/dashboard?tab=create'} className="inline-flex items-center px-5 py-2.5 bg-cyan-700 text-white text-sm font-semibold rounded-xl hover:bg-cyan-800 transition-colors">Buat Iklan</button>
                </div>
            ) : (
                <div className="divide-y divide-gray-100">
                    {listings.map((listing) => (
                        <div key={listing.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                            {/* Image */}
                            <Link href={route('listings.show', listing.slug)} className="shrink-0">
                                <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                                    {listing.primary_image ? (
                                        <img src={storageUrl(listing.primary_image.thumbnail_path || listing.primary_image.path)} alt={listing.primary_image.alt_text || listing.title} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                            </Link>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start gap-2">
                                    <Link href={route('listings.show', listing.slug)} className="flex-1 min-w-0">
                                        <h3 className="text-sm font-semibold text-gray-900 truncate">{listing.title}</h3>
                                    </Link>
                                    <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${getDisplayStatus(listing).class}`}>
                                        {getDisplayStatus(listing).label}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                    {listing.moderation_status === 'rejected' && listing.moderation_note && (
                                        <div className="relative group">
                                            <span className="text-xs text-red-600 cursor-help">Ditolak — lihat alasan</span>
                                            <div className="absolute left-0 bottom-full mb-2 w-64 px-3 py-2 bg-gray-900 text-white text-xs rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 shadow-lg">
                                                <div className="font-medium mb-0.5">Alasan ditolak:</div>
                                                <p>{listing.moderation_note}</p>
                                                <div className="absolute left-1/2 -translate-x-1/2 top-full w-2 h-2 bg-gray-900 rotate-45 -mt-1" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm font-bold text-cyan-900 mt-0.5">{formatPrice(listing.price)}</p>
                                <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                    <span>{listing.category?.name}</span>
                                    <span>•</span>
                                    <span>{listing.created_at}</span>
                                    {listing.views_count > 0 && (
                                        <><span>•</span><span>{listing.views_count} dilihat</span></>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-1 shrink-0 self-center">
                                <button
                                    onClick={() => setEditingListing(listing)}
                                    className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-cyan-700 hover:bg-cyan-50 transition-all"
                                    title="Edit"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setDeletingListing(listing)}
                                    className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
                                    title="Hapus"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Edit Modal */}
            {editingListing && (
                <EditListingModal
                    listing={editingListing}
                    categories={categories}
                    onClose={() => setEditingListing(null)}
                    onSuccess={(msg) => {
                        setEditingListing(null);
                        onSuccess?.(msg);
                    }}
                />
            )}

            {/* Delete Confirmation */}
            {deletingListing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={() => setDeletingListing(null)}>
                    <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4 border border-gray-100" onClick={(e) => e.stopPropagation()}>
                        <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Hapus Iklan</h3>
                        <p className="text-sm text-gray-600 text-center mb-6">
                            Yakin ingin menghapus iklan <span className="font-semibold">"{deletingListing.title}"</span>? Tindakan ini tidak dapat dibatalkan.
                        </p>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setDeletingListing(null)}
                                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
                            >
                                Batal
                            </button>
                            <button
                                onClick={() => {
                                    setIsDeleting(true);
                                    router.delete(route('listings.destroy', deletingListing.id), {
                                        preserveScroll: true,
                                        onSuccess: () => {
                                            setDeletingListing(null);
                                            setIsDeleting(false);
                                            onSuccess?.('Iklan berhasil dihapus.');
                                        },
                                        onError: () => setIsDeleting(false),
                                    });
                                }}
                                disabled={isDeleting}
                                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-all disabled:opacity-50"
                            >
                                {isDeleting ? 'Menghapus...' : 'Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ==============================================
   EDIT LISTING MODAL
   ============================================== */
function EditListingModal({ listing, categories, onClose, onSuccess }: { listing: ListingWithEdit; categories: CategoryType[]; onSuccess?: (msg: string) => void; onClose: () => void }) {
    const formatPrice = (val: string) => {
        if (!val) return '';
        return new Intl.NumberFormat('id-ID').format(Number(val));
    };

    const [categoryId, setCategoryId] = useState(listing.category_id || listing.category?.id || 0);
    const [title, setTitle] = useState(listing.title);
    const [price, setPrice] = useState(String(listing.price));
    const [description, setDescription] = useState(listing.description || '');
    const [condition, setCondition] = useState(listing.condition);
    const [isNegotiable, setIsNegotiable] = useState(listing.is_negotiable);
    const [status, setStatus] = useState(listing.status);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const descRef = useRef<HTMLTextAreaElement>(null);

    // Existing images loaded from server
    const [existingImages, setExistingImages] = useState<{ id: number; path: string; thumbnail_path?: string; alt_text?: string }[]>(listing.images || []);
    const [newImages, setNewImages] = useState<{ file: File; preview: string }[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const selectedParent = categories.find((c) => c.id === categoryId || c.children?.some((ch) => ch.id === categoryId));
    // If categoryId is a child, find the actual child
    const selectedCategory = categories.flatMap(c => c.children || []).find(ch => ch.id === categoryId) || null;
    const parentCategory = selectedCategory
        ? categories.find(c => c.children?.some(ch => ch.id === selectedCategory.id))
        : (selectedParent && !selectedCategory ? selectedParent : null);

    const compressImage = (file: File, maxSizeKB = 128): Promise<string> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let { width, height } = img;
                const maxW = 1200;
                if (width > maxW) {
                    height = (height * maxW) / width;
                    width = maxW;
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d')!;
                ctx.drawImage(img, 0, 0, width, height);
                let quality = 0.8;
                const tryCompress = () => {
                    canvas.toBlob((blob) => {
                        if (!blob) { reject(new Error('Compression failed')); return; }
                        if (blob.size > maxSizeKB * 1024 && quality > 0.1) {
                            quality -= 0.1;
                            tryCompress();
                        } else {
                            const reader = new FileReader();
                            reader.onloadend = () => resolve(reader.result as string);
                            reader.onerror = reject;
                            reader.readAsDataURL(blob);
                        }
                    }, 'image/webp', quality);
                };
                tryCompress();
            };
            img.onerror = reject;
            img.src = URL.createObjectURL(file);
        });
    };

    const handleSubmit = async () => {
        const errs: Record<string, string> = {};
        if (!title.trim()) errs.title = 'Judul wajib diisi';
        if (!price || isNaN(Number(price)) || Number(price) < 1000) errs.price = 'Harga minimal Rp 1.000';
        if (!description.trim()) errs.description = 'Deskripsi wajib diisi';
        if (!categoryId) errs.category = 'Pilih kategori';
        setErrors(errs);
        if (Object.keys(errs).length > 0) return;

        setIsSubmitting(true);

        // Compress new images to base64
        const newImagesBase64: string[] = [];
        for (const img of newImages) {
            const compressed = await compressImage(img.file);
            newImagesBase64.push(compressed);
        }

        router.put(route('listings.update', listing.id), {
            category_id: categoryId,
            title: title.trim(),
            description,
            price: Number(price),
            condition,
            is_negotiable: isNegotiable,
            status,
            existing_images: existingImages.map(i => i.id),
            new_images: newImagesBase64,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                onSuccess?.('Iklan berhasil diperbarui!');
            },
            onError: (err) => {
                setErrors(err);
                setIsSubmitting(false);
            },
            onFinish: () => setIsSubmitting(false),
        });
    };

    const removeExistingImage = (id: number) => {
        setExistingImages(prev => prev.filter(i => i.id !== id));
    };

    const removeNewImage = (index: number) => {
        setNewImages(prev => {
            const img = prev[index];
            if (img) URL.revokeObjectURL(img.preview);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleNewImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        const currentTotal = existingImages.length + newImages.length;
        const remaining = 3 - currentTotal;
        files.slice(0, remaining).forEach((file) => {
            const preview = URL.createObjectURL(file);
            setNewImages(prev => [...prev, { file, preview }]);
        });
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const wrapSelection = (before: string, after: string) => {
        const textarea = descRef.current;
        if (!textarea) return;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = description;
        setDescription(text.slice(0, start) + before + text.slice(start, end) + after + text.slice(end));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 backdrop-blur-sm overflow-y-auto py-8" onClick={onClose}>
            <div className="bg-white rounded-2xl w-full max-w-2xl mx-4 border border-gray-100" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900">Edit Iklan</h3>
                    <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
                    {/* Category */}
                    <div>
                        <InputLabel value="Kategori" />
                        <select value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))} className="mt-1.5 w-full rounded-xl border-gray-200 bg-gray-50 focus:border-cyan-600 focus:ring-cyan-600 focus:bg-white transition-all px-4 py-2.5 text-sm">
                            <option value={0}>Pilih kategori...</option>
                            {categories.map((cat) => (
                                <optgroup key={cat.id} label={cat.name}>
                                    <option value={cat.id}>{cat.name} (semua)</option>
                                    {cat.children?.map((child) => (
                                        <option key={child.id} value={child.id}>{child.name}</option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                        {errors.category && <InputError className="mt-2" message={errors.category} />}
                    </div>

                    {/* Title */}
                    <div>
                        <InputLabel htmlFor="edit-title" value="Judul Iklan" />
                        <TextInput id="edit-title" className="mt-1.5 block w-full" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} />
                        {errors.title && <InputError className="mt-2" message={errors.title} />}
                    </div>

                    {/* Price + Condition row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="edit-price" value="Harga" />
                            <div className="mt-1.5 relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500">Rp</span>
                                <input id="edit-price" type="text" inputMode="numeric" value={formatPrice(price)} onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ''))} className="w-full rounded-xl border-gray-200 bg-gray-50 focus:border-cyan-600 focus:ring-cyan-600 focus:bg-white transition-all pl-12 pr-4 py-2.5 text-sm" />
                            </div>
                            {errors.price && <InputError className="mt-2" message={errors.price} />}
                        </div>
                        <div>
                            <InputLabel value="Kondisi" />
                            <select value={condition} onChange={(e) => setCondition(e.target.value)} className="mt-1.5 w-full rounded-xl border-gray-200 bg-gray-50 focus:border-cyan-600 focus:ring-cyan-600 focus:bg-white transition-all px-4 py-2.5 text-sm">
                                <option value="new">Baru</option>
                                <option value="like_new">Seperti Baru</option>
                                <option value="good">Baik</option>
                                <option value="fair">Cukup</option>
                                <option value="damaged">Rusak</option>
                            </select>
                        </div>
                    </div>

                    {/* Status + Negotiable */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel value="Status" />
                            <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-1.5 w-full rounded-xl border-gray-200 bg-gray-50 focus:border-cyan-600 focus:ring-cyan-600 focus:bg-white transition-all px-4 py-2.5 text-sm">
                                <option value="active">Aktif</option>
                                <option value="draft">Draft</option>
                                <option value="sold">Terjual</option>
                                <option value="inactive">Nonaktif</option>
                            </select>
                        </div>
                        <div className="flex items-end pb-3">
                            <div className="flex items-center gap-3">
                                <button type="button" onClick={() => setIsNegotiable(!isNegotiable)} className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all ${isNegotiable ? 'bg-cyan-700 border-cyan-700' : 'border-gray-300'}`}>
                                    {isNegotiable && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                </button>
                                <label onClick={() => setIsNegotiable(!isNegotiable)} className="text-sm text-gray-700 cursor-pointer select-none">Bisa nego</label>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <InputLabel htmlFor="edit-desc" value="Deskripsi" />
                        <div className="mt-1.5 border border-gray-200 rounded-xl overflow-hidden focus-within:border-cyan-600 focus-within:ring-1 focus-within:ring-cyan-600 transition-all">
                            <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200">
                                <button type="button" onClick={() => wrapSelection('**', '**')} className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-gray-600 hover:bg-gray-200 transition-colors" title="Bold">B</button>
                                <button type="button" onClick={() => wrapSelection('_', '_')} className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-gray-600 hover:bg-gray-200 transition-colors italic" title="Italic"><i>I</i></button>
                            </div>
                            <textarea ref={descRef} id="edit-desc" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-4 py-3 text-sm text-gray-700 border-0 focus:outline-none focus:ring-0 resize-y min-h-[120px]" />
                        </div>
                        {errors.description && <InputError className="mt-2" message={errors.description} />}
                    </div>

                    {/* Images */}
                    <div>
                        <InputLabel value="Foto" />
                        <p className="text-xs text-gray-500 mb-3">Maksimal 3 foto. Klik foto untuk menghapus.</p>
                        <div className="flex gap-3 flex-wrap">
                            {existingImages.map((img) => (
                                <div key={img.id} className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-gray-100 group">
                                    <img src={storageUrl(img.thumbnail_path || img.path)} alt="" loading="lazy" className="w-full h-full object-cover" />
                                    <button type="button" onClick={() => removeExistingImage(img.id)} className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                </div>
                            ))}
                            {newImages.map((img, i) => (
                                <div key={`new-${i}`} className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-cyan-200 group">
                                    <img src={img.preview} alt="" className="w-full h-full object-cover" />
                                    <button type="button" onClick={() => removeNewImage(i)} className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                </div>
                            ))}
                            {(existingImages.length + newImages.length) < 3 && (
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 hover:border-cyan-600 hover:bg-cyan-50 transition-all flex flex-col items-center justify-center gap-0.5">
                                    <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg>
                                    <span className="text-[10px] text-gray-400 font-medium">Tambah</span>
                                </button>
                            )}
                        </div>
                        <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp" className="hidden" multiple onChange={handleNewImageAdd} />
                    </div>
                </div>
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
                    <button onClick={onClose} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">Batal</button>
                    <PrimaryButton onClick={handleSubmit} disabled={isSubmitting}>{isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}</PrimaryButton>
                </div>
            </div>
        </div>
    );
}

/* ==============================================
   TAB 3: IKLAN DISIMPAN
   ============================================== */
function SavedListingsTab({ favorites }: { favorites: Listing[] }) {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price);
    };

    const conditionLabels: Record<string, string> = {
        new: 'Baru', like_new: 'Seperti Baru', good: 'Baik', fair: 'Cukup', damaged: 'Rusak',
    };
    const conditionColors: Record<string, string> = {
        new: 'bg-green-100 text-green-800', like_new: 'bg-blue-100 text-blue-800', good: 'bg-yellow-100 text-yellow-800',
        fair: 'bg-cyan-100 text-cyan-900', damaged: 'bg-red-100 text-red-800',
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
            {favorites.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">Belum ada iklan yang disimpan</p>
                    <Link href={route('listings.index')} className="inline-flex items-center px-5 py-2.5 bg-cyan-700 text-white text-sm font-semibold rounded-xl hover:bg-cyan-800 transition-colors">Cari Iklan</Link>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                    {favorites.map((listing) => (
                        <Link key={listing.id} href={route('listings.show', listing.slug)} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-cyan-200 transition-all duration-200">
                            <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                                {listing.primary_image ? (
                                    <img src={storageUrl(listing.primary_image.thumbnail_path || listing.primary_image.path)} alt={listing.primary_image.alt_text || listing.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                )}
                                <div className="absolute bottom-2 left-2">
                                    <span className={`text-xs font-medium px-2 py-1 rounded-lg backdrop-blur-sm ${conditionColors[listing.condition] || 'bg-gray-100 text-gray-800'}`}>
                                        {conditionLabels[listing.condition] || listing.condition}
                                    </span>
                                </div>
                            </div>
                            <div className="p-3 sm:p-4">
                                <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-cyan-900 transition-colors">{listing.title}</h3>
                                <p className="mt-1 text-sm sm:text-base font-bold text-cyan-900">{formatPrice(listing.price)}</p>
                                {listing.is_negotiable && <span className="inline-flex items-center mt-0.5 text-xs text-cyan-800 font-medium">Bisa Nego</span>}
                                <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                                    <span>{listing.created_at}</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ==============================================
   TAB 4: PENGATURAN PROFILE
   ============================================== */
/* ==============================================
   TAB 4: KREDIT
   ============================================== */
interface CreditPurchaseItem {
    id: number;
    credits: number;
    amount: number;
    transaction_id: string;
    status: string;
    created_at: string;
    created_at_iso: string;
    expires_at_iso: string;
    paid_at: string | null;
    paid_at_iso: string | null;
    payment_details: {
        transaction_id: string;
        transaction_status: string;
        fraud_status: string;
        payment_type: string;
        transaction_time: string;
        gross_amount: string;
    } | null;
}

interface CreditInfo {
    credit_balance: number;
    purchases: CreditPurchaseItem[];
    price_per_credit: number;
}

function CreditsTab({ creditBalance, creditPrice, onBuyCredits, onBalanceUpdate }: { creditBalance: number; creditPrice: number; onBuyCredits: () => void; onBalanceUpdate?: (balance: number) => void }) {
    const [creditInfo, setCreditInfo] = useState<CreditInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [payingOrderId, setPayingOrderId] = useState<string | null>(null);

    const [retryError, setRetryError] = useState<string | null>(null);
    const [receiptPurchase, setReceiptPurchase] = useState<CreditPurchaseItem | null>(null);
    const [cancellingPurchase, setCancellingPurchase] = useState<CreditPurchaseItem | null>(null);
    const [isCancelling, setIsCancelling] = useState(false);
    const [deletingPurchase, setDeletingPurchase] = useState<CreditPurchaseItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const openMidtransSnap = async (transactionId: string) => {
        setPayingOrderId(transactionId);
        setRetryError(null);
        try {
            const res = await fetch(route('credits.retry', transactionId), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '' },
            });

            const data = await res.json();

            if (!res.ok || data.error) {
                setRetryError(data.error || 'Gagal memuat pembayaran. Coba lagi.');
                setPayingOrderId(null);
                return;
            }

            // Use the new order_id from retry for Midtrans API lookups
            const retryOrderId = data.midtrans_order_id || transactionId;

            const keyRes = await fetch(route('midtrans.client-key'));
            const keyData = await keyRes.json();

            if (!keyData.client_key) {
                setRetryError('Midtrans tidak terkonfigurasi.');
                setPayingOrderId(null);
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
            script.setAttribute('data-client-key', keyData.client_key);
            script.onload = () => {
                (window as any).snap.pay(data.snap_token, {
                    onSuccess: async function () {
                        // Tunggu 2 detik agar Midtrans sempat proses transaksi
                        await new Promise(r => setTimeout(r, 2000));

                        // Langkah 1: confirmPayment — update DB langsung (trust onSuccess)
                        // Ini yang tercepat karena langsung update database tanpa perlu Midtrans API
                        try {
                            const confirmRes = await fetch(route('credits.confirm', transactionId), {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '' },
                            });
                            const confirmData = await confirmRes.json();
                            if (confirmData.status === 'success') {
                                setPayingOrderId(null);
                                setTimeout(() => router.reload(), 500);
                                onBalanceUpdate?.(creditBalance);
                                return;
                            }
                        } catch {}

                        // Langkah 2: verify-status ke Midtrans API (backup jika confirm gagal)
                        // Pakai AbortController biar tidak hang lebih dari 5 detik
                        for (let i = 0; i < 3; i++) {
                            try {
                                const controller = new AbortController();
                                const timeoutId = setTimeout(() => controller.abort(), 5000);
                                const verifyRes = await fetch(route('credits.verify-status', retryOrderId), {
                                    signal: controller.signal,
                                });
                                clearTimeout(timeoutId);
                                const verifyData = await verifyRes.json();
                                if (verifyData.status === 'success') {
                                    setPayingOrderId(null);
                                    setTimeout(() => router.reload(), 500);
                                    onBalanceUpdate?.(creditBalance);
                                    return;
                                }
                            } catch {}
                            if (i < 2) await new Promise(r => setTimeout(r, 2000 * (i + 1)));
                        }

                        // Langkah 3: Final fallback — poll database (webhook di production)
                        setPayingOrderId(null); // Reset supaya user bisa coba lagi
                        const checkStatus = setInterval(async () => {
                            const checkRes = await fetch(route('credits.check', transactionId));
                            const checkData = await checkRes.json();
                            if (checkData.status === 'success') {
                                clearInterval(checkStatus);
                                setTimeout(() => router.reload(), 500);
                            }
                        }, 2000);
                        setTimeout(() => {
                            clearInterval(checkStatus);
                        }, 120000);
                    },
                    onPending: function () {
                        setPayingOrderId(null);
                    },
                    onError: function () {
                        setRetryError('Pembayaran gagal. Silakan coba lagi.');
                        setPayingOrderId(null);
                    },
                    onClose: function () {
                        setPayingOrderId(null);
                    },
                });
            };
            script.onerror = () => {
                setRetryError('Gagal memuat Midtrans. Coba lagi.');
                setPayingOrderId(null);
            };
            document.body.appendChild(script);
        } catch {
            setRetryError('Terjadi kesalahan. Silakan coba lagi.');
            setPayingOrderId(null);
        }
    };

    const fetchCreditInfo = useCallback(() => {
        setLoading(true);
        setError(false);
        fetch(route('credits.info'))
            .then((res) => res.json())
            .then((data: CreditInfo) => {
                setCreditInfo(data);
                setLoading(false);
            })
            .catch(() => {
                setError(true);
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        fetchCreditInfo();
    }, [creditBalance, fetchCreditInfo]);

    const purchases = creditInfo?.purchases || [];
    const totalPurchased = purchases
        .filter((p) => p.status === 'success')
        .reduce((sum, p) => sum + p.credits, 0);

    const statusBadge = (status: string) => {
        switch (status) {
            case 'success':
                return { class: 'bg-green-100 text-green-800', label: 'Berhasil' };
            case 'pending':
                return { class: 'bg-yellow-100 text-yellow-800', label: 'Menunggu' };
            case 'failed':
                return { class: 'bg-red-100 text-red-800', label: 'Gagal' };
            default:
                return { class: 'bg-gray-100 text-gray-600', label: status };
        }
    };

    return (
        <div className="space-y-5">
            {/* Summary Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <p className="text-sm text-gray-500 mb-1">Saldo Kredit</p>
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-3xl sm:text-4xl font-bold text-gray-900">{creditBalance}</span>
                            <span className="text-sm text-gray-500">kredit</span>
                        </div>
                        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                            <span>Total dibeli: <span className="font-semibold text-gray-700">{totalPurchased}</span></span>
                            <span>Harga: <span className="font-semibold text-gray-700">Rp {creditPrice.toLocaleString('id-ID')}</span>/kredit</span>
                        </div>
                    </div>
                    <button
                        onClick={onBuyCredits}
                        className="inline-flex items-center gap-2 px-5 py-3 bg-cyan-700 hover:bg-cyan-800 text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md active:scale-95 shrink-0"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Beli Kredit
                    </button>
                </div>
            </div>

            {/* Purchase History */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-1">Riwayat Pembelian</h3>
                <p className="text-xs text-gray-500 mb-5">Transaksi pembelian kredit iklan kamu.</p>

                {retryError && (
                    <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
                        <svg className="w-4 h-4 shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {retryError}
                        <button onClick={() => setRetryError(null)} className="ml-auto text-red-500 hover:text-red-700">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 animate-pulse">
                                <div className="w-10 h-10 rounded-lg bg-gray-200" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-32 bg-gray-200 rounded" />
                                    <div className="h-3 w-20 bg-gray-200 rounded" />
                                </div>
                                <div className="h-6 w-16 bg-gray-200 rounded-full" />
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-10">
                        <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mb-3">
                            <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <p className="text-sm text-red-600 font-medium mb-1">Gagal memuat riwayat</p>
                        <button
                            onClick={fetchCreditInfo}
                            className="text-xs text-cyan-700 hover:text-cyan-800 font-medium underline-offset-2 hover:underline"
                        >
                            Coba lagi
                        </button>
                    </div>
                ) : purchases.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10">
                        <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mb-3">
                            <svg className="w-7 h-7 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <p className="text-sm text-gray-500 mb-1">Belum ada transaksi</p>
                        <p className="text-xs text-gray-400">Klik "Beli Kredit" untuk membeli kredit iklan.</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {purchases.map((purchase) => {
                            const badge = statusBadge(purchase.status);
                            return (
                                <div
                                    key={purchase.id}
                                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-50 hover:border-gray-100 hover:bg-gray-50/50 transition-all"
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                        purchase.status === 'success' ? 'bg-green-100' :
                                        purchase.status === 'pending' ? 'bg-yellow-100' :
                                        'bg-red-100'
                                    }`}>
                                        {purchase.status === 'success' ? (
                                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        ) : purchase.status === 'pending' ? (
                                            <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-gray-900">
                                            {purchase.credits} kredit
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Rp {purchase.amount.toLocaleString('id-ID')} — {purchase.created_at}
                                        </p>
                                        {purchase.payment_details?.transaction_id && (
                                            <p className="text-[11px] mt-0.5 font-mono text-gray-400 flex items-center gap-1">
                                                <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                                </svg>
                                                {purchase.payment_details.transaction_id}
                                            </p>
                                        )}
                                        {purchase.status === 'pending' && purchase.expires_at_iso && (
                                            <p className={`text-[11px] mt-0.5 flex items-center gap-1 ${
                                                new Date(purchase.expires_at_iso) < new Date() ? 'text-red-500' : 'text-amber-600'
                                            }`}>
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                {new Date(purchase.expires_at_iso) < new Date()
                                                    ? 'Kadaluarsa'
                                                    : `Kadaluarsa ${new Date(purchase.expires_at_iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${badge.class}`}>
                                            {badge.label}
                                        </span>
                                        {purchase.status === 'success' && (
                                            <button
                                                onClick={() => setReceiptPurchase(purchase)}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 text-gray-600 hover:text-cyan-700 hover:bg-cyan-50 text-xs font-medium rounded-lg transition-all border border-gray-200 hover:border-cyan-300"
                                                title="Lihat struk pembelian"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                Struk
                                            </button>
                                        )}
                                        {purchase.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => setCancellingPurchase(purchase)}
                                                    className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
                                                    title="Batalkan"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => openMidtransSnap(purchase.transaction_id)}
                                                    disabled={payingOrderId === purchase.transaction_id || new Date(purchase.expires_at_iso) < new Date()}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-cyan-700 hover:bg-cyan-800 disabled:bg-gray-300 text-white text-xs font-semibold rounded-lg transition-all active:scale-95"
                                                >
                                                    {payingOrderId === purchase.transaction_id ? (
                                                        <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                        </svg>
                                                    ) : (
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                                    </svg>
                                                )}
                                                Bayar
                                            </button>
                                        </>
                                        )}
                                        {purchase.status === 'failed' && (
                                            <button
                                                onClick={() => setDeletingPurchase(purchase)}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 text-xs font-medium rounded-lg transition-all border border-gray-200 hover:border-red-300"
                                                title="Hapus dari riwayat"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Purchase Receipt Modal */}
            {receiptPurchase && (
                <PurchaseReceipt
                    purchase={receiptPurchase}
                    onClose={() => setReceiptPurchase(null)}
                />
            )}

            {/* Cancel Confirmation Modal */}
            {cancellingPurchase && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={() => !isCancelling && setCancellingPurchase(null)}>
                    <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4 border border-gray-100" onClick={(e) => e.stopPropagation()}>
                        <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Batalkan Transaksi</h3>
                        <p className="text-sm text-gray-600 text-center mb-6">
                            Yakin ingin membatalkan transaksi pembelian <span className="font-semibold">{cancellingPurchase.credits} kredit</span> (Rp {cancellingPurchase.amount.toLocaleString('id-ID')})?
                        </p>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setCancellingPurchase(null)}
                                disabled={isCancelling}
                                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button
                                onClick={() => {
                                    setIsCancelling(true);
                                    fetch(route('credits.cancel', cancellingPurchase.transaction_id), {
                                        method: 'POST',
                                        headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name=\"csrf-token\"]')?.getAttribute('content') || '' },
                                    })
                                        .then((res) => {
                                            if (!res.ok) throw new Error();
                                            setCancellingPurchase(null);
                                            setIsCancelling(false);
                                            fetchCreditInfo();
                                        })
                                        .catch(() => {
                                            setIsCancelling(false);
                                        });
                                }}
                                disabled={isCancelling}
                                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-all disabled:opacity-50"
                            >
                                {isCancelling ? 'Membatalkan...' : 'Ya, Batalkan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Failed Purchase Confirmation Modal */}
            {deletingPurchase && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={() => !isDeleting && setDeletingPurchase(null)}>
                    <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4 border border-gray-100" onClick={(e) => e.stopPropagation()}>
                        <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Hapus Riwayat Transaksi</h3>
                        <p className="text-sm text-gray-600 text-center mb-6">
                            Hapus riwayat pembelian <span className="font-semibold">{deletingPurchase.credits} kredit</span> (Rp {deletingPurchase.amount.toLocaleString('id-ID')}) yang gagal?
                        </p>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setDeletingPurchase(null)}
                                disabled={isDeleting}
                                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button
                                onClick={() => {
                                    setIsDeleting(true);
                                    fetch(route('credits.delete', deletingPurchase.transaction_id), {
                                        method: 'DELETE',
                                        headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name=\"csrf-token\"]')?.getAttribute('content') || '' },
                                    })
                                        .then((res) => {
                                            if (!res.ok) throw new Error();
                                            setDeletingPurchase(null);
                                            setIsDeleting(false);
                                            fetchCreditInfo();
                                        })
                                        .catch(() => {
                                            setIsDeleting(false);
                                        });
                                }}
                                disabled={isDeleting}
                                className="flex-1 px-4 py-2.5 bg-gray-700 text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition-all disabled:opacity-50"
                            >
                                {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}


/* ==============================================
   PURCHASE RECEIPT MODAL
   ============================================== */
function PurchaseReceipt({ purchase, onClose }: { purchase: CreditPurchaseItem; onClose: () => void }) {
    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
    };

    const formatPaymentType = (type: string | undefined | null) => {
        const types: Record<string, string> = {
            bank_transfer: 'Transfer Bank',
            credit_card: 'Kartu Kredit',
            gopay: 'GoPay',
            qris: 'QRIS',
            cstore: 'Convenience Store',
            echannel: 'Mandiri Bill Payment',
            bca_klikpay: 'BCA KlikPay',
            bca_klikbca: 'KlikBCA',
            bri_epay: 'BRI Epay',
            danamon_online: 'Danamon Online',
            permata_va: 'Permata Virtual Account',
            bca_va: 'BCA Virtual Account',
            bni_va: 'BNI Virtual Account',
            bri_va: 'BRI Virtual Account',
            mandiri_va: 'Mandiri Virtual Account',
            other: 'Lainnya',
        };
        return types[type || ''] || type || '—';
    };

    const details = purchase.payment_details;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl w-full max-w-md mx-4 border border-gray-100 overflow-hidden" onClick={(e) => e.stopPropagation()}>
                {/* Receipt Header */}
                <div className="bg-gradient-to-r from-cyan-700 to-teal-600 px-6 py-6 text-center">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-bold text-white">Pembayaran Berhasil</h3>
                    <p className="text-sm text-cyan-100 mt-1">Struk Pembelian Kredit</p>
                </div>

                {/* Receipt Content */}
                <div className="px-6 py-5 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-dashed border-gray-200">
                        <span className="text-xs text-gray-500">ID Transaksi</span>
                        <span className="text-xs font-mono font-medium text-gray-900">{purchase.transaction_id}</span>
                    </div>

                    {details?.transaction_id && (
                        <div className="flex items-center justify-between pb-3 border-b border-dashed border-gray-200">
                            <span className="text-xs text-gray-500">Ref. Midtrans</span>
                            <span className="text-xs font-mono font-medium text-gray-900">{details.transaction_id}</span>
                        </div>
                    )}

                    <div className="flex items-center justify-between pb-3 border-b border-dashed border-gray-200">
                        <span className="text-xs text-gray-500">Metode Pembayaran</span>
                        <span className="text-sm font-medium text-gray-900">{formatPaymentType(details?.payment_type)}</span>
                    </div>

                    <div className="flex items-center justify-between pb-3 border-b border-dashed border-gray-200">
                        <span className="text-xs text-gray-500">Kredit Dibeli</span>
                        <span className="text-sm font-bold text-gray-900">{purchase.credits} kredit</span>
                    </div>

                    <div className="flex items-center justify-between pb-3 border-b border-dashed border-gray-200">
                        <span className="text-xs text-gray-500">Total Pembayaran</span>
                        <span className="text-sm font-bold text-cyan-800">{formatRupiah(purchase.amount)}</span>
                    </div>

                    {details?.transaction_time && (
                        <div className="flex items-center justify-between pb-3 border-b border-dashed border-gray-200">
                            <span className="text-xs text-gray-500">Waktu Transaksi</span>
                            <span className="text-xs text-gray-700">
                                {new Date(details.transaction_time).toLocaleDateString('id-ID', {
                                    day: 'numeric', month: 'long', year: 'numeric',
                                    hour: '2-digit', minute: '2-digit',
                                })}
                            </span>
                        </div>
                    )}

                    {purchase.paid_at_iso && (
                        <div className="flex items-center justify-between pb-3 border-b border-dashed border-gray-200">
                            <span className="text-xs text-gray-500">Dibayar Pada</span>
                            <span className="text-xs text-gray-700">
                                {new Date(purchase.paid_at_iso).toLocaleDateString('id-ID', {
                                    day: 'numeric', month: 'long', year: 'numeric',
                                    hour: '2-digit', minute: '2-digit',
                                })}
                            </span>
                        </div>
                    )}

                    <div className="flex items-center justify-between pb-3 border-b border-dashed border-gray-200">
                        <span className="text-xs text-gray-500">Dibuat Pada</span>
                        <span className="text-xs text-gray-700">
                            {new Date(purchase.created_at_iso).toLocaleDateString('id-ID', {
                                day: 'numeric', month: 'long', year: 'numeric',
                                hour: '2-digit', minute: '2-digit',
                            })}
                        </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-gray-500">Status</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-medium">Berhasil</span>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                    <button
                        onClick={() => {
                            const printWindow = window.open('', '_blank');
                            if (printWindow) {
                                printWindow.document.write(`
                                    <html>
                                    <head><title>Struk Pembelian - ${purchase.transaction_id}</title>
                                    <style>
                                        body { font-family: 'Courier New', monospace; font-size: 12px; padding: 20px; max-width: 350px; margin: 0 auto; }
                                        .header { text-align: center; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px dashed #000; }
                                        .header h1 { font-size: 16px; margin: 0 0 4px; }
                                        .header p { font-size: 11px; color: #555; margin: 0; }
                                        .row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #ddd; font-size: 12px; }
                                        .label { color: #666; }
                                        .total { font-weight: bold; font-size: 14px; padding: 8px 0; }
                                        .footer { text-align: center; margin-top: 15px; padding-top: 10px; border-top: 2px dashed #000; font-size: 10px; color: #888; }
                                    </style></head>
                                    <body>
                                        <div class="header">
                                            <h1>CashBekas</h1>
                                            <p>Struk Pembelian Kredit</p>
                                        </div>
                                        <div class="row"><span class="label">ID Transaksi</span><span>${purchase.transaction_id}</span></div>
                                        ${details?.transaction_id ? `<div class="row"><span class="label">Ref. Midtrans</span><span>${details.transaction_id}</span></div>` : ''}
                                        <div class="row"><span class="label">Metode</span><span>${formatPaymentType(details?.payment_type)}</span></div>
                                        <div class="row"><span class="label">Kredit</span><span>${purchase.credits} kredit</span></div>
                                        <div class="row total"><span>Total</span><span>${formatRupiah(purchase.amount)}</span></div>
                                        ${purchase.paid_at_iso ? `<div class="row"><span class="label">Dibayar</span><span>${new Date(purchase.paid_at_iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></div>` : ''}
                                        <div class="footer">Terima kasih telah membeli kredit di CashBekas!</div>
                                    </body></html>
                                `);
                                printWindow.document.close();
                                setTimeout(() => printWindow.print(), 300);
                            }
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-white transition-all"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        Cetak
                    </button>
                    <button
                        onClick={onClose}
                        className="inline-flex items-center px-4 py-2 bg-cyan-700 hover:bg-cyan-800 text-white text-sm font-semibold rounded-xl transition-all"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ==============================================
   BUY CREDITS MODAL (Midtrans Snap)
   ============================================== *//* ==============================================
   BUY CREDITS MODAL (Midtrans Snap)
   ============================================== */
function BuyCreditsModal({ creditBalance, creditPrice, onClose, onSuccess, onBalanceUpdate }: { creditBalance: number; creditPrice: number; onClose: () => void; onSuccess?: (msg: string) => void; onBalanceUpdate?: (balance: number, credits?: number) => void }) {
    const [credits, setCredits] = useState(5);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const totalAmount = credits * creditPrice;

    const handleBuy = async () => {
        setLoading(true);
        setError('');

        try {
            const res = await fetch(route('credits.create-transaction'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '' },
                body: JSON.stringify({ credits }),
            });

            const data = await res.json();

            if (!res.ok || data.error) {
                setError(data.error || 'Gagal membuat transaksi');
                setLoading(false);
                return;
            }

            // Get client key
            const keyRes = await fetch(route('midtrans.client-key'));
            const keyData = await keyRes.json();

            if (!keyData.client_key) {
                setError('Midtrans not configured');
                setLoading(false);
                return;
            }

            // Load Midtrans Snap script
            const script = document.createElement('script');
            script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
            script.setAttribute('data-client-key', keyData.client_key);
            script.onload = () => {
                (window as any).snap.pay(data.snap_token, {
                    onSuccess: async function () {
                        // Tunggu 2 detik agar Midtrans sempat proses transaksi
                        await new Promise(r => setTimeout(r, 2000));

                        // Langkah 1: confirmPayment — update DB langsung (trust onSuccess)
                        try {
                            const confirmRes = await fetch(route('credits.confirm', data.order_id), {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '' },
                            });
                            const confirmData = await confirmRes.json();
                            if (confirmData.status === 'success') {
                                setLoading(false);
                                onClose();
                                onBalanceUpdate?.(creditBalance + credits, credits);
                                setTimeout(() => router.reload(), 500);
                                onSuccess?.(`Berhasil membeli ${credits} kredit! Total Rp ${totalAmount.toLocaleString('id-ID')}`);
                                return;
                            }
                        } catch {}

                        // Langkah 2: verify-status ke Midtrans API (backup)
                        for (let i = 0; i < 3; i++) {
                            try {
                                const controller = new AbortController();
                                const timeoutId = setTimeout(() => controller.abort(), 5000);
                                const verifyRes = await fetch(route('credits.verify-status', data.order_id), {
                                    signal: controller.signal,
                                });
                                clearTimeout(timeoutId);
                                const verifyData = await verifyRes.json();
                                if (verifyData.status === 'success') {
                                    setLoading(false);
                                    onClose();
                                    onBalanceUpdate?.(creditBalance + credits, credits);
                                    setTimeout(() => router.reload(), 500);
                                    onSuccess?.(`Berhasil membeli ${credits} kredit! Total Rp ${totalAmount.toLocaleString('id-ID')}`);
                                    return;
                                }
                            } catch {}
                            if (i < 2) await new Promise(r => setTimeout(r, 2000 * (i + 1)));
                        }

                        // Langkah 3: Final fallback — poll database
                        setLoading(false); // Reset supaya user bisa coba lagi
                        const checkStatus = setInterval(async () => {
                            const checkRes = await fetch(route('credits.check', data.order_id));
                            const checkData = await checkRes.json();
                            if (checkData.status === 'success') {
                                clearInterval(checkStatus);
                                onClose();
                                setTimeout(() => router.reload(), 500);
                                onSuccess?.(`Berhasil membeli ${credits} kredit! Total Rp ${totalAmount.toLocaleString('id-ID')}`);
                            }
                        }, 2000);
                        setTimeout(() => {
                            clearInterval(checkStatus);
                        }, 120000);
                    },
                    onPending: function () {
                        setLoading(false);
                        onClose();
                        onSuccess?.('Pembayaran sedang diproses. Silakan selesaikan pembayaran Anda.');
                    },
                    onError: function () {
                        setError('Pembayaran gagal. Silakan coba lagi.');
                        setLoading(false);
                    },
                    onClose: function () {
                        setLoading(false);
                    },
                });
            };
            script.onerror = () => {
                setError('Gagal memuat Midtrans. Coba lagi.');
                setLoading(false);
            };
            document.body.appendChild(script);
        } catch (e) {
            setError('Terjadi kesalahan. Silakan coba lagi.');
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl w-full max-w-md mx-4 border border-gray-100" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900">Beli Kredit Iklan</h3>
                    <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="px-6 py-5 space-y-5">
                    {/* Current Balance */}
                    <div className="flex items-center justify-between p-3 bg-cyan-50 rounded-xl">
                        <span className="text-sm text-gray-700">Saldo saat ini</span>
                        <span className="text-sm font-bold text-cyan-800">{creditBalance} kredit</span>
                    </div>

                    {/* Credit Selector */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah Kredit</label>
                        <div className="grid grid-cols-3 gap-3">
                            {[5, 10, 25].map((amount) => (
                                <button
                                    key={amount}
                                    type="button"
                                    onClick={() => setCredits(amount)}
                                    className={`px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                                        credits === amount
                                            ? 'border-cyan-700 bg-cyan-50 text-cyan-800'
                                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                                    }`}
                                >
                                    {amount}
                                </button>
                            ))}
                        </div>
                        {/* Custom amount */}
                        <div className="mt-3">
                            <label className="block text-xs text-gray-500 mb-1">Atau masukkan jumlah sendiri</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    min={1}
                                    max={100}
                                    value={credits}
                                    onChange={(e) => setCredits(Math.max(1, parseInt(e.target.value) || 1))}
                                    className="w-24 px-3 py-2 border border-gray-200 rounded-xl text-sm text-center focus:border-cyan-600 focus:ring-cyan-600"
                                />
                                <span className="text-sm text-gray-500">kredit</span>
                            </div>
                        </div>
                    </div>

                    {/* Price Info */}
                    <div className="p-4 bg-gray-50 rounded-xl space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Harga per kredit</span>
                            <span className="font-medium">Rp {creditPrice.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Jumlah kredit</span>
                            <span className="font-medium">{credits}</span>
                        </div>
                        <hr className="border-gray-200" />
                        <div className="flex justify-between text-sm font-bold">
                            <span className="text-gray-900">Total</span>
                            <span className="text-cyan-800">Rp {totalAmount.toLocaleString('id-ID')}</span>
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <button
                        onClick={handleBuy}
                        disabled={loading || credits < 1}
                        className="w-full py-3 bg-cyan-700 hover:bg-cyan-800 disabled:bg-gray-300 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Memproses...
                            </>
                        ) : (
                            <>Bayar Rp {totalAmount.toLocaleString('id-ID')}</>
                        )}
                    </button>

                    <p className="text-xs text-gray-400 text-center">
                        Pembayaran diproses oleh Midtrans. 1 kredit = 1 slot iklan aktif.
                    </p>
                </div>
            </div>
        </div>
    );
}

function ProfileTab({ isGoogleUser, onSuccess }: { isGoogleUser: boolean; onSuccess?: (msg: string) => void }) {
    const user = usePage().props.auth.user;
    const [showProvinceDropdown, setShowProvinceDropdown] = useState(false);
    const [provinces, setProvinces] = useState<{ id: string; name: string }[]>([]);
    const [cities, setCities] = useState<{ id: string; name: string }[]>([]);
    const [showCityDropdown, setShowCityDropdown] = useState(false);
    const [isLoadingCities, setIsLoadingCities] = useState(false);
    const provinceRef = useRef<HTMLDivElement>(null);
    const cityRef = useRef<HTMLDivElement>(null);
    const avatarInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetch('https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json')
            .then((r) => r.json())
            .then((data) => setProvinces(data))
            .catch(() => setProvinces([]));
    }, []);

    const profileForm = useForm({
        name: user.name,
        phone: user.phone || '',
        phone_2: user.phone_2 || '',
        province: user.province || '',
        city: user.city || '',
        address: user.address || '',
        bio: user.bio || '',
    });

    const { data: profileData, setData: setProfileData, patch: patchProfile, errors: profileErrors, processing: profileProcessing, recentlySuccessful: profileSuccess } = profileForm;

    const submitProfile: FormEventHandler = (e) => {
        e.preventDefault();
        patchProfile(route('dashboard.profile.update'), {
            preserveScroll: true,
            onSuccess: () => onSuccess?.('Profil berhasil diperbarui!'),
        });
    };

    useEffect(() => {
        if (profileData.province && provinces.length > 0) {
            const selected = provinces.find((p) => p.name === profileData.province);
            if (selected) {
                setIsLoadingCities(true);
                fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${selected.id}.json`)
                    .then((r) => r.json())
                    .then((data) => setCities(data))
                    .catch(() => setCities([]))
                    .finally(() => setIsLoadingCities(false));
            }
        }
    }, [profileData.province, provinces]);

    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (provinceRef.current && !provinceRef.current.contains(e.target as Node)) setShowProvinceDropdown(false);
            if (cityRef.current && !cityRef.current.contains(e.target as Node)) setShowCityDropdown(false);
        }
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const { data: pwData, setData: setPwData, put: putPw, errors: pwErrors, processing: pwProcessing, recentlySuccessful: pwSuccess, reset: resetPw } = passwordForm;

    const submitPassword: FormEventHandler = (e) => {
        e.preventDefault();
        putPw(route('dashboard.password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                resetPw();
                onSuccess?.('Password berhasil diubah!');
            },
            onError: () => passwordForm.reset('current_password', 'password', 'password_confirmation'),
        });
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('avatar', file);
        router.post(route('dashboard.avatar.update'), formData, {
            preserveScroll: true,
            onSuccess: () => onSuccess?.('Foto profil berhasil diperbarui!'),
        });
    };

    const handleRemoveAvatar = () => {
        router.delete(route('dashboard.avatar.remove'), {
            preserveScroll: true,
            onSuccess: () => onSuccess?.('Foto profil berhasil dihapus!'),
        });
    };

    const [searchProvince, setSearchProvince] = useState('');
    const [searchCity, setSearchCity] = useState('');
    const filteredProvinces = provinces.filter((p) => p.name.toLowerCase().includes(searchProvince.toLowerCase()));
    const filteredCities = cities.filter((c) => c.name.toLowerCase().includes(searchCity.toLowerCase()));

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Foto Profil</h3>
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-100 to-teal-100 overflow-hidden border-2 border-gray-100">
                        {user.avatar ? (
                            <img src={user.avatar.startsWith('http') ? user.avatar : `/storage/${user.avatar}`} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <span className="text-2xl font-bold text-cyan-700">{user.name.charAt(0).toUpperCase()}</span>
                            </div>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button onClick={() => avatarInputRef.current?.click()} className="inline-flex items-center px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
                            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            Ganti Foto
                        </button>
                        <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp" className="hidden" onChange={handleAvatarUpload} />
                        {user.avatar && (
                            <button onClick={handleRemoveAvatar} className="inline-flex items-center px-4 py-2 border border-red-200 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all">
                                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                Hapus
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-1">Informasi Akun</h3>
                <p className="text-xs text-gray-500 mb-6">Email dan username tidak dapat diubah.</p>
                <form onSubmit={submitProfile} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <InputLabel htmlFor="name" value="Nama Lengkap" />
                            <TextInput id="name" className="mt-1.5 block w-full" value={profileData.name} onChange={(e) => setProfileData('name', e.target.value)} required />
                            <InputError className="mt-2" message={profileErrors.name} />
                        </div>
                        <div>
                            <InputLabel htmlFor="email" value="Email" />
                            <TextInput id="email" type="email" className="mt-1.5 block w-full" value={user.email} disabled readOnly />
                            <p className="mt-1 text-xs text-gray-400">Email tidak dapat diubah</p>
                        </div>
                        <div>
                            <InputLabel htmlFor="username" value="Username" />
                            <TextInput id="username" className="mt-1.5 block w-full" value={user.username || ''} disabled readOnly />
                            <p className="mt-1 text-xs text-gray-400">Username tidak dapat diubah</p>
                        </div>
                    </div>
                    <hr className="border-gray-100" />
                    <h4 className="text-sm font-semibold text-gray-900">Lokasi</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="relative" ref={provinceRef}>
                            <InputLabel htmlFor="province" value="Provinsi" />
                            <div className="mt-1.5 relative">
                                <input id="province" type="text" value={profileData.province}
                                    onChange={(e) => { setProfileData('province', e.target.value); setSearchProvince(e.target.value); setShowProvinceDropdown(true); }}
                                    onFocus={() => setShowProvinceDropdown(true)} placeholder="Pilih provinsi..."
                                    className="w-full rounded-xl border-gray-200 bg-gray-50 focus:border-cyan-600 focus:ring-cyan-600 focus:bg-white transition-all px-4 py-2.5 text-sm" />
                                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                            {showProvinceDropdown && (
                                <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-white rounded-xl border border-gray-200 max-h-48 overflow-y-auto">
                                    {filteredProvinces.map((p) => (
                                        <button key={p.id} type="button" onClick={() => { setProfileData('province', p.name); setProfileData('city', ''); setSearchProvince(''); setShowProvinceDropdown(false); }}
                                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-cyan-50 transition-colors ${profileData.province === p.name ? 'bg-cyan-50 text-cyan-800 font-medium' : 'text-gray-700'}`}>{p.name}</button>
                                    ))}
                                </div>
                            )}
                            <InputError className="mt-2" message={profileErrors.province} />
                        </div>
                        <div className="relative" ref={cityRef}>
                            <InputLabel htmlFor="city" value="Kabupaten / Kota" />
                            <div className="mt-1.5 relative">
                                <input id="city" type="text" value={profileData.city}
                                    onChange={(e) => { setProfileData('city', e.target.value); setSearchCity(e.target.value); setShowCityDropdown(true); }}
                                    onFocus={() => { if (profileData.province) setShowCityDropdown(true); }}
                                    placeholder={profileData.province ? "Pilih kabupaten/kota..." : "Pilih provinsi dulu"} disabled={!profileData.province}
                                    className="w-full rounded-xl border-gray-200 bg-gray-50 focus:border-cyan-600 focus:ring-cyan-600 focus:bg-white transition-all px-4 py-2.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed" />
                            </div>
                            {showCityDropdown && filteredCities.length > 0 && (
                                <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-white rounded-xl border border-gray-200 max-h-48 overflow-y-auto">
                                    {filteredCities.map((c) => (
                                        <button key={c.id} type="button" onClick={() => { setProfileData('city', c.name); setSearchCity(''); setShowCityDropdown(false); }}
                                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-cyan-50 transition-colors ${profileData.city === c.name ? 'bg-cyan-50 text-cyan-800 font-medium' : 'text-gray-700'}`}>{c.name}</button>
                                    ))}
                                </div>
                            )}
                            <InputError className="mt-2" message={profileErrors.city} />
                        </div>
                    </div>
                    <div>
                        <InputLabel htmlFor="address" value="Alamat Lengkap" />
                        <textarea id="address" rows={3} value={profileData.address} onChange={(e) => setProfileData('address', e.target.value)}
                            placeholder="Jl. Contoh No. 123, RT/RW 001/002, Kelurahan/Desa, Kecamatan"
                            className="mt-1.5 block w-full rounded-xl border-gray-200 bg-gray-50 focus:border-cyan-600 focus:ring-cyan-600 focus:bg-white transition-all px-4 py-2.5 text-sm resize-none" />
                        <InputError className="mt-2" message={profileErrors.address} />
                    </div>
                    <hr className="border-gray-100" />
                    <h4 className="text-sm font-semibold text-gray-900">Bio</h4>
                    <div>
                        <InputLabel htmlFor="bio" value="Tentang Saya" />
                        <textarea id="bio" rows={3} value={profileData.bio} onChange={(e) => setProfileData('bio', e.target.value)}
                            placeholder="Ceritakan sedikit tentang dirimu..."
                            className="mt-1.5 block w-full rounded-xl border-gray-200 bg-gray-50 focus:border-cyan-600 focus:ring-cyan-600 focus:bg-white transition-all px-4 py-2.5 text-sm resize-none" />
                        <InputError className="mt-2" message={profileErrors.bio} />
                    </div>
                    <hr className="border-gray-100" />
                    <h4 className="text-sm font-semibold text-gray-900">Kontak</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <InputLabel htmlFor="phone" value="Nomor Telepon 1" />
                            <TextInput id="phone" type="tel" className="mt-1.5 block w-full" value={profileData.phone} onChange={(e) => setProfileData('phone', e.target.value)} placeholder="081234567890" />
                            <InputError className="mt-2" message={profileErrors.phone} />
                        </div>
                        <div>
                            <InputLabel htmlFor="phone_2" value="Nomor Telepon 2 (opsional)" />
                            <TextInput id="phone_2" type="tel" className="mt-1.5 block w-full" value={profileData.phone_2} onChange={(e) => setProfileData('phone_2', e.target.value)} placeholder="087654321098" />
                            <InputError className="mt-2" message={profileErrors.phone_2} />
                        </div>
                    </div>
                    <p className="mt-3 text-xs text-gray-400 flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                        Gunakan nomor telepon yang terdaftar di <span className="font-medium">WhatsApp</span> agar pembeli mudah menghubungi Anda.
                    </p>
                    <div className="flex items-center gap-4 pt-2">
                        <PrimaryButton disabled={profileProcessing}>{profileProcessing ? 'Menyimpan...' : 'Simpan Profil'}</PrimaryButton>
                        <Transition show={profileSuccess} enter="transition ease-in-out" enterFrom="opacity-0" leave="transition ease-in-out" leaveTo="opacity-0">
                            <p className="text-sm text-green-600 font-medium">Tersimpan.</p>
                        </Transition>
                    </div>
                </form>
            </div>

            {!isGoogleUser && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Ubah Password</h3>
                    <p className="text-xs text-gray-500 mb-6">Pastikan password baru minimal 8 karakter.</p>
                    <form onSubmit={submitPassword} className="space-y-5 max-w-md">
                        <div>
                            <InputLabel htmlFor="current_password" value="Password Saat Ini" />
                            <PasswordInput id="current_password" className="mt-1.5 block w-full" value={pwData.current_password} onChange={(e) => setPwData('current_password', e.target.value)} autoComplete="current-password" />
                            <InputError className="mt-2" message={pwErrors.current_password} />
                        </div>
                        <div>
                            <InputLabel htmlFor="password" value="Password Baru" />
                            <PasswordInput id="password" className="mt-1.5 block w-full" value={pwData.password} onChange={(e) => setPwData('password', e.target.value)} autoComplete="new-password" />
                            <InputError className="mt-2" message={pwErrors.password} />
                        </div>
                        <div>
                            <InputLabel htmlFor="password_confirmation" value="Konfirmasi Password Baru" />
                            <PasswordInput id="password_confirmation" className="mt-1.5 block w-full" value={pwData.password_confirmation} onChange={(e) => setPwData('password_confirmation', e.target.value)} autoComplete="new-password" />
                            <InputError className="mt-2" message={pwErrors.password_confirmation} />
                        </div>
                        <div className="flex items-center gap-4">
                            <PrimaryButton disabled={pwProcessing}>{pwProcessing ? 'Menyimpan...' : 'Ubah Password'}</PrimaryButton>
                            <Transition show={pwSuccess} enter="transition ease-in-out" enterFrom="opacity-0" leave="transition ease-in-out" leaveTo="opacity-0">
                                <p className="text-sm text-green-600 font-medium">Tersimpan.</p>
                            </Transition>
                        </div>
                    </form>
                </div>
            )}

            {isGoogleUser && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-50 to-teal-50 flex items-center justify-center shrink-0">
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-gray-900">Akun Google</h3>
                            <p className="text-xs text-gray-500 mt-1">Kamu masuk menggunakan akun Google. Fitur ubah password tidak tersedia.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
