import AdminLayout from '@/Layouts/AdminLayout';
import { Listing, PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { storageUrl } from '@/utils';

interface AdsStats {
    total: number;
    active: number;
    pending_moderation: number;
    sold: number;
}

interface AdsPageProps extends Record<string, unknown> {
    listings: {
        data: (Listing & { user: { id: number; name: string; email: string; avatar?: string; username?: string } })[];
        current_page: number;
        last_page: number;
        total: number;
        from: number;
        to: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    stats: AdsStats;
    filters: { search?: string; status?: string; moderation?: string };
}

function StatCard({ label, value, icon, color }: { label: string; value: number | string; icon: string; color: string }) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-all">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                </svg>
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
        </div>
    );
}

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

function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
    return (
        <div className="relative">
            <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full sm:w-64 pl-9 pr-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/50 transition-all"
            />
        </div>
    );
}

const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price);
};

export default function AdminAds({ listings, stats, filters }: PageProps<AdsPageProps>) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [moderationFilter, setModerationFilter] = useState(filters.moderation || '');
    const debounceRef = useRef<ReturnType<typeof setTimeout>>();
    const initialMount = useRef(true);

    const doSearch = useRef((params: Record<string, string | undefined>) => {
        router.get(route('admin.ads'), params, { preserveState: true, replace: true });
    }).current;

    // Debounced live search on search text change (min 3 chars)
    // Skip on initial mount so pagination navigation doesn't get overridden
    useEffect(() => {
        if (initialMount.current) {
            initialMount.current = false;
            return;
        }

        if (debounceRef.current) clearTimeout(debounceRef.current);

        if (search.length >= 3 || search.length === 0) {
            debounceRef.current = setTimeout(() => {
                doSearch({
                    search: search || undefined,
                    status: statusFilter || undefined,
                    moderation: moderationFilter || undefined,
                });
            }, 350);
        }

        return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
    }, [search]);

    // Immediate search on filter change
    const handleFilterChange = () => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        doSearch({
            search: search || undefined,
            status: statusFilter || undefined,
            moderation: moderationFilter || undefined,
        });
    };

    const handleReset = () => {
        setSearch('');
        setStatusFilter('');
        setModerationFilter('');
        if (debounceRef.current) clearTimeout(debounceRef.current);
        router.get(route('admin.ads'), {}, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout>
            <Head title="Manage Ads" />

            <div className="p-4 sm:p-6 lg:p-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white">Ads</h1>
                    <p className="text-gray-500 mt-1 text-sm">Manage all listings on CashBekas</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <StatCard label="Total Listings" value={stats.total} color="bg-blue-600/10 text-blue-400" icon="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    <StatCard label="Active" value={stats.active} color="bg-green-600/10 text-green-400" icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <StatCard label="Pending Moderation" value={stats.pending_moderation} color="bg-amber-600/10 text-amber-400" icon="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    <StatCard label="Sold" value={stats.sold} color="bg-purple-600/10 text-purple-400" icon="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </div>

                {/* Filters */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <SearchInput value={search} onChange={setSearch} placeholder="Search title or ID (CB-...)..." />
                        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setTimeout(handleFilterChange, 0); }} className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40">
                            <option value="">All Statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="pending">Pending</option>
                            <option value="sold">Sold</option>
                            <option value="draft">Draft</option>
                            <option value="rejected">Rejected</option>
                        </select>
                        <select value={moderationFilter} onChange={(e) => { setModerationFilter(e.target.value); setTimeout(handleFilterChange, 0); }} className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40">
                            <option value="">All Moderation</option>
                            <option value="pending">Pending Review</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                        {(search || statusFilter || moderationFilter) && (
                            <button onClick={handleReset} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-400 text-sm font-medium rounded-xl transition-colors">Reset</button>
                        )}
                    </div>
                </div>

                {/* Table */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-800">
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Ad</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Seller</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                                    <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {listings.data.length === 0 ? (
                                    <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-gray-500">No ads found</td></tr>
                                ) : (
                                    listings.data.map((listing) => (
                                        <tr key={listing.id} className="hover:bg-gray-800/50 transition-colors">
                                            <td className="px-5 py-3">
                                                <Link href={route('admin.ads.detail', listing.slug)} className="flex items-center gap-3">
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
                                                    <span className="text-sm font-medium text-gray-200 hover:text-cyan-400 transition-colors max-w-[180px] truncate block">{listing.title}</span>
                                                </Link>
                                            </td>
                                            <td className="px-5 py-3">
                                                <Link href={route('admin.users.detail', listing.user.username!)} className="text-sm text-gray-400 hover:text-cyan-400 transition-colors">
                                                    {listing.user?.name || '-'}
                                                </Link>
                                            </td>
                                            <td className="px-5 py-3 text-sm text-gray-200 font-medium">{formatPrice(listing.price)}</td>
                                            <td className="px-5 py-3"><StatusBadge status={listing.status} /></td>
                                            <td className="px-5 py-3 text-right text-sm text-gray-400">{listing.views_count?.toLocaleString('id-ID')}</td>
                                            <td className="px-5 py-3 text-right text-sm text-gray-500 whitespace-nowrap">
                                                {listing.created_at ? new Date(listing.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {listings.last_page > 1 && (
                        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-800">
                            <span className="text-sm text-gray-500">Showing {listings.from}-{listings.to} of {listings.total}</span>
                            <div className="flex gap-1">
                                {listings.links.map((link, i) => {
                                    if (!link.url) return <span key={i} className="px-2.5 py-1 text-sm text-gray-600 cursor-default" dangerouslySetInnerHTML={{ __html: link.label }} />;
                                    return <Link key={i} href={link.url} className={`px-2.5 py-1 text-sm rounded-lg transition-colors ${link.active ? 'bg-cyan-600/20 text-cyan-400 font-medium' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`} dangerouslySetInnerHTML={{ __html: link.label }} />;
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
