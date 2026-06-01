import { Link } from '@inertiajs/react';

interface HeroStats {
    totalUsers: number;
    totalActiveListings: number;
}

interface HeroSectionProps {
    stats: HeroStats;
}

export default function HeroSection({ stats }: HeroSectionProps) {
    return (
        <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-cyan-900 via-cyan-800 to-teal-800">
            {/* Animated Background Orbs */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-[30rem] h-[30rem] bg-teal-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-cyan-300/10 rounded-full blur-3xl"></div>
                {/* Grid Pattern Overlay */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMCAwaDQwdjQwSDB6IiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTAgMjBoNDBNMjAgMHY0MCIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDYiLz48L3N2Zz4=')]"></div>
            </div>

            <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
                <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
                    {/* Left Column - Text Content */}
                    <div className="text-center lg:text-left">
                        {/* Slogan Badge */}
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-700/20 backdrop-blur-sm border border-cyan-600/30 rounded-full text-cyan-200 text-sm font-medium mb-8">
                            <span className="text-lg">💰</span>
                            <span>Cara Mudah Ubah Bekas Jadi Cash!</span>
                        </div>

                        {/* Main Headline */}
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-white tracking-tight leading-tight">
                            <span className="whitespace-nowrap">Jual Beli Barang Bekas</span>
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-teal-200 to-cyan-300 mt-2">
                                #1 di Indonesia
                            </span>
                        </h1>

                        {/* Description */}
                        <p className="mt-6 max-w-xl mx-auto lg:mx-0 text-base sm:text-lg text-cyan-100/80 leading-relaxed">
                            Dari elektronik, kendaraan, fashion, hingga properti — 
                            temukan barang bekas berkualitas dengan harga terbaik. 
                            Semua ada di CashBekas!
                        </p>

                        {/* Credit Promo */}
                        <div className="mt-10 max-w-md mx-auto lg:mx-0">
                            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-300 to-yellow-500 flex items-center justify-center text-2xl shrink-0 shadow-lg">
                                    🎁
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-white">Kredit 5 Iklan Gratis — <span className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-300">senilai Rp50.000</span></p>
                                </div>
                            </div>
                        </div>

                        {/* Category Quick Links */}
                        <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                            <span className="text-xs text-cyan-200/60 font-medium mr-1">Populer:</span>
                            {['Handphone', 'Laptop', 'Mobil', 'Motor', 'Fashion'].map((item) => (
                                <Link
                                    key={item}
                                    href={route('listings.index', { kategori: item.toLowerCase() })}
                                    className="px-3 py-1.5 bg-white/8 backdrop-blur-sm text-cyan-100 text-xs rounded-full hover:bg-white/20 hover:text-white transition-all border border-white/10"
                                >
                                    {item}
                                </Link>
                            ))}
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                            <Link
                                href={route('register')}
                                className="inline-flex items-center px-7 py-3.5 bg-gradient-to-r from-cyan-600 to-cyan-700 text-white font-semibold rounded-2xl hover:from-cyan-300 hover:to-cyan-600 transition-all hover:-translate-y-0.5 active:translate-y-0"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Mulai Jual
                            </Link>
                            <Link
                                href={route('listings.index')}
                                className="inline-flex items-center px-7 py-3.5 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-medium rounded-2xl hover:bg-white/20 transition-all"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                Jelajahi Iklan
                            </Link>
                        </div>

                        {/* Trust Badges */}
                        <div className="mt-12 flex flex-wrap items-center justify-center lg:justify-start gap-6 sm:gap-8">
                            <div className="flex items-center gap-2">
                                <div className="flex -space-x-2">
                                    <div className="w-7 h-7 rounded-full bg-cyan-600/30 border-2 border-cyan-800 flex items-center justify-center text-xs text-white">A</div>
                                    <div className="w-7 h-7 rounded-full bg-teal-600/30 border-2 border-teal-800 flex items-center justify-center text-xs text-white">B</div>
                                    <div className="w-7 h-7 rounded-full bg-cyan-300/30 border-2 border-cyan-700 flex items-center justify-center text-xs text-white">C</div>
                                </div>
                                <span className="text-xs text-cyan-200">{stats.totalUsers.toLocaleString('id-ID')}+ Pengguna</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <svg className="w-4 h-4 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="text-xs text-cyan-200">{stats.totalActiveListings.toLocaleString('id-ID')}+ Iklan Aktif</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <svg className="w-4 h-4 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="text-xs text-cyan-200">Moderasi Cerdas (AI)</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Visual Showcase */}
                    <div className="hidden lg:block relative">
                        <div className="relative w-full aspect-square max-w-lg mx-auto">
                            {/* Card 1 - Featured Item */}
                            <div className="absolute top-8 right-0 w-72 p-5 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 rotate-6 hover:rotate-3 transition-transform duration-500">
                                <div className="flex items-start gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-300 to-teal-600 flex items-center justify-center text-3xl shrink-0">
                                        📱
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-white truncate">iPhone 13 Pro Max</p>
                                        <p className="text-xs text-cyan-200/70 mt-0.5">Elektronik · Jakarta</p>
                                        <p className="text-lg font-bold text-cyan-300 mt-1.5">Rp9.500.000</p>
                                        <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-cyan-700/30 rounded-full text-cyan-200">Seperti Baru</span>
                                    </div>
                                </div>
                            </div>

                            {/* Card 2 */}
                            <div className="absolute top-48 -left-4 w-64 p-5 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 -rotate-3 hover:rotate-0 transition-transform duration-500">
                                <div className="flex items-start gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-300 to-cyan-600 flex items-center justify-center text-3xl shrink-0">
                                        🚗
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-white truncate">Toyota Avanza 2020</p>
                                        <p className="text-xs text-cyan-200/70 mt-0.5">Kendaraan · Bandung</p>
                                        <p className="text-lg font-bold text-cyan-300 mt-1.5">Rp155.000.000</p>
                                        <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-blue-500/30 rounded-full text-blue-200">Baik</span>
                                    </div>
                                </div>
                            </div>

                            {/* Card 3 */}
                            <div className="absolute bottom-8 right-8 w-64 p-5 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 rotate-2 hover:rotate-0 transition-transform duration-500">
                                <div className="flex items-start gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-300 to-pink-400 flex items-center justify-center text-3xl shrink-0">
                                        👗
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-white truncate">Zara Dress Midi</p>
                                        <p className="text-xs text-cyan-200/70 mt-0.5">Fashion · Surabaya</p>
                                        <p className="text-lg font-bold text-cyan-300 mt-1.5">Rp250.000</p>
                                        <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-green-500/30 rounded-full text-green-200">Baru</span>
                                    </div>
                                </div>
                            </div>

                            {/* Sparkle Decoration */}
                            <div className="absolute top-8 left-8 w-4 h-4 bg-cyan-300/40 rounded-full blur-sm animate-pulse"></div>
                            <div className="absolute bottom-1/2 right-0 w-3 h-3 bg-teal-300/40 rounded-full blur-sm animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                            <div className="absolute top-1/3 -right-4 w-5 h-5 bg-cyan-200/30 rounded-full blur-sm animate-pulse" style={{ animationDelay: '1.5s' }}></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Wave Divider */}
            <div className="absolute bottom-0 left-0 right-0">
                <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                    <path d="M0 80V50C120 25 240 10 360 20C600 40 840 70 1080 60C1260 55 1380 45 1440 40V80H0Z" fill="white" opacity="0.95"/>
                </svg>
            </div>
        </section>
    );
}
