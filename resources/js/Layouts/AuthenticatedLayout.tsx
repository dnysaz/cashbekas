import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import Footer from '@/Components/Footer';
import { PropsWithChildren, ReactNode, useEffect, useState } from 'react';
import { useToast } from '@/Context/ToastContext';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { props } = usePage();
    const user = (props as any).auth.user;
    const flash = (props as any).flash as { success?: string; error?: string } | undefined;
    const toast = useToast();

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    // Global flash message listener — handles redirect flash from backend
    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        } else if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash?.success, flash?.error]);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Navbar */}
            <nav className="sticky top-0 z-40 bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <div className="flex items-center gap-3">
                            <Link href="/" className="flex items-center gap-2">
                                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-700 to-teal-800 rounded-lg">
                                    <span className="text-white font-bold text-sm">C</span>
                                </div>
                                <span className="text-lg font-bold bg-gradient-to-r from-cyan-800 to-teal-800 bg-clip-text text-transparent">
                                    CashBekas
                                </span>
                            </Link>
                        </div>

                        {/* User Dropdown */}
                        <div className="flex items-center gap-3">
                            <Link
                                href={route('listings.index')}
                                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                Cari
                            </Link>

                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-all text-sm"
                                    >
                                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-cyan-100 to-teal-100 flex items-center justify-center overflow-hidden">
                                            {user.avatar ? (
                                                <img src={user.avatar.startsWith('http') ? user.avatar : `/storage/${user.avatar}`} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-xs font-bold text-cyan-700">{user.name.charAt(0)}</span>
                                            )}
                                        </div>
                                        <span className="text-sm font-medium text-gray-700 max-w-[120px] truncate">
                                            {user.name}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                </Dropdown.Trigger>

                                <Dropdown.Content>
                                    <Dropdown.Link href={route('dashboard')}>
                                        Dashboard
                                    </Dropdown.Link>
                                    <Dropdown.Link href={route('logout')} method="post" as="button">
                                        Keluar
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>

                            {/* Mobile menu toggle */}
                            <button
                                onClick={() => setShowingNavigationDropdown((prev) => !prev)}
                                className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all"
                            >
                                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    {showingNavigationDropdown ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Nav */}
                {showingNavigationDropdown && (
                    <div className="md:hidden border-t border-gray-100">
                        <div className="px-4 py-3 bg-gray-50/50">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-xs text-gray-500">{user.email}</div>
                        </div>
                        <div className="px-2 py-2 space-y-0.5">
                            <ResponsiveNavLink href={route('dashboard')} active={route().current('dashboard')}>
                                Dashboard
                            </ResponsiveNavLink>
                            <ResponsiveNavLink href={route('listings.index')}>
                                Cari Iklan
                            </ResponsiveNavLink>
                            <ResponsiveNavLink method="post" href={route('logout')} as="button">
                                Keluar
                            </ResponsiveNavLink>
                        </div>
                    </div>
                )}
            </nav>

            <main>{children}</main>

            <Footer />
        </div>
    );
}
