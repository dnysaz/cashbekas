interface StatsProps {
    totalUsers: number;
    totalActiveListings: number;
    freeCredits?: number;
    creditPrice?: number;
}

export default function StatsSection({ totalUsers, totalActiveListings, freeCredits = 5, creditPrice = 20000 }: StatsProps) {
    const totalValue = (freeCredits * creditPrice).toLocaleString('id-ID');
    return (
        <section className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-3xl mx-auto">
                    <div className="text-center">
                        <div className="text-3xl mb-2">📦</div>
                        <div className="text-2xl font-bold text-gray-900">{totalActiveListings.toLocaleString('id-ID')}+</div>
                        <div className="text-sm text-gray-500 mt-1">Iklan Aktif</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl mb-2">👥</div>
                        <div className="text-2xl font-bold text-gray-900">{totalUsers.toLocaleString('id-ID')}+</div>
                        <div className="text-sm text-gray-500 mt-1">Pengguna</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl mb-2">🎁</div>
                        <div className="text-2xl font-bold text-gray-900">{freeCredits} Kredit</div>
                        <div className="text-sm text-gray-500 mt-1">
                            Gratis Iklan/Bulan (senilai <strong className="text-cyan-700">Rp{totalValue}</strong>)
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
