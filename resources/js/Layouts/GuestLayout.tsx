import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import NavbarSearch from '@/Components/NavbarSearch';
import Footer from '@/Components/Footer';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-600 to-teal-700 rounded-lg">
                                <span className="text-white font-bold text-sm">C</span>
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-cyan-700 to-teal-700 bg-clip-text text-transparent">
                                CashBekas
                            </span>
                        </Link>

                        {/* Search Bar */}
                        <div className="flex-1 max-w-lg mx-0 md:mx-4 lg:mx-8">
                            <NavbarSearch />
                        </div>

                        {/* Auth Buttons */}
                        <div className="flex items-center gap-1 md:gap-3">
                            <Link
                                href={route('login')}
                                className="px-2 md:px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                            >
                                Masuk
                            </Link>
                            <Link
                                href={route('register')}
                                className="inline-flex items-center px-3 md:px-4 py-2 bg-cyan-700 text-white text-sm font-medium rounded-xl hover:bg-cyan-800 transition-colors"
                            >
                                Daftar
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="pt-16 min-h-screen flex flex-col">
                <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                    <div className="w-full max-w-md">
                        {/* Card */}
                        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-cyan-700 to-teal-800 px-6 py-8 text-center">
                                <Link href="/" className="inline-flex items-center gap-2">
                                    <div className="flex items-center justify-center w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl">
                                        <span className="text-white font-bold text-lg">C</span>
                                    </div>
                                    <span className="text-2xl font-bold text-white">CashBekas</span>
                                </Link>
                            </div>

                            {/* Body */}
                            <div className="px-6 py-8">
                                {children}
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
