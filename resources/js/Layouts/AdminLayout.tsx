import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useEffect, useState } from 'react';
import { useToast } from '@/Context/ToastContext';

export default function AdminLayout({ children }: PropsWithChildren) {
    const { props } = usePage();
    const user = (props as any).auth.user;
    const flash = (props as any).flash as { success?: string; error?: string } | undefined;
    const toast = useToast();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Global flash message listener — handles redirect flash from backend
    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        } else if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash?.success, flash?.error]);

    const navItems = [
        {
            label: 'Dashboard',
            icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
            href: route('admin.dashboard'),
            current: route().current('admin.dashboard'),
        },
        {
            label: 'Users',
            icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z',
            href: route('admin.users'),
            current: route().current('admin.users*'),
        },
        {
            label: 'Ads',
            icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
            href: route('admin.ads'),
            current: route().current('admin.ads*'),
        },
        {
            label: 'Categories',
            icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
            href: route('admin.categories'),
            current: route().current('admin.categories*'),
        },
        {
            label: 'Google Ad',
            icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z',
            href: route('admin.google-ads'),
            current: route().current('admin.google-ads*'),
        },
        {
            label: 'Credit Purchases',
            icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
            href: route('admin.credits'),
            current: route().current('admin.credits*'),
        },
        {
            label: 'Reports',
            icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z',
            href: route('admin.reports'),
            current: route().current('admin.reports*'),
        },
        {
            label: 'Settings',
            icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
            href: route('admin.settings'),
            current: route().current('admin.settings*'),
        },
    ];

    const avatarUrl = user.avatar
        ? (user.avatar.startsWith('http') ? user.avatar : `/storage/${user.avatar}`)
        : null;

    const SidebarContent = ({ mobile }: { mobile?: boolean }) => (
        <>
            {/* User profile card */}
            <div className="px-4 pt-5 pb-4">
                <div className="flex items-center gap-3 px-3 py-3 bg-gray-800/50 rounded-2xl border border-gray-700/50">
                    <div className="relative shrink-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center overflow-hidden ring-2 ring-cyan-500/20">
                            {avatarUrl ? (
                                <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-white font-bold text-sm">{user.name.charAt(0).toUpperCase()}</span>
                            )}
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-gray-900 rounded-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full" />
                            {user.role === 'admin' ? 'Administrator' : 'User'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 space-y-0.5">
                {navItems.map((item) => {
                    const isActive = item.current;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={mobile ? () => setSidebarOpen(false) : undefined}
                            className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                                isActive
                                    ? 'text-cyan-400 bg-cyan-600/10'
                                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
                            }`}
                        >
                            {/* Active indicator bar */}
                            {isActive && (
                                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-cyan-500 rounded-full shadow-[0_0_6px_rgba(6,182,212,0.5)]" />
                            )}

                            {/* Icon container */}
                            <span className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-150 ${
                                isActive
                                    ? 'bg-cyan-600/20 text-cyan-400'
                                    : 'bg-gray-800/50 text-gray-500 group-hover:bg-gray-700/50 group-hover:text-gray-300'
                            }`}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                                </svg>
                            </span>

                            <span className="truncate">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom section */}
            <div className="px-3 py-4 border-t border-gray-800/60">
                <Link
                    href="/"
                    onClick={mobile ? () => setSidebarOpen(false) : undefined}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:text-gray-200 hover:bg-gray-800/60 transition-all duration-150 group"
                >
                    <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-800/50 text-gray-500 group-hover:bg-gray-700/50 group-hover:text-gray-300 transition-all duration-150">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </span>
                    <span>Back to Website</span>
                </Link>
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-gray-950">
            {/* Top bar */}
            <div className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur-md border-b border-gray-800">
                <div className="flex items-center justify-between h-16 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        {/* Mobile menu toggle */}
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="lg:hidden -ml-2 p-2 text-gray-400 hover:text-white transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {sidebarOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>

                        <Link href="/admin" className="flex items-center gap-2.5">
                            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-lg shadow-sm shadow-cyan-500/20">
                                <span className="text-white font-bold text-sm">C</span>
                            </div>
                            <span className="text-lg font-bold text-white hidden sm:block">CashBekas</span>
                            <span className="text-xs font-medium text-cyan-400 bg-cyan-600/10 border border-cyan-800/30 px-2 py-0.5 rounded-full">Admin</span>
                        </Link>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/"
                            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            View Website
                        </Link>

                        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-gray-800/70 border border-gray-700/50 text-sm group relative">
                            <div className="relative">
                                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center overflow-hidden ring-1 ring-white/10">
                                    {avatarUrl ? (
                                        <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-white font-bold text-xs">{user.name.charAt(0).toUpperCase()}</span>
                                    )}
                                </div>
                                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-gray-800 rounded-full" />
                            </div>
                            <span className="hidden sm:block text-gray-200 text-sm font-medium max-w-[120px] truncate">{user.name}</span>
                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="text-xs text-gray-500 hover:text-red-400 transition-colors ml-0.5"
                                title="Logout"
                            >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex">
                {/* Sidebar (desktop) — sticky */}
                <aside className="hidden lg:flex lg:flex-col w-64 bg-gray-900/50 border-r border-gray-800 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
                    <SidebarContent />
                </aside>

                {/* Mobile sidebar overlay */}
                {sidebarOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden">
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
                        <aside className="relative w-64 bg-gray-900 border-r border-gray-800 h-full overflow-y-auto">
                            <SidebarContent mobile />
                        </aside>
                    </div>
                )}

                {/* Main content */}
                <main className="flex-1 min-w-0 max-w-full">
                    {children}
                </main>
            </div>
        </div>
    );
}
