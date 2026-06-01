import AdminLayout from '@/Layouts/AdminLayout';
import { PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

interface Report {
    id: number;
    reason: string;
    description: string | null;
    status: string;
    admin_note: string | null;
    created_at: string;
    listing: {
        id: number;
        title: string;
        slug: string;
        listing_code: string;
    };
    user: {
        id: number;
        name: string;
        email: string;
        username: string;
        avatar: string | null;
    } | null;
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

interface ReportsPageProps extends Record<string, unknown> {
    reports: PaginatedData<Report>;
    stats: {
        total: number;
        pending: number;
        reviewed: number;
        dismissed: number;
    };
    filters: {
        status?: string;
        search?: string;
    };
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-all">
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
            <div className={`w-2 h-2 rounded-full mt-3 ${color}`} />
        </div>
    );
}

export default function ReportsPage({ reports, stats, filters }: PageProps<ReportsPageProps>) {
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [adminNote, setAdminNote] = useState('');
    const [processing, setProcessing] = useState<number | null>(null);
    const [search, setSearch] = useState(filters.search || '');
    const debounceRef = useRef<ReturnType<typeof setTimeout>>();
    const initialMount = useRef(true);

    const doSearch = useRef((params: Record<string, string | undefined>) => {
        router.get(route('admin.reports'), params, { preserveState: true, replace: true });
    }).current;

    // Debounced live search on search text change (min 3 chars)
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
                    status: filters.status || undefined,
                });
            }, 350);
        }

        return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
    }, [search]);

    const statusColors: Record<string, string> = {
        pending: 'bg-yellow-500/20 text-yellow-400',
        reviewed: 'bg-green-500/20 text-green-400',
        dismissed: 'bg-gray-500/20 text-gray-400',
    };

    const statusLabels: Record<string, string> = {
        pending: 'Pending',
        reviewed: 'Reviewed',
        dismissed: 'Dismissed',
    };

    const handleUpdateStatus = (reportId: number, status: string) => {
        setProcessing(reportId);
        router.post(route('admin.reports.status', reportId), {
            status: status,
            admin_note: adminNote || null,
        }, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => {
                setProcessing(null);
                setSelectedReport(null);
                setAdminNote('');
            },
        });
    };

    const activeFilter = filters.status || 'all';

    return (
        <AdminLayout>
            <Head title="Reports — Admin" />

            <div className="p-4 sm:p-6 lg:p-8">
                {/* Page Title */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white">Reports</h1>
                    <p className="text-gray-500 mt-1 text-sm">Listing reports from users</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <StatCard label="Total Reports" value={stats.total} color="bg-cyan-500" />
                    <StatCard label="Pending" value={stats.pending} color="bg-yellow-500" />
                    <StatCard label="Reviewed" value={stats.reviewed} color="bg-green-500" />
                    <StatCard label="Dismissed" value={stats.dismissed} color="bg-gray-500" />
                </div>

                {/* Search & Filters */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative">
                            <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search listing title or ID (CB-...)..."
                                className="w-full sm:w-64 pl-9 pr-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/50 transition-all"
                            />
                        </div>
                        {search && (
                            <button
                                onClick={() => {
                                    setSearch('');
                                    if (debounceRef.current) clearTimeout(debounceRef.current);
                                    router.get(route('admin.reports'), { status: filters.status || undefined }, { preserveState: true, replace: true });
                                }}
                                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-400 text-sm font-medium rounded-xl transition-colors"
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2 mb-6">
                    {['all', 'pending', 'reviewed', 'dismissed'].map((status) => (
                        <Link
                            key={status}
                            href={status === 'all' ? route('admin.reports') : route('admin.reports', { status })}
                            className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${
                                activeFilter === status
                                    ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-800/30'
                                    : 'bg-gray-900 text-gray-400 hover:text-gray-200 border border-gray-800'
                            }`}
                        >
                            {statusLabels[status] || 'All'}
                        </Link>
                    ))}
                </div>

                {/* Reports Table */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-800">
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Listing</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">ID Iklan</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Reporter</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {reports.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-500">
                                            No reports found
                                        </td>
                                    </tr>
                                ) : (
                                    reports.data.map((report) => (
                                        <tr
                                            key={report.id}
                                            className="hover:bg-gray-800/50 transition-colors cursor-pointer"
                                            onClick={() => {
                                                setSelectedReport(report);
                                                setAdminNote(report.admin_note || '');
                                            }}
                                        >
                                            <td className="px-5 py-3 text-sm text-gray-500">#{report.id}</td>
                                            <td className="px-5 py-3">
                                                <Link
                                                    href={route('admin.ads.detail', report.listing.slug)}
                                                    className="text-sm font-medium text-gray-200 hover:text-cyan-400 transition-colors max-w-[200px] truncate block"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    {report.listing.title}
                                                </Link>
                                            </td>
                                            <td className="px-5 py-3">
                                                <span className="text-xs font-mono text-gray-500 bg-gray-800 px-2 py-1 rounded-md">{report.listing.listing_code}</span>
                                            </td>
                                            <td className="px-5 py-3 text-sm text-gray-400">
                                                {report.user ? (
                                                    <Link
                                                        href={route('admin.users.detail', report.user.username)}
                                                        className="hover:text-cyan-400 transition-colors"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        {report.user.name}
                                                    </Link>
                                                ) : (
                                                    <span className="text-gray-600">Guest</span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3">
                                                <span className="text-sm text-gray-300 max-w-[150px] truncate block">{report.reason}</span>
                                            </td>
                                            <td className="px-5 py-3">
                                                <span className={`inline-flex text-xs font-medium px-2.5 py-1 rounded-md ${statusColors[report.status] || 'bg-gray-500/20 text-gray-400'}`}>
                                                    {statusLabels[report.status] || report.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-sm text-gray-500 whitespace-nowrap">
                                                {report.created_at}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {reports.last_page > 1 && (
                        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-800">
                            <span className="text-sm text-gray-500">{reports.from}-{reports.to} of {reports.total}</span>
                            <div className="flex gap-1">
                                {reports.links.map((link, i) => {
                                    if (!link.url) return <span key={i} className="px-2.5 py-1 text-sm text-gray-600 cursor-default" dangerouslySetInnerHTML={{ __html: link.label }} />;
                                    return (
                                        <Link
                                            key={i}
                                            href={link.url}
                                            className={`px-2.5 py-1 text-sm rounded-lg transition-colors ${
                                                link.active
                                                    ? 'bg-cyan-600/20 text-cyan-400 font-medium'
                                                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Report Detail Modal */}
                {selectedReport && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => { setSelectedReport(null); setAdminNote(''); }}>
                        <div className="absolute inset-0 bg-black/70" />
                        <div className="relative bg-gray-900 border border-gray-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
                            {/* Close button */}
                            <button
                                onClick={() => { setSelectedReport(null); setAdminNote(''); }}
                                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>

                            <h3 className="text-lg font-semibold text-white mb-4">Report Details</h3>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Listing</p>                                            <Link href={route('admin.ads.detail', selectedReport.listing.slug)} className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors">
                                                {selectedReport.listing.title} <span className="text-xs text-gray-500 font-mono">({selectedReport.listing.listing_code})</span>
                                            </Link>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Reported by</p>
                                    <p className="text-sm text-gray-200">
                                        {selectedReport.user ? selectedReport.user.name : 'Guest'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Reason</p>
                                    <div className="bg-gray-800 rounded-xl p-3">
                                        <p className="text-sm text-gray-200">{selectedReport.reason}</p>
                                    </div>
                                </div>

                                {selectedReport.description && (
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Description</p>
                                        <div className="bg-gray-800 rounded-xl p-3">
                                            <p className="text-sm text-gray-200 whitespace-pre-wrap">{selectedReport.description}</p>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Date</p>
                                    <p className="text-sm text-gray-400">{selectedReport.created_at}</p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Status</p>
                                    <span className={`inline-flex text-xs font-medium px-2.5 py-1 rounded-md ${statusColors[selectedReport.status] || 'bg-gray-500/20 text-gray-400'}`}>
                                        {statusLabels[selectedReport.status] || selectedReport.status}
                                    </span>
                                </div>

                                {selectedReport.status === 'pending' ? (
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Admin Note</p>
                                        <textarea
                                            value={adminNote}
                                            onChange={(e) => setAdminNote(e.target.value)}
                                            placeholder="Add a note about this report..."
                                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-none"
                                            rows={3}
                                        />
                                    </div>
                                ) : selectedReport.admin_note && (
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Admin Note</p>
                                        <div className="bg-gray-800 rounded-xl p-3">
                                            <p className="text-sm text-gray-200">{selectedReport.admin_note}</p>
                                        </div>
                                    </div>
                                )}

                                {selectedReport.status === 'pending' && (
                                    <div className="flex gap-3 pt-2">
                                        <button
                                            onClick={() => handleUpdateStatus(selectedReport.id, 'reviewed')}
                                            disabled={processing === selectedReport.id}
                                            className="flex-1 px-4 py-2.5 bg-green-600/20 text-green-400 text-sm font-medium rounded-xl hover:bg-green-600/30 transition-colors disabled:opacity-50"
                                        >
                                            {processing === selectedReport.id ? 'Processing...' : 'Mark Reviewed'}
                                        </button>
                                        <button
                                            onClick={() => handleUpdateStatus(selectedReport.id, 'dismissed')}
                                            disabled={processing === selectedReport.id}
                                            className="flex-1 px-4 py-2.5 bg-gray-700 text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-600 transition-colors disabled:opacity-50"
                                        >
                                            {processing === selectedReport.id ? 'Processing...' : 'Dismiss'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
