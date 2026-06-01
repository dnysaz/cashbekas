const faqs = [
    {
        q: 'Apa itu CashBekas?',
        a: 'CashBekas adalah marketplace Indonesia khusus jual beli barang bekas berkualitas. Kami menghubungkan penjual dan pembeli dari seluruh Indonesia dengan sistem moderasi berbasis Artificial Intelligence (AI) untuk memastikan setiap iklan aman dan terpercaya.',
    },
    {
        q: 'Mengapa harus jual beli di CashBekas?',
        a: 'Karena CashBekas menggunakan teknologi AI untuk memoderasi setiap iklan secara otomatis — mencegah konten ilegal, penipuan, dan harga palsu. Selain itu, semua transaksi dilakukan langsung antara penjual dan pembeli tanpa biaya tambahan, dan kamu bisa menemukan barang bekas berkualitas dengan harga terbaik.',
    },
    {
        q: 'Siapa saja yang bisa menggunakan CashBekas?',
        a: 'Semua orang! CashBekas terbuka untuk siapa saja yang ingin menjual barang bekasnya atau mencari barang bekas berkualitas. Cukup daftar akun gratis, dan kamu langsung bisa mulai berjualan atau mencari barang impianmu.',
    },
    {
        q: 'Bagaimana cara bertransaksi yang aman?',
        a: 'CashBekas memfasilitasi pertemuan antara penjual dan pembeli. Kami sarankan untuk selalu bertransaksi secara tatap muka, memeriksa kondisi barang sebelum membayar, dan bertemu di tempat umum yang aman. Untuk pengiriman, gunakan jasa kirim terpercaya dengan asuransi.',
    },
    {
        q: 'Di mana saja CashBekas bisa diakses?',
        a: 'CashBekas bisa diakses dari seluruh wilayah Indonesia melalui website (desktop dan mobile). Kamu bisa jual beli barang bekas dari kota mana pun — Jakarta, Surabaya, Bandung, Medan, Makassar, hingga pelosok daerah selama terhubung internet.',
    },
];

export default function FAQSection() {
    return (
        <section id="faq" className="py-16 sm:py-20 bg-gradient-to-b from-white to-gray-50">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-cyan-100 text-cyan-800 text-sm font-medium rounded-full">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        FAQ
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-4">
                        Kenapa Harus <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-700 to-teal-700">CashBekas</span>?
                    </h2>
                    <p className="mt-3 text-base text-gray-500 max-w-xl mx-auto">
                        Jawaban atas pertanyaan yang sering ditanyakan tentang platform kami.
                    </p>
                </div>

                {/* FAQ Items */}
                <div className="space-y-4">
                    {faqs.map((faq, index) => (
                        <details
                            key={index}
                            className="group bg-white rounded-2xl border border-gray-100 hover:border-cyan-200 transition-all duration-200 open:border-cyan-200 open:shadow-lg open:shadow-cyan-100/20"
                        >
                            <summary className="flex items-center gap-4 px-6 py-5 cursor-pointer list-none">
                                {/* Number */}
                                <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-700 to-teal-700 text-white text-sm font-bold shrink-0">
                                    {index + 1}
                                </span>

                                {/* Question */}
                                <span className="flex-1 text-sm sm:text-base font-semibold text-gray-900 group-open:text-cyan-900 transition-colors">
                                    {faq.q}
                                </span>

                                {/* Icon */}
                                <svg
                                    className="w-5 h-5 text-gray-400 group-open:text-cyan-700 group-open:rotate-180 transition-all duration-300 shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </summary>

                            {/* Answer */}
                            <div className="px-6 pb-5 pt-2 border-t border-gray-100">
                                <div className="flex items-start gap-4">
                                    <div className="w-8 shrink-0" />
                                    <div className="w-4 shrink-0 hidden sm:block" /> {/* extra gap spacer */}
                                    <div className="flex-1">
                                        <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                                            {faq.a}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
