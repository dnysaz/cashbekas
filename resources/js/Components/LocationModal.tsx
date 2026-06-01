import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { useLocation } from '@/Context/LocationContext';

interface Province {
    id: string;
    name: string;
}

export default function LocationModal() {
    const { showModal, setShowModal, setLocation } = useLocation();
    const [provinces, setProvinces] = useState<Province[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loadingData, setLoadingData] = useState(false);

    useEffect(() => {
        if (showModal) {
            setLoadingData(true);
            fetch('https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json')
                .then((res) => res.json())
                .then((data: Province[]) => {
                    setProvinces(data);
                })
                .catch(() => {
                    // Fallback: hardcoded list
                    setProvinces([
                        { id: '11', name: 'Aceh' },
                        { id: '12', name: 'Sumatera Utara' },
                        { id: '13', name: 'Sumatera Barat' },
                        { id: '14', name: 'Riau' },
                        { id: '15', name: 'Jambi' },
                        { id: '16', name: 'Sumatera Selatan' },
                        { id: '17', name: 'Bengkulu' },
                        { id: '18', name: 'Lampung' },
                        { id: '19', name: 'Kepulauan Bangka Belitung' },
                        { id: '21', name: 'Kepulauan Riau' },
                        { id: '31', name: 'DKI Jakarta' },
                        { id: '32', name: 'Jawa Barat' },
                        { id: '33', name: 'Jawa Tengah' },
                        { id: '34', name: 'DI Yogyakarta' },
                        { id: '35', name: 'Jawa Timur' },
                        { id: '36', name: 'Banten' },
                        { id: '51', name: 'Bali' },
                        { id: '52', name: 'Nusa Tenggara Barat' },
                        { id: '53', name: 'Nusa Tenggara Timur' },
                        { id: '61', name: 'Kalimantan Barat' },
                        { id: '62', name: 'Kalimantan Tengah' },
                        { id: '63', name: 'Kalimantan Selatan' },
                        { id: '64', name: 'Kalimantan Timur' },
                        { id: '65', name: 'Kalimantan Utara' },
                        { id: '71', name: 'Sulawesi Utara' },
                        { id: '72', name: 'Sulawesi Tengah' },
                        { id: '73', name: 'Sulawesi Selatan' },
                        { id: '74', name: 'Sulawesi Tenggara' },
                        { id: '75', name: 'Gorontalo' },
                        { id: '76', name: 'Sulawesi Barat' },
                        { id: '81', name: 'Maluku' },
                        { id: '82', name: 'Maluku Utara' },
                        { id: '91', name: 'Papua' },
                        { id: '92', name: 'Papua Tengah' },
                        { id: '93', name: 'Papua Pegunungan' },
                        { id: '94', name: 'Papua Selatan' },
                        { id: '95', name: 'Papua Barat' },
                        { id: '96', name: 'Papua Barat Daya' },
                    ]);
                })
                .finally(() => setLoadingData(false));
        }
    }, [showModal]);

    const selectProvince = (province: Province) => {
        setLocation({ province: province.name });
        setShowModal(false);
        setSearchTerm('');
        // Reload page data so backend filters by location
        const currentPath = window.location.pathname + window.location.search;
        if (!currentPath.includes('lokasi=')) {
            router.visit(currentPath, { preserveScroll: true, preserveState: false });
        }
    };

    const selectAllIndonesia = () => {
        // Set location to "Indonesia" so badge shows it & IP detection won't re-trigger
        setLocation({ province: 'Indonesia' });
        setShowModal(false);
        setSearchTerm('');
        // Reload current page without location filter
        const currentPath = window.location.pathname + window.location.search;
        router.visit(currentPath, { preserveScroll: true, preserveState: false });
    };

    if (!showModal) return null;

    const filteredProvinces = provinces.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-cyan-700 to-teal-800 px-6 py-6 text-center">
                    <div className="w-14 h-14 mx-auto bg-white/20 rounded-2xl flex items-center justify-center mb-3">
                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-white">Pilih Provinsi</h2>
                    <p className="text-sm text-cyan-200 mt-1">
                        Pilih provinsi tempat kamu beriklan atau mencari barang
                    </p>
                </div>

                {/* Search */}
                <div className="px-4 pt-4 pb-2">
                    <div className="relative">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Cari provinsi..."
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cyan-700 focus:border-transparent transition-all"
                        />
                    </div>
                </div>

                {/* Province List */}
                <div className="px-2 pb-2 max-h-72 overflow-y-auto space-y-0.5">
                    {/* Seluruh Indonesia button */}
                    <button
                        onClick={selectAllIndonesia}
                        className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-cyan-800 hover:bg-cyan-50 transition-colors flex items-center gap-3 border-b border-gray-100 mb-1"
                    >
                        <svg className="w-5 h-5 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Seluruh Indonesia</span>
                    </button>

                    {loadingData ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="w-6 h-6 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : (
                        <>
                            {filteredProvinces.map((province) => (
                                <button
                                    key={province.id}
                                    onClick={() => selectProvince(province)}
                                    className="w-full text-left px-4 py-3 rounded-xl text-sm text-gray-700 hover:bg-cyan-50 hover:text-cyan-800 transition-colors"
                                >
                                    {province.name}
                                </button>
                            ))}
                            {filteredProvinces.length === 0 && (
                                <p className="text-center py-8 text-sm text-gray-400">
                                    Provinsi tidak ditemukan
                                </p>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                        {provinces.length} provinsi
                    </span>
                    <button
                        onClick={() => { setShowModal(false); setSearchTerm(''); }}
                        className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
}
