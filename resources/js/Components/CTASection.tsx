import { Link } from '@inertiajs/react';

export default function CTASection() {
    return (
        <section className="py-16 bg-gradient-to-r from-cyan-800 to-teal-800">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h2 className="text-3xl sm:text-4xl font-bold text-white">
                    Siap Jual Barang Bekasmu?
                </h2>
                <p className="mt-4 text-lg text-cyan-100">
                    Daftar sekarang dan mulai jual barang bekasmu. Gratis!
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                    <Link
                        href={route('register')}
                        className="inline-flex items-center px-8 py-3.5 bg-white text-cyan-900 font-semibold rounded-2xl hover:bg-cyan-50 transition-colors"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Pasang Iklan Gratis
                    </Link>
                    <Link
                        href="#"
                        className="inline-flex items-center px-8 py-3.5 bg-cyan-700 text-white font-semibold rounded-2xl hover:bg-cyan-600 transition-colors border border-cyan-600"
                    >
                        Pelajari Lebih Lanjut
                    </Link>
                </div>
            </div>
        </section>
    );
}
