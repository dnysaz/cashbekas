import AdminLayout from '@/Layouts/AdminLayout';
import { PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import autoTable from 'jspdf-autotable';
import jsPDF from 'jspdf';

interface CreditPurchaseItem {
    id: number;
    user_id: number;
    credits: number;
    amount: string | number;
    status: string;
    transaction_id: string;
    payment_details: Record<string, unknown> | null;
    paid_at: string | null;
    created_at: string;
    updated_at: string;
    user: {
        id: number;
        name: string;
        email: string;
        username?: string;
        avatar?: string;
    } | null;
}

interface CreditStats {
    total_purchases: number;
    successful_purchases: number;
    pending_purchases: number;
    total_revenue: number;
    total_credits_sold: number;
}

interface CreditPurchasesPageProps extends Record<string, unknown> {
    purchases: {
        data: CreditPurchaseItem[];
        current_page: number;
        last_page: number;
        total: number;
        from: number;
        to: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    stats: CreditStats;
    filters: { search?: string; status?: string };
}

function StatCard({ label, value, icon, color, prefix }: { label: string; value: number | string; icon: string; color: string; prefix?: string }) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-all">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                </svg>
            </div>
            <p className="text-2xl font-bold text-white">
                {prefix}{typeof value === 'number' ? value.toLocaleString('id-ID') : value}
            </p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const c: Record<string, { label: string; style: string }> = {
        success: { label: 'Success', style: 'bg-green-600/10 text-green-400' },
        pending: { label: 'Pending', style: 'bg-amber-600/10 text-amber-400' },
        failed: { label: 'Failed', style: 'bg-red-600/10 text-red-400' },
        expired: { label: 'Expired', style: 'bg-gray-600/10 text-gray-400' },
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

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
};

const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export default function CreditPurchases({ purchases, stats, filters }: PageProps<CreditPurchasesPageProps>) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [isExporting, setIsExporting] = useState(false);
    const debounceRef = useRef<ReturnType<typeof setTimeout>>();
    const initialMount = useRef(true);

    const doSearch = useRef((params: Record<string, string | undefined>) => {
        router.get(route('admin.credits'), params, { preserveState: true, replace: true });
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
        });
    };

    const handleReset = () => {
        setSearch('');
        setStatusFilter('');
        if (debounceRef.current) clearTimeout(debounceRef.current);
        router.get(route('admin.credits'), {}, { preserveState: true, replace: true });
    };

    const handleExportPDF = async () => {
        setIsExporting(true);
        try {
            // Fetch all purchases for export (no pagination limit)
            const res = await fetch(route('admin.credits') + '?export=all', {
                headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' },
            });
            const json = await res.json();
            const allPurchases: CreditPurchaseItem[] = json.purchases?.data || json.purchases || purchases.data;

            const doc = new jsPDF('landscape');
            const pageWidth = doc.internal.pageSize.getWidth();

            // Title
            doc.setFontSize(18);
            doc.setTextColor(0, 0, 0);
            doc.text('Laporan Pembelian Kredit - CashBekas', pageWidth / 2, 20, { align: 'center' });

            // Subtitle / date
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text(`Generated: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, pageWidth / 2, 28, { align: 'center' });

            // Summary row
            doc.setFontSize(10);
            doc.setTextColor(60, 60, 60);
            doc.text(`Total Purchases: ${stats.total_purchases} | Successful: ${stats.successful_purchases} | Pending: ${stats.pending_purchases} | Revenue: ${formatCurrency(stats.total_revenue)} | Credits Sold: ${stats.total_credits_sold}`, pageWidth / 2, 36, { align: 'center' });

            // Table
            const tableData = allPurchases.map((p) => [
                p.user?.name || 'Unknown',
                p.user?.email || '-',
                String(p.credits),
                formatCurrency(typeof p.amount === 'string' ? parseFloat(p.amount) : p.amount),
                p.status.charAt(0).toUpperCase() + p.status.slice(1),
                p.paid_at ? formatDate(p.paid_at) : '-',
                formatDate(p.created_at),
            ]);

            autoTable(doc, {
                startY: 42,
                head: [['User', 'Email', 'Credits', 'Amount', 'Status', 'Paid At', 'Created At']],
                body: tableData,
                theme: 'striped',
                headStyles: {
                    fillColor: [22, 163, 74],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                },
                alternateRowStyles: {
                    fillColor: [245, 245, 245],
                },
                styles: {
                    fontSize: 9,
                    cellPadding: 3,
                },
                columnStyles: {
                    0: { cellWidth: 40 },
                    1: { cellWidth: 55 },
                    2: { cellWidth: 20, halign: 'center' },
                    3: { cellWidth: 35, halign: 'right' },
                    4: { cellWidth: 25, halign: 'center' },
                    5: { cellWidth: 40, halign: 'center' },
                    6: { cellWidth: 40, halign: 'center' },
                },
            });

            doc.save('credit-purchases-report.pdf');
        } catch (err) {
            console.error('Export PDF failed:', err);
            // Fallback: export using current page data only
            try {
                const doc = new jsPDF('landscape');
                const pageWidth = doc.internal.pageSize.getWidth();

                doc.setFontSize(18);
                doc.setTextColor(0, 0, 0);
                doc.text('Laporan Pembelian Kredit - CashBekas', pageWidth / 2, 20, { align: 'center' });

                const tableData = purchases.data.map((p) => [
                    p.user?.name || 'Unknown',
                    p.user?.email || '-',
                    String(p.credits),
                    formatCurrency(typeof p.amount === 'string' ? parseFloat(p.amount) : p.amount),
                    p.status.charAt(0).toUpperCase() + p.status.slice(1),
                    p.paid_at ? formatDate(p.paid_at) : '-',
                    formatDate(p.created_at),
                ]);

                autoTable(doc, {
                    startY: 30,
                    head: [['User', 'Email', 'Credits', 'Amount', 'Status', 'Paid At', 'Created At']],
                    body: tableData,
                    theme: 'striped',
                    headStyles: { fillColor: [22, 163, 74], textColor: [255, 255, 255], fontStyle: 'bold' },
                    alternateRowStyles: { fillColor: [245, 245, 245] },
                    styles: { fontSize: 9, cellPadding: 3 },
                });

                doc.save('credit-purchases-report.pdf');
            } catch (fallbackErr) {
                console.error('Fallback export also failed:', fallbackErr);
            }
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <AdminLayout>
            <Head title="Credit Purchases" />

            <div className="p-4 sm:p-6 lg:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Credit Purchases</h1>
                        <p className="text-gray-500 mt-1 text-sm">Monitor all credit purchase transactions</p>
                    </div>
                    <button
                        onClick={handleExportPDF}
                        disabled={isExporting}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-all"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        {isExporting ? 'Exporting...' : 'Export to PDF'}
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
                    <StatCard
                        label="Total Purchases"
                        value={stats.total_purchases}
                        color="bg-blue-600/10 text-blue-400"
                        icon="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                    <StatCard
                        label="Successful"
                        value={stats.successful_purchases}
                        color="bg-green-600/10 text-green-400"
                        icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                    <StatCard
                        label="Pending"
                        value={stats.pending_purchases}
                        color="bg-amber-600/10 text-amber-400"
                        icon="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                    />
                    <StatCard
                        label="Total Revenue"
                        value={stats.total_revenue}
                        prefix="Rp "
                        color="bg-purple-600/10 text-purple-400"
                        icon="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                    <StatCard
                        label="Credits Sold"
                        value={stats.total_credits_sold}
                        color="bg-cyan-600/10 text-cyan-400"
                        icon="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                </div>

                {/* Filters */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <SearchInput value={search} onChange={setSearch} placeholder="Search by user name or email..." />
                        <select
                            value={statusFilter}
                            onChange={(e) => { setStatusFilter(e.target.value); setTimeout(handleFilterChange, 0); }}
                            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                        >
                            <option value="">All Statuses</option>
                            <option value="success">Success</option>
                            <option value="pending">Pending</option>
                            <option value="failed">Failed</option>
                            <option value="expired">Expired</option>
                        </select>
                        {(search || statusFilter) && (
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
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Credits</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction ID</th>
                                    <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Paid At</th>
                                    <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {purchases.data.length === 0 ? (
                                    <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-500">No credit purchases found</td></tr>
                                ) : (
                                    purchases.data.map((purchase) => (
                                        <tr key={purchase.id} className="hover:bg-gray-800/50 transition-colors">
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-600 to-teal-700 flex items-center justify-center overflow-hidden shrink-0">
                                                        {purchase.user?.avatar ? (
                                                            <img
                                                                src={purchase.user.avatar.startsWith('http') ? purchase.user.avatar : `/storage/${purchase.user.avatar}`}
                                                                alt=""
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <span className="text-xs font-bold text-white">
                                                                {purchase.user?.name?.charAt(0)?.toUpperCase() || '?'}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-medium text-gray-200 truncate max-w-[150px]">
                                                            {purchase.user?.name || 'Unknown'}
                                                        </p>
                                                        <p className="text-xs text-gray-500 truncate max-w-[180px]">{purchase.user?.email || '-'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3">
                                                <span className="text-sm font-semibold text-cyan-400">{purchase.credits}</span>
                                                <span className="text-xs text-gray-500 ml-0.5">kredit</span>
                                            </td>
                                            <td className="px-5 py-3 text-sm font-medium text-gray-200">
                                                {formatCurrency(typeof purchase.amount === 'string' ? parseFloat(purchase.amount) : purchase.amount)}
                                            </td>
                                            <td className="px-5 py-3"><StatusBadge status={purchase.status} /></td>
                                            <td className="px-5 py-3">
                                                <span className="text-xs text-gray-400 font-mono truncate max-w-[120px] block" title={purchase.transaction_id}>
                                                    {purchase.transaction_id || '-'}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-right text-sm text-gray-400 whitespace-nowrap">
                                                {formatDate(purchase.paid_at)}
                                            </td>
                                            <td className="px-5 py-3 text-right text-sm text-gray-500 whitespace-nowrap">
                                                {formatDate(purchase.created_at)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {purchases.last_page > 1 && (
                        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-800">
                            <span className="text-sm text-gray-500">Showing {purchases.from}-{purchases.to} of {purchases.total}</span>
                            <div className="flex gap-1">
                                {purchases.links.map((link, i) => {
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
