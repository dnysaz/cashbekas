import AdminLayout from '@/Layouts/AdminLayout';
import { Listing, PageProps, User } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { storageUrl } from '@/utils';
import { useState } from 'react';
interface UserDetailPageProps extends Record<string, unknown> {
    userData: User & { listings_count: number; favorites_count: number; credit_balance: number };
    listings: Listing[];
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

export default function AdminUserDetail({ userData, listings }: PageProps<UserDetailPageProps>) {
    const [banReason, setBanReason] = useState('');
    const [showBanForm, setShowBanForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [userStatus, setUserStatus] = useState(userData.status || 'active');
    const [showCreditForm, setShowCreditForm] = useState(false);
    const [creditValue, setCreditValue] = useState(String(userData.credit_balance ?? 5));
    const [savingCredit, setSavingCredit] = useState(false);
    const [localCreditBalance, setLocalCreditBalance] = useState(userData.credit_balance ?? 5);

    const handleBan = () => {
        setSaving(true);
        router.post(route('admin.users.status', userData.username), {
            status: 'banned',
            ban_reason: banReason || null,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);
                setUserStatus('banned');
                setShowBanForm(false);

            },
            onError: () => setSaving(false),
        });
    };

    const handleSaveCredits = () => {
        const val = parseInt(creditValue, 10);
        if (isNaN(val) || val < 0) return;
        setSavingCredit(true);
        router.post(route('admin.users.credits', userData.username), {
            credit_balance: val,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSavingCredit(false);
                setLocalCreditBalance(val);
                setShowCreditForm(false);

            },
            onError: () => setSavingCredit(false),
        });
    };

    const handleActivate = () => {
        setSaving(true);
        router.post(route('admin.users.status', userData.username), { status: 'active' }, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);
                setUserStatus('active');

            },
            onError: () => setSaving(false),
        });
    };

    const isBanned = userStatus === 'banned';

    return (
        <AdminLayout>
            <Head title={`User: ${userData.name}`} />

            <div className="p-4 sm:p-6 lg:p-8">
                <Link
                    href={route('admin.users')}
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition-colors mb-6"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Users
                </Link>

                {/* User Info Card */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-600 to-teal-700 flex items-center justify-center overflow-hidden shrink-0">
                            {userData.avatar ? (
                                <img src={userData.avatar.startsWith('http') ? userData.avatar : `/storage/${userData.avatar}`} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-2xl font-bold text-white">{userData.name.charAt(0).toUpperCase()}</span>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <h1 className="text-xl font-bold text-white">{userData.name}</h1>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                    userData.role === 'admin' ? 'bg-cyan-600/10 text-cyan-400' : 'bg-gray-700/50 text-gray-400'
                                }`}>
                                    {userData.role === 'admin' ? 'Admin' : 'User'}
                                </span>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                    isBanned ? 'bg-red-600/10 text-red-400' : 'bg-green-600/10 text-green-400'
                                }`}>
                                    {isBanned ? 'Banned' : 'Active'}
                                </span>
                            </div>
                            <p className="text-sm text-gray-400">@{userData.username} &middot; {userData.email}</p>
                            {userData.phone && <p className="text-sm text-gray-500 mt-0.5">{userData.phone}</p>}
                        </div>
                        <div className="grid grid-cols-3 gap-3 text-center">
                            <div className="bg-gray-800 rounded-xl px-3 py-3">
                                <p className="text-lg font-bold text-white">{userData.listings_count}</p>
                                <p className="text-xs text-gray-500">Listings</p>
                            </div>
                            <div className="bg-gray-800 rounded-xl px-3 py-3">
                                <p className="text-lg font-bold text-white">{userData.favorites_count}</p>
                                <p className="text-xs text-gray-500">Favorites</p>
                            </div>
                            <div className="bg-gray-800 rounded-xl px-3 py-3 relative group">
                                <p className="text-lg font-bold text-cyan-400">{localCreditBalance}</p>
                                <p className="text-xs text-gray-500">Kredit</p>
                                <button
                                    onClick={() => { setCreditValue(String(localCreditBalance)); setShowCreditForm(true); }}
                                    className="absolute -top-1 -right-1 w-5 h-5 bg-gray-700 hover:bg-cyan-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                                    title="Ubah kredit"
                                >
                                    <svg className="w-3 h-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                </button>

                                {showCreditForm && (
                                    <div className="absolute top-full right-0 mt-2 w-56 bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-xl z-50 text-left" onClick={(e) => e.stopPropagation()}>
                                        <p className="text-xs text-gray-500 mb-2 font-medium">Ubah Kredit User</p>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                min={0}
                                                value={creditValue}
                                                onChange={(e) => setCreditValue(e.target.value)}
                                                className="w-full px-3 py-1.5 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                                autoFocus
                                            />
                                        </div>
                                        <div className="flex gap-2 mt-3">
                                            <button
                                                onClick={handleSaveCredits}
                                                disabled={savingCredit}
                                                className="flex-1 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                                            >
                                                {savingCredit ? '...' : 'Simpan'}
                                            </button>
                                            <button
                                                onClick={() => setShowCreditForm(false)}
                                                className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-400 text-xs font-medium rounded-lg transition-colors"
                                            >
                                                Batal
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Ban/Activate Actions */}
                    <div className="mt-5 pt-5 border-t border-gray-800">
                        {isBanned ? (
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-red-400 font-medium">This user is banned</p>
                                    {userData.ban_reason && (
                                        <p className="text-xs text-gray-500 mt-1">Reason: {userData.ban_reason}</p>
                                    )}
                                </div>
                                <button
                                    onClick={handleActivate}
                                    disabled={saving}
                                    className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50"
                                >
                                    {saving ? '...' : 'Activate User'}
                                </button>
                            </div>
                        ) : (
                            <div>
                                {!showBanForm ? (
                                    <button
                                        onClick={() => setShowBanForm(true)}
                                        className="px-4 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 text-sm font-medium rounded-xl border border-red-800/30 transition-all"
                                    >
                                        <svg className="w-4 h-4 inline mr-1.5 -mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                        </svg>
                                        Ban User
                                    </button>
                                ) : (
                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1.5">Ban Reason</label>
                                            <textarea
                                                value={banReason}
                                                onChange={(e) => setBanReason(e.target.value)}
                                                rows={3}
                                                placeholder="Reason for ban..."
                                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500/40 resize-none"
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={handleBan}
                                                disabled={saving}
                                                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50"
                                            >
                                                {saving ? '...' : 'Confirm Ban'}
                                            </button>
                                            <button
                                                onClick={() => setShowBanForm(false)}
                                                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-400 text-sm font-medium rounded-xl transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* User Details Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-gray-800">
                        <div><p className="text-xs text-gray-500">Username</p><p className="text-sm text-gray-300 mt-0.5">{userData.username || '-'}</p></div>
                        <div><p className="text-xs text-gray-500">Location</p><p className="text-sm text-gray-300 mt-0.5">{userData.city ? `${userData.city}, ${userData.province || ''}` : (userData.location || '-')}</p></div>
                        <div><p className="text-xs text-gray-500">Email Verified</p><p className="text-sm text-gray-300 mt-0.5">{userData.email_verified_at ? 'Yes' : 'No'}</p></div>
                        <div><p className="text-xs text-gray-500">Joined</p><p className="text-sm text-gray-300 mt-0.5">{userData.member_since || '-'}</p></div>
                    </div>
                </div>

                {/* User's Listings */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
                        <h2 className="text-sm font-semibold text-white">{userData.name}'s Listings ({listings.length})</h2>
                    </div>
                    {listings.length === 0 ? (
                        <div className="px-5 py-8 text-center text-sm text-gray-500">This user has no listings yet</div>
                    ) : (
                        <div className="divide-y divide-gray-800">
                            {listings.map((listing) => (
                                <Link
                                    key={listing.id}
                                    href={route('admin.ads.detail', listing.slug)}
                                    className="flex items-center gap-3 px-5 py-3 hover:bg-gray-800/50 transition-colors"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-gray-800 overflow-hidden shrink-0">
                                        {listing.primary_image ? (
                                            <img src={storageUrl(listing.primary_image.thumbnail_path || listing.primary_image.path)} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-200 truncate">{listing.title}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{formatPrice(listing.price)}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                        listing.status === 'active' ? 'bg-green-600/10 text-green-400' :
                                        listing.status === 'pending' ? 'bg-amber-600/10 text-amber-400' :
                                        listing.status === 'sold' ? 'bg-gray-600/10 text-gray-400' :
                                        'bg-gray-600/10 text-gray-500'
                                    }`}>
                                        {listing.status === 'active' ? 'Active' :
                                         listing.status === 'pending' ? 'Pending' :
                                         listing.status === 'sold' ? 'Sold' : listing.status}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
