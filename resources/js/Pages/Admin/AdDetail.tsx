import AdminLayout from '@/Layouts/AdminLayout';
import { ListingDetail, PageProps } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { storageUrl } from '@/utils';
import { useState } from 'react';
interface AdDetailPageProps extends Record<string, unknown> {
    listing: ListingDetail;
    flash?: { success?: string };
}

const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(price);
};

function StatusBadge({ status }: { status: string }) {
    const c: Record<string, { label: string; style: string }> = {
        active: { label: 'Active', style: 'bg-green-600/10 text-green-400' },
        inactive: { label: 'Inactive', style: 'bg-gray-600/10 text-gray-400' },
        pending: { label: 'Pending', style: 'bg-amber-600/10 text-amber-400' },
        sold: { label: 'Sold', style: 'bg-purple-600/10 text-purple-400' },
        draft: { label: 'Draft', style: 'bg-gray-700/50 text-gray-500' },
        rejected: { label: 'Rejected', style: 'bg-red-600/10 text-red-400' },
    };
    const s = c[status] || { label: status, style: 'bg-gray-700/50 text-gray-500' };
    return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.style}`}>{s.label}</span>;
}

function ModerationBadge({ status }: { status?: string }) {
    const c: Record<string, { label: string; style: string }> = {
        approved: { label: 'Approved', style: 'bg-green-600/10 text-green-400' },
        pending: { label: 'Pending Review', style: 'bg-amber-600/10 text-amber-400' },
        rejected: { label: 'Rejected', style: 'bg-red-600/10 text-red-400' },
    };
    const s = c[status || ''] || { label: status || '-', style: 'bg-gray-700/50 text-gray-500' };
    return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.style}`}>{s.label}</span>;
}

export default function AdminAdDetail({ listing }: PageProps<AdDetailPageProps>) {
    const [modStatus, setModStatus] = useState(listing.moderation_status || 'pending');
    const [adStatus, setAdStatus] = useState(listing.status);
    const [modNote, setModNote] = useState(listing.moderation_note || '');
    const [saving, setSaving] = useState(false);

    const handleModerate = () => {
        setSaving(true);
        router.post(route('admin.ads.moderate', listing.slug), {
            moderation_status: modStatus,
            moderation_note: modNote || null,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);

            },
            onError: () => setSaving(false),
        });
    };

    const handleStatusChange = (status: string) => {
        setSaving(true);
        router.post(route('admin.ads.status', listing.slug), { status }, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);
                setAdStatus(status);

            },
            onError: () => setSaving(false),
        });
    };

    return (
        <AdminLayout>
            <Head title={`Ad: ${listing.title}`} />

            <div className="p-4 sm:p-6 lg:p-8">
                <Link
                    href={route('admin.ads')}
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition-colors mb-6"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Ads
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Images */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                            {listing.images && listing.images.length > 0 ? (
                                <div className="grid grid-cols-2 gap-1">
                                    {listing.images.slice(0, 4).map((img, i) => (
                                        <div key={i} className={`${i === 0 ? 'col-span-2' : ''} aspect-video bg-gray-800 overflow-hidden`}>
                                            <img src={storageUrl(img.path)} alt={img.alt_text || ''} className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="aspect-video bg-gray-800 flex items-center justify-center">
                                    <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                            )}
                        </div>

                        {/* Detail Info */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h1 className="text-xl font-bold text-white">{listing.title}</h1>
                                    <p className="text-lg font-semibold text-cyan-400 mt-1">{formatPrice(listing.price)}</p>
                                </div>
                                <div className="flex gap-2">
                                    <StatusBadge status={listing.status} />
                                    <ModerationBadge status={listing.moderation_status} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                                <div><p className="text-xs text-gray-500">Category</p><p className="text-sm text-gray-300 mt-0.5">{listing.category?.name || '-'}</p></div>
                                <div><p className="text-xs text-gray-500">Condition</p><p className="text-sm text-gray-300 mt-0.5 capitalize">{listing.condition}</p></div>
                                <div><p className="text-xs text-gray-500">Views</p><p className="text-sm text-gray-300 mt-0.5">{listing.views_count?.toLocaleString('id-ID')}</p></div>
                                <div><p className="text-xs text-gray-500">Negotiable</p><p className="text-sm text-gray-300 mt-0.5">{listing.is_negotiable ? 'Yes' : 'No'}</p></div>
                            </div>
                            <div><p className="text-xs text-gray-500 mb-1">Location</p><p className="text-sm text-gray-300">{listing.location || '-'}</p></div>
                        </div>

                        {/* Description */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                            <h2 className="text-sm font-semibold text-white mb-3">Description</h2>
                            <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-wrap">{listing.description}</p>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Seller Info */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                            <h2 className="text-sm font-semibold text-white mb-4">Seller</h2>
                            <Link
                                href={route('admin.users.detail', listing.user.username!)}
                                className="flex items-center gap-3 hover:bg-gray-800 rounded-xl p-2 -mx-2 transition-colors"
                            >
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-teal-700 flex items-center justify-center overflow-hidden shrink-0">
                                    {listing.user.avatar ? (
                                        <img src={listing.user.avatar.startsWith('http') ? listing.user.avatar : `/storage/${listing.user.avatar}`} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-sm font-bold text-white">{listing.user.name.charAt(0).toUpperCase()}</span>
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-gray-200 truncate">@{listing.user.username}</p>
                                    <p className="text-xs text-gray-500">{listing.user.name} · {listing.user.listings_count} iklan</p>
                                </div>
                            </Link>
                        </div>

                        {/* Quick Status Actions */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                            <h2 className="text-sm font-semibold text-white mb-3">Change Status</h2>
                            <div className="flex flex-wrap gap-2">
                                {['active', 'inactive', 'sold', 'draft'].map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => handleStatusChange(s)}
                                        disabled={saving || s === adStatus}
                                        className={`px-3 py-1.5 text-xs font-medium rounded-xl transition-all ${
                                            s === adStatus
                                                ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-800/30'
                                                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 border border-gray-700'
                                        } disabled:opacity-50`}
                                    >
                                        {s === 'active' ? 'Active' : s === 'inactive' ? 'Inactive' : s === 'sold' ? 'Sold' : 'Draft'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Moderation Form */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                            <h2 className="text-sm font-semibold text-white mb-4">Moderation</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1.5">Moderation Status</label>
                                    <select
                                        value={modStatus}
                                        onChange={(e) => setModStatus(e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                    >
                                        <option value="pending">Pending Review</option>
                                        <option value="approved">Approve</option>
                                        <option value="rejected">Reject</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1.5">Moderation Note</label>
                                    <textarea
                                        value={modNote}
                                        onChange={(e) => setModNote(e.target.value)}
                                        rows={3}
                                        placeholder="Rejection reason / note for seller..."
                                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-none"
                                    />
                                </div>
                                <button
                                    onClick={handleModerate}
                                    disabled={saving}
                                    className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded-xl transition-colors"
                                >
                                    {saving ? 'Saving...' : 'Save Moderation'}
                                </button>
                            </div>
                        </div>

                        {/* Info */}
                        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                            <h2 className="text-sm font-semibold text-white mb-3">Information</h2>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Slug</span>
                                    <span className="text-gray-400 text-xs font-mono truncate ml-2">{listing.slug}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Created</span>
                                    <span className="text-gray-300">{listing.created_at ? new Date(listing.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
