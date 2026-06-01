import AdminLayout from '@/Layouts/AdminLayout';
import { PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useEffect, useRef, useState } from 'react';
import { storageUrl } from '@/utils';

interface ChartData {
    labels: string[];
    users: number[];
    listings: number[];
    revenue: number[];
}

interface AdminStats {
    total_users: number;
    total_listings: number;
    total_views: number;
    total_revenue: number;
    pending_count: number;
    chart_data: ChartData;
}

interface PendingListing {
    id: number;
    title: string;
    slug: string;
    seller_name: string;
    seller_username: string;
    created_at: string;
}

interface PendingListingPreview {
    id: number;
    title: string;
    slug: string;
    description: string;
    price: number;
    condition: string;
    location: string;
    city: string;
    province: string;
    is_negotiable: boolean;
    views_count: number;
    created_at: string;
    category: { id: number; name: string } | null;
    user: { id: number; name: string; username: string; avatar: string | null } | null;
    primary_image: { id: number; thumbnail_path: string; path: string } | null;
    images: { id: number; thumbnail_path: string; path: string }[];
}

interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    from: number;
    to: number;
    links: { url: string | null; label: string; active: boolean }[];
}

interface AdminDashboardProps extends Record<string, unknown> {
    stats: AdminStats;
    pendingListings: PaginatedData<PendingListing>;
}

function playNotificationSound() {
    try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        gain.gain.value = 0.2;
        osc.frequency.value = 660;
        osc.start();
        setTimeout(() => { osc.frequency.value = 880; }, 120);
        setTimeout(() => { osc.stop(); ctx.close(); }, 300);
    } catch {
        // audio not supported
    }
}

function StatCard({ label, value, icon, color }: { label: string; value: number | string; icon: string; color: string }) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                    </svg>
                </div>
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
        </div>
    );
}

function ChartCard({ title, data, color }: { title: string; data: { label: string; value: number }[]; color: string }) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-all col-span-2 lg:col-span-1">
            <h3 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">{title}</h3>
            <ResponsiveContainer width="100%" height={220}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8, color: '#f3f4f6' }}
                        labelStyle={{ color: '#9ca3af' }}
                    />
                    <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: color }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

function ListingPreviewModal({ listing, onClose, onModerate, moderating }: {
    listing: PendingListingPreview | null;
    onClose: () => void;
    onModerate: (slug: string, status: 'approved' | 'rejected', reason?: string) => void;
    moderating: boolean;
}) {
    const [showRejectForm, setShowRejectForm] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [currentImgIdx, setCurrentImgIdx] = useState(0);

    if (!listing) return null;

    const formatPrice = (price: number) =>
        new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price);

    const conditionLabels: Record<string, string> = { new: 'New', like_new: 'Like New', good: 'Good', fair: 'Fair', damaged: 'Damaged' };

    const images = listing.images || [];
    const currentImage = images[currentImgIdx] || null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/70" />
            <div className="relative bg-gray-900 border border-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-colors z-10">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>

                <div className="flex flex-col lg:flex-row">
                    {/* Left: Image Gallery */}
                    <div className="lg:w-3/5 p-4">
                        {currentImage ? (
                            <div className="relative">
                                <img src={storageUrl(currentImage.path)} alt="" className="w-full h-80 object-contain rounded-xl bg-gray-800" />
                                {images.length > 1 && (
                                    <div className="flex gap-1.5 mt-3 justify-center">
                                        {images.map((img: any, i: number) => (
                                            <button key={img.id} onClick={() => setCurrentImgIdx(i)}
                                                className={`w-14 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-colors ${i === currentImgIdx ? 'border-cyan-400' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                                                <img src={storageUrl(img.thumbnail_path || img.path)} alt="" className="w-full h-full object-cover" />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="w-full h-80 flex items-center justify-center rounded-xl bg-gray-800 text-gray-600">
                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                        )}
                    </div>

                    {/* Right: Details + Actions */}
                    <div className="lg:w-2/5 p-4 flex flex-col">
                        <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-white mb-1 truncate">{listing.title}</h3>
                            <p className="text-2xl font-bold text-cyan-400 mb-4">{formatPrice(listing.price)}</p>

                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between"><span className="text-gray-500">Category</span><span className="text-gray-200">{listing.category?.name || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Condition</span><span className="text-gray-200">{conditionLabels[listing.condition] || listing.condition}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Location</span><span className="text-gray-200">{[listing.city, listing.province].filter(Boolean).join(', ')}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Seller</span><span className="text-gray-200">{listing.user?.name || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Created</span><span className="text-gray-200">{listing.created_at}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Views</span><span className="text-gray-200">{listing.views_count?.toLocaleString('id-ID')}</span></div>
                                {listing.is_negotiable && <div className="flex justify-between"><span className="text-gray-500">Negotiable</span><span className="text-green-400">Yes</span></div>}
                            </div>

                            <div className="mt-4">
                                <p className="text-xs text-gray-500 mb-1">Description</p>
                                <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap line-clamp-4">{listing.description}</p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-4 pt-4 border-t border-gray-800">
                            {showRejectForm ? (
                                <div className="space-y-2">
                                    <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
                                        placeholder="Reason for rejection..."
                                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500/40 resize-none"
                                        rows={3}
                                    />
                                    <div className="flex gap-2">
                                        <button onClick={() => { onModerate(listing.slug, 'rejected', rejectReason); setShowRejectForm(false); setRejectReason(''); }}
                                            disabled={moderating}
                                            className="flex-1 px-4 py-2 bg-red-600/20 text-red-400 text-sm font-medium rounded-lg hover:bg-red-600/30 transition-colors disabled:opacity-50">
                                            {moderating ? 'Processing...' : 'Confirm Reject'}
                                        </button>
                                        <button onClick={() => { setShowRejectForm(false); setRejectReason(''); }}
                                            className="px-4 py-2 bg-gray-800 text-gray-400 text-sm font-medium rounded-lg hover:text-gray-200 transition-colors">
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <button onClick={() => onModerate(listing.slug, 'approved')}
                                        disabled={moderating}
                                        className="flex-1 px-4 py-2 bg-green-600/20 text-green-400 text-sm font-medium rounded-lg hover:bg-green-600/30 transition-colors disabled:opacity-50">
                                        {moderating ? 'Processing...' : 'Approve'}
                                    </button>
                                    <button onClick={() => setShowRejectForm(true)}
                                        className="flex-1 px-4 py-2 bg-red-600/20 text-red-400 text-sm font-medium rounded-lg hover:bg-red-600/30 transition-colors">
                                        Reject
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function AdminDashboard({ stats: initialStats, pendingListings: initialPending }: PageProps<AdminDashboardProps>) {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(price);
    };

    const [stats, setStats] = useState(initialStats);
    const [pendingListings, setPendingListings] = useState(initialPending);
    const prevCountRef = useRef(initialStats.pending_count);
    const [newAlert, setNewAlert] = useState(false);

    // Poll stats every 15s for pending_count changes
    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const res = await fetch(route('admin.stats'));
                const data: AdminStats = await res.json();
                setStats(data);
                if (data.pending_count > prevCountRef.current) {
                    setNewAlert(true);
                    playNotificationSound();
                }
                prevCountRef.current = data.pending_count;
            } catch {
                // ignore
            }
        }, 15000);
        return () => clearInterval(interval);
    }, []);

    // Auto-refresh table every 30s so new listings appear
    useEffect(() => {
        const interval = setInterval(() => {
            router.reload();
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    // Listen for Inertia page updates to sync pendingListings
    useEffect(() => {
        setPendingListings(initialPending);
    }, [initialPending]);

    // Dismiss alert after 20s
    useEffect(() => {
        if (!newAlert) return;
        const t = setTimeout(() => setNewAlert(false), 20000);
        return () => clearTimeout(t);
    }, [newAlert]);

    const chartLabels = stats.chart_data.labels.map((d) => {
        const parts = d.split('-');
        return `${parts[2]}/${parts[1]}`;
    });

    const userChartData = chartLabels.map((label, i) => ({ label, value: stats.chart_data.users[i] }));
    const listingChartData = chartLabels.map((label, i) => ({ label, value: stats.chart_data.listings[i] }));
    const revenueChartData = chartLabels.map((label, i) => ({ label, value: stats.chart_data.revenue[i] }));

    const [moderating, setModerating] = useState<number | null>(null);
    const [previewSlug, setPreviewSlug] = useState<string | null>(null);
    const [previewData, setPreviewData] = useState<any>(null);
    const [previewLoading, setPreviewLoading] = useState(false);

    const openPreview = async (slug: string) => {
        setPreviewSlug(slug);
        setPreviewLoading(true);
        setPreviewData(null);
        try {
            const res = await fetch(route('admin.ads.preview', slug));
            const data = await res.json();
            setPreviewData(data);
        } catch {
            // ignore
        }
        setPreviewLoading(false);
    };

    const handleModerate = (slug: string, status: 'approved' | 'rejected', reason?: string) => {
        setModerating(-1);
        router.post(route('admin.ads.moderate', slug), {
            moderation_status: status,
            moderation_note: reason || null,
        }, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => {
                setModerating(null);
                setPreviewSlug(null);
                setPreviewData(null);
                router.reload();
            },
        });
    };

    return (
        <AdminLayout>
            <Head title="Admin Dashboard" />

            <div className="p-4 sm:p-6 lg:p-8">
                {/* Page Title */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white">Dashboard</h1>
                    <p className="text-gray-500 mt-1 text-sm">CashBekas marketplace overview</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        label="Total Listings"
                        value={stats.total_listings}
                        color="bg-cyan-600/10 text-cyan-400"
                        icon="M4 6h16M4 10h16M4 14h16M4 18h16"
                    />
                    <StatCard
                        label="Total Users"
                        value={stats.total_users}
                        color="bg-blue-600/10 text-blue-400"
                        icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                    />
                    <StatCard
                        label="Revenue"
                        value={formatPrice(stats.total_revenue)}
                        color="bg-green-600/10 text-green-400"
                        icon="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                    <StatCard
                        label="Total Views"
                        value={stats.total_views.toLocaleString('id-ID')}
                        color="bg-purple-600/10 text-purple-400"
                        icon="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
                    <ChartCard
                        title="User Growth"
                        data={userChartData}
                        color="#3b82f6"
                    />
                    <ChartCard
                        title="New Listings"
                        data={listingChartData}
                        color="#06b6d4"
                    />
                    <ChartCard
                        title="Revenue"
                        data={revenueChartData}
                        color="#22c55e"
                    />
                </div>

                {/* Pending Moderation */}
                <div className="mt-8">
                    <div className="flex items-center gap-3 mb-4">
                        <h2 className="text-lg font-semibold text-white">Pending Moderation</h2>
                        {newAlert && (
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                            </span>
                        )}
                        <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">{stats.pending_count}</span>
                    </div>
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-800">
                                        <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-10">#</th>
                                        <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                        <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Seller</th>
                                        <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    {pendingListings.data.length === 0 ? (
                                        <tr><td colSpan={4} className="px-5 py-12 text-center text-sm text-gray-500">No listings pending moderation</td></tr>
                                    ) : (
                                        pendingListings.data.map((listing, idx) => {
                                            const rowNum = (pendingListings.current_page - 1) * 10 + idx + 1;
                                            return (
                                                <tr key={listing.id} className="hover:bg-gray-800/50 transition-colors">
                                                    <td className="px-5 py-3 text-sm text-gray-500">{rowNum}</td>
                                                    <td className="px-5 py-3">
                                                        <button onClick={() => openPreview(listing.slug)} className="text-sm font-medium text-gray-200 hover:text-cyan-400 transition-colors max-w-[200px] truncate block text-left">
                                                            {listing.title}
                                                        </button>
                                                    </td>
                                                    <td className="px-5 py-3">
                                                        <Link href={route('admin.users.detail', listing.seller_username)} className="text-sm text-gray-400 hover:text-cyan-400 transition-colors">
                                                            {listing.seller_name}
                                                        </Link>
                                                    </td>
                                                    <td className="px-5 py-3 text-sm text-gray-500 whitespace-nowrap">{listing.created_at}</td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {pendingListings.last_page > 1 && (
                            <div className="flex items-center justify-between px-5 py-3 border-t border-gray-800">
                                <span className="text-sm text-gray-500">{pendingListings.from}-{pendingListings.to} of {pendingListings.total}</span>
                                <div className="flex gap-1">
                                    {pendingListings.links.map((link, i) => {
                                        if (!link.url) return <span key={i} className="px-2.5 py-1 text-sm text-gray-600 cursor-default" dangerouslySetInnerHTML={{ __html: link.label }} />;
                                        return <Link key={i} href={link.url} className={`px-2.5 py-1 text-sm rounded-lg transition-colors ${link.active ? 'bg-cyan-600/20 text-cyan-400 font-medium' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`} dangerouslySetInnerHTML={{ __html: link.label }} />;
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Preview Modal */}
                {previewSlug && (
                    <ListingPreviewModal
                        listing={previewLoading ? null : previewData}
                        onClose={() => { setPreviewSlug(null); setPreviewData(null); }}
                        onModerate={handleModerate}
                        moderating={moderating !== null}
                    />
                )}
                {previewLoading && previewSlug && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/70" />
                        <div className="relative bg-gray-900 border border-gray-800 rounded-2xl p-8">
                            <div className="animate-spin w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full mx-auto" />
                            <p className="text-sm text-gray-400 mt-3">Loading...</p>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
