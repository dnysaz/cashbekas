import AdminLayout from '@/Layouts/AdminLayout';
import { User, PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

interface UsersStats {
    total: number;
    admins: number;
    active: number;
    banned: number;
    with_listings: number;
}

interface UsersPageProps extends Record<string, unknown> {
    users: {
        data: (User & { listings_count: number; credit_balance: number })[];
        current_page: number;
        last_page: number;
        total: number;
        from: number;
        to: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    stats: UsersStats;
    filters: {
        search?: string;
        role?: string;
        status?: string;
    };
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

export default function AdminUsers({ users, stats, filters }: PageProps<UsersPageProps>) {
    const [search, setSearch] = useState(filters.search || '');
    const [roleFilter, setRoleFilter] = useState(filters.role || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const debounceRef = useRef<ReturnType<typeof setTimeout>>();
    const initialMount = useRef(true);

    const doSearch = useRef((params: Record<string, string | undefined>) => {
        router.get(route('admin.users'), params, { preserveState: true, replace: true });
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
                    role: roleFilter || undefined,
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
            role: roleFilter || undefined,
            status: statusFilter || undefined,
        });
    };

    const handleReset = () => {
        setSearch('');
        setRoleFilter('');
        setStatusFilter('');
        if (debounceRef.current) clearTimeout(debounceRef.current);
        router.get(route('admin.users'), {}, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout>
            <Head title="Manage Users" />

            <div className="p-4 sm:p-6 lg:p-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white">Users</h1>
                    <p className="text-gray-500 mt-1 text-sm">Manage all CashBekas users</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    <StatCard label="Total Users" value={stats.total} color="bg-blue-600/10 text-blue-400" icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    <StatCard label="Active" value={stats.active} color="bg-green-600/10 text-green-400" icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <StatCard label="Banned" value={stats.banned} color="bg-red-600/10 text-red-400" icon="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                    <StatCard label="Admin" value={stats.admins} color="bg-cyan-600/10 text-cyan-400" icon="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </div>

                {/* Filters */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <SearchInput value={search} onChange={setSearch} placeholder="Search name, email (min 3 chars)..." />
                        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setTimeout(handleFilterChange, 0); }} className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40">
                            <option value="">All Roles</option>
                            <option value="admin">Admin</option>
                            <option value="user">User</option>
                        </select>
                        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setTimeout(handleFilterChange, 0); }} className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40">
                            <option value="">All Statuses</option>
                            <option value="active">Active</option>
                            <option value="banned">Banned</option>
                        </select>
                        {(search || roleFilter || statusFilter) && (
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
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                    <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="text-center px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Ads</th>
                                    <th className="text-center px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Kredit</th>
                                    <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {users.data.length === 0 ? (
                                    <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-gray-500">No users found</td></tr>
                                ) : (
                                    users.data.map((user) => {
                                        const isBanned = user.status === 'banned';
                                        return (
                                            <tr key={user.id} className="hover:bg-gray-800/50 transition-colors">
                                                <td className="px-5 py-3">
                                                    <Link
                                                        href={route('admin.users.detail', user.username!)}
                                                        className="flex items-center gap-3"
                                                    >
                                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-600 to-teal-700 flex items-center justify-center overflow-hidden shrink-0">
                                                            {user.avatar ? (
                                                                <img src={user.avatar.startsWith('http') ? user.avatar : `/storage/${user.avatar}`} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <span className="text-xs font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
                                                            )}
                                                        </div>
                                                        <span className="text-sm font-medium text-gray-200 hover:text-cyan-400 transition-colors">{user.name}</span>
                                                    </Link>
                                                </td>
                                                <td className="px-5 py-3 text-sm text-gray-400">{user.email}</td>
                                                <td className="px-5 py-3">
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${user.role === 'admin' ? 'bg-cyan-600/10 text-cyan-400' : 'bg-gray-700/50 text-gray-400'}`}>
                                                        {user.role === 'admin' ? 'Admin' : 'User'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isBanned ? 'bg-red-600/10 text-red-400' : 'bg-green-600/10 text-green-400'}`}>
                                                        {isBanned ? 'Banned' : 'Active'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3 text-center text-sm text-gray-400">{user.listings_count}</td>
                                                <td className="px-5 py-3 text-center">
                                                    <span className="text-sm font-semibold text-cyan-400">{user.credit_balance}</span>
                                                    <span className="text-xs text-gray-500 ml-1">kredit</span>
                                                    <div className="text-[10px] text-gray-500 mt-0.5">
                                                        {user.listings_count} iklan terpakai, 
                                                        <span className="text-emerald-400 font-medium">{Math.max(0, user.credit_balance - user.listings_count)} sisa</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3 text-right text-sm text-gray-500">
                                                    {user.member_since || '-'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {users.last_page > 1 && (
                        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-800">
                            <span className="text-sm text-gray-500">Showing {users.from}-{users.to} of {users.total}</span>
                            <div className="flex gap-1">
                                {users.links.map((link, i) => {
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
