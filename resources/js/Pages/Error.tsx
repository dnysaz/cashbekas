import { Head, Link, usePage } from '@inertiajs/react';
import NavbarSearch from '@/Components/NavbarSearch';
import Footer from '@/Components/Footer';
import Dropdown from '@/Components/Dropdown';

interface ErrorConfig {
    emoji: string;
    bg: string;
    title: string;
    message: string;
    tip: string;
    buttons: 'home' | 'login' | 'retry';
}

const errorConfigs: Record<number, ErrorConfig> = {
    400: {
        emoji: '🤔',
        bg: 'from-orange-50 to-orange-100',
        title: 'Hmm, ada yang salah dengan request kamu!',
        message: 'Kayak barang bekas yang deskripsinya nggak jelas — kami nggak paham maksudnya.',
        tip: 'Coba periksa kembali data yang kamu kirim, siapa tahu ada yang kurang.',
        buttons: 'home',
    },
    401: {
        emoji: '🔒',
        bg: 'from-yellow-50 to-yellow-100',
        title: 'Waduh, perlu login dulu!',
        message: 'Ini area khusus member — kayak diskon khusus yang cuma untuk yang sudah daftar.',
        tip: 'Login dulu ya, baru bisa akses halaman ini.',
        buttons: 'login',
    },
    403: {
        emoji: '🚧',
        bg: 'from-orange-50 to-orange-100',
        title: 'Waduh, ini kamar pribadi!',
        message: 'Kayak kamar kos yang penuh barang bertumpuk — nggak boleh sembarangan masuk!',
        tip: 'Kamu butuh kunci khusus (izin) buat masuk sini.',
        buttons: 'home',
    },
    404: {
        emoji: '🔍',
        bg: 'from-gray-100 to-gray-200',
        title: 'Halaman ini seperti barang bekas favoritmu...',
        message: 'Sudah laku! Entah memang tidak pernah ada, atau sudah pindah alamat tanpa pamit.',
        tip: 'Barang yang kamu cari mungkin lagi dipeluk pemilik barunya. Coba cari barang lain yang lebih beruntung!',
        buttons: 'home',
    },
    419: {
        emoji: '⏰',
        bg: 'from-yellow-50 to-yellow-100',
        title: 'Sesi kamu sudah habis!',
        message: 'Kayak masa garansi barang bekas — sudah kedaluwarsa!',
        tip: 'Tenang, keranjang belanja kamu aman kok. Cuma perlu login ulang biar kami ingat kalau ini kamu.',
        buttons: 'login',
    },
    429: {
        emoji: '🐌',
        bg: 'from-purple-50 to-purple-100',
        title: 'Wah, pelan-pelan!',
        message: 'Kamu terlalu cepat! Kayak barang diskon yang langsung diborong — server kami kewalahan.',
        tip: 'Tarik napas dulu, tunggu sebentar, lalu coba lagi.',
        buttons: 'retry',
    },
    500: {
        emoji: '☕',
        bg: 'from-red-50 to-red-100',
        title: 'Server kami lagi error!',
        message: 'Sepertinya kena tumpahan kopi, atau lagi ngambek.',
        tip: 'Tim teknis kami sudah tahu dan sedang buru-buru memperbaiki!',
        buttons: 'retry',
    },
    503: {
        emoji: '🔧',
        bg: 'from-blue-50 to-blue-100',
        title: 'Kami sedang berbenah!',
        message: 'Kayak lagi ngeberesin gudang — barang berserakan di mana-mana!',
        tip: 'Biar makin mantap, kami sedang melakukan perbaikan. Nanti setelah selesai, dijamin makin kece!',
        buttons: 'retry',
    },
};

const defaultConfig: ErrorConfig = {
    emoji: '😵',
    bg: 'from-gray-100 to-gray-200',
    title: 'Ada yang tidak beres!',
    message: 'Kejadian aneh terjadi, kayak nemuin sepatu kiri doang di lapak barang bekas.',
    tip: 'Coba beberapa saat lagi, atau hubungi kami kalau terus terjadi.',
    buttons: 'retry',
};

export default function ErrorPage({ status }: { status: number }) {
    const cfg = errorConfigs[status] || defaultConfig;
    const pageProps = usePage().props as { auth?: { user?: { id: number; name: string; email: string; avatar?: string } } };
    const user = pageProps.auth?.user;

    return (
        <>
            <Head title={`${status} — CashBekas`} />

            <div className="min-h-screen bg-gray-50 flex flex-col">
                {/* Navbar */}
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
                                {user ? (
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
                                ) : (
                                    <>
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
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </nav>

                {/* Main Content */}
                <main className="flex-1 flex items-center justify-center pt-16">
                    <div className="max-w-lg mx-auto px-4 py-16 text-center">
                        {/* Illustration */}
                        <div className="mb-8">
                            <div className={`inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br ${cfg.bg} rounded-full`}>
                                <span className="text-6xl">{cfg.emoji}</span>
                            </div>
                        </div>

                        {/* Error code */}
                        <h1 className="text-8xl font-black text-gray-200 mb-4">{status}</h1>

                        {/* Funny title */}
                        <h2 className="text-2xl font-bold text-gray-800 mb-3">
                            {cfg.title}
                        </h2>

                        {/* Message */}
                        <p className="text-gray-500 text-lg leading-relaxed mb-8">
                            {cfg.message}
                        </p>

                        {/* Tip card */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8">
                            <p className="text-sm text-gray-500 italic">
                                "{cfg.tip}"
                            </p>
                        </div>

                        {/* Buttons */}
                        <div className="flex items-center justify-center gap-3">
                            {cfg.buttons === 'login' ? (
                                <Link
                                    href={route('login')}
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-700 text-white font-semibold rounded-xl hover:bg-cyan-800 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-cyan-700/20"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                    </svg>
                                    Login Ulang
                                </Link>
                            ) : cfg.buttons === 'retry' ? (
                                <Link
                                    href="/"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        window.location.reload();
                                    }}
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-700 text-white font-semibold rounded-xl hover:bg-cyan-800 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-cyan-700/20"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    Coba Lagi
                                </Link>
                            ) : null}
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-700 font-semibold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Kembali ke Beranda
                            </Link>
                        </div>
                    </div>
                </main>

                <Footer />
            </div>
        </>
    );
}
