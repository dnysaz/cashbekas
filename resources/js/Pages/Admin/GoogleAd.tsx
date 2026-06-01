import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
interface GoogleAdPageProps {
    adScripts: {
        search: string;
        home_top: string;
        between: string;
        detail: string;
        detail_top: string;
        footer: string;
    };
    analyticsCode: string;
    adEnabled: {
        search: boolean;
        home_top: boolean;
        between: boolean;
        detail: boolean;
        detail_top: boolean;
        footer: boolean;
    };
    analyticsEnabled: boolean;
}

type TabKey = 'search' | 'home_top' | 'between' | 'detail' | 'detail_top' | 'footer' | 'analytics';

interface Tab {
    key: TabKey;
    label: string;
    icon: string;
    description: string;
    placeholder: string;
    previewLabel: string;
}

const tabs: Tab[] = [
    {
        key: 'search',
        label: 'Search',
        icon: '🔍',
        description: 'Tampil di bagian bawah halaman hasil pencarian (SearchResults).',
        placeholder: 'Script iklan untuk halaman pencarian...',
        previewLabel: 'Bagian bawah halaman Search',
    },
    {
        key: 'home_top',
        label: 'Home Top',
        icon: '🏠',
        description: 'Tampil di bagian atas halaman utama (Home), di bawah hero section.',
        placeholder: 'Script iklan untuk halaman utama...',
        previewLabel: 'Atas halaman Home',
    },
    {
        key: 'between',
        label: 'Between Ads',
        icon: '📋',
        description: 'Tampil di antara daftar iklan pada grid (setelah beberapa item).',
        placeholder: 'Script iklan untuk sela-sela daftar...',
        previewLabel: 'Sela-sela grid iklan',
    },
    {
        key: 'detail',
        label: 'Detail Ad',
        icon: '📄',
        description: 'Tampil di halaman detail iklan (Listing Detail), di bawah deskripsi.',
        placeholder: 'Script iklan untuk halaman detail...',
        previewLabel: 'Bawah deskripsi Detail Iklan',
    },
    {
        key: 'detail_top',
        label: 'Detail Top',
        icon: '📰',
        description: 'Tampil di atas breadcrumb halaman detail iklan (Listing Detail), sebelum navigasi halaman.',
        placeholder: 'Script iklan untuk atas breadcrumb detail...',
        previewLabel: 'Atas breadcrumb Detail Iklan',
    },
    {
        key: 'footer',
        label: 'Footer',
        icon: '📌',
        description: 'Tampil di atas footer pada semua halaman.',
        placeholder: 'Script iklan untuk area footer...',
        previewLabel: 'Atas Footer',
    },
    {
        key: 'analytics',
        label: 'Analytics',
        icon: '📊',
        description: 'Kode Google Analytics / script lain yang akan disisipkan di dalam tag <head>.',
        placeholder: '<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXXXXX\');\n</script>',
        previewLabel: 'Disisipkan di <head>',
    },
];

export default function AdminGoogleAd({ adScripts, analyticsCode, adEnabled, analyticsEnabled }: GoogleAdPageProps) {
    const [activeTab, setActiveTab] = useState<TabKey>('search');
    const [scripts, setScripts] = useState(adScripts);
    const [analytics, setAnalytics] = useState(analyticsCode);
    const [enabled, setEnabled] = useState(adEnabled);
    const [analyticsOn, setAnalyticsOn] = useState(analyticsEnabled);
    const [saving, setSaving] = useState(false);
    const [showExamples, setShowExamples] = useState<string>('');

    const currentTab = tabs.find((t) => t.key === activeTab)!;
    const currentValue = activeTab === 'analytics' ? analytics : scripts[activeTab];
    const currentEnabled = activeTab === 'analytics' ? analyticsOn : enabled[activeTab];

    const handleValueChange = (val: string) => {
        if (activeTab === 'analytics') {
            setAnalytics(val);
        } else {
            setScripts((prev) => ({ ...prev, [activeTab]: val }));
        }
    };

    const toggleEnabled = () => {
        if (activeTab === 'analytics') {
            setAnalyticsOn((prev) => !prev);
        } else {
            setEnabled((prev) => ({ ...prev, [activeTab]: !prev[activeTab] }));
        }
    };

    const exampleScripts: Record<TabKey, { label: string; script: string }[]> = {
        search: [
            { label: 'Dummy Gradient Banner', script: '<div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px;"><span style="color: rgba(255,255,255,0.7); font-size: 11px; letter-spacing: 2px; text-transform: uppercase;">Sponsored</span><span style="color: white; font-family: sans-serif; font-size: 16px; font-weight: 700;">Iklan Google — 728×90</span><span style="color: rgba(255,255,255,0.5); font-size: 11px;">cashbekas.com</span></div>' },
            { label: 'Dummy Border Banner', script: '<div style="border: 2px dashed #d1d5db; border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px; background: #f9fafb;"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5"><path d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg><span style="color: #6b7280; font-size: 13px; font-weight: 600;">Area Iklan</span><span style="color: #9ca3af; font-size: 11px;">728 × 90 px</span></div>' },
        ],
        home_top: [
            { label: 'Dummy Gradient Banner', script: '<div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px;"><span style="color: rgba(255,255,255,0.7); font-size: 11px; letter-spacing: 2px; text-transform: uppercase;">Sponsored</span><span style="color: white; font-family: sans-serif; font-size: 16px; font-weight: 700;">Iklan Google — 728×90</span><span style="color: rgba(255,255,255,0.5); font-size: 11px;">cashbekas.com</span></div>' },
            { label: 'Dummy Border Banner', script: '<div style="border: 2px dashed #d1d5db; border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px; background: #f9fafb;"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5"><path d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg><span style="color: #6b7280; font-size: 13px; font-weight: 600;">Area Iklan</span><span style="color: #9ca3af; font-size: 11px;">728 × 90 px</span></div>' },
        ],
        between: [
            { label: 'Dummy Gradient Banner', script: '<div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px;"><span style="color: rgba(255,255,255,0.7); font-size: 11px; letter-spacing: 2px; text-transform: uppercase;">Sponsored</span><span style="color: white; font-family: sans-serif; font-size: 16px; font-weight: 700;">Iklan Google — 728×90</span><span style="color: rgba(255,255,255,0.5); font-size: 11px;">cashbekas.com</span></div>' },
            { label: 'Dummy Border Banner', script: '<div style="border: 2px dashed #d1d5db; border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px; background: #f9fafb;"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5"><path d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg><span style="color: #6b7280; font-size: 13px; font-weight: 600;">Area Iklan</span><span style="color: #9ca3af; font-size: 11px;">728 × 90 px</span></div>' },
        ],
        detail: [
            { label: 'Dummy Gradient Banner', script: '<div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px;"><span style="color: rgba(255,255,255,0.7); font-size: 11px; letter-spacing: 2px; text-transform: uppercase;">Sponsored</span><span style="color: white; font-family: sans-serif; font-size: 16px; font-weight: 700;">Iklan Google — 728×90</span><span style="color: rgba(255,255,255,0.5); font-size: 11px;">cashbekas.com</span></div>' },
            { label: 'Dummy Border Banner', script: '<div style="border: 2px dashed #d1d5db; border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px; background: #f9fafb;"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5"><path d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg><span style="color: #6b7280; font-size: 13px; font-weight: 600;">Area Iklan</span><span style="color: #9ca3af; font-size: 11px;">728 × 90 px</span></div>' },
        ],
        detail_top: [
            { label: 'Dummy Gradient Banner', script: '<div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px;"><span style="color: rgba(255,255,255,0.7); font-size: 11px; letter-spacing: 2px; text-transform: uppercase;">Sponsored</span><span style="color: white; font-family: sans-serif; font-size: 16px; font-weight: 700;">Iklan Google — 728×90</span><span style="color: rgba(255,255,255,0.5); font-size: 11px;">cashbekas.com</span></div>' },
            { label: 'Dummy Border Banner', script: '<div style="border: 2px dashed #d1d5db; border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px; background: #f9fafb;"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5"><path d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg><span style="color: #6b7280; font-size: 13px; font-weight: 600;">Area Iklan</span><span style="color: #9ca3af; font-size: 11px;">728 × 90 px</span></div>' },
        ],
        footer: [
            { label: 'Dummy Gradient Banner', script: '<div style="background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%); border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px;"><span style="color: rgba(255,255,255,0.7); font-size: 11px; letter-spacing: 2px; text-transform: uppercase;">Sponsored</span><span style="color: white; font-family: sans-serif; font-size: 16px; font-weight: 700;">Iklan Google — 728×90</span><span style="color: rgba(255,255,255,0.5); font-size: 11px;">cashbekas.com</span></div>' },
            { label: 'Dummy Border Banner', script: '<div style="border: 2px dashed #d1d5db; border-radius: 12px; padding: 24px 40px; text-align: center; min-height: 90px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px; background: #f9fafb;"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5"><path d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg><span style="color: #6b7280; font-size: 13px; font-weight: 600;">Area Iklan</span><span style="color: #9ca3af; font-size: 11px;">728 × 90 px</span></div>' },
        ],
        analytics: [
            { label: 'Google Analytics (GA4) — Template', script: '<!-- Google tag (gtag.js) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'G-XXXXXXXXXX\');\n</script>' },
            { label: 'Google Tag Manager — Template', script: '<!-- Google Tag Manager -->\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({\'gtm.start\':\nnew Date().getTime(),event:\'gtm.js\'});var f=d.getElementsByTagName(s)[0],\nj=d.createElement(s),dl=l!=\'dataLayer\'?\'&l=\'+l:\'\';j.async=true;j.src=\n\'https://www.googletagmanager.com/gtm.js?id=\'+i+dl;f.parentNode.insertBefore(j,f);\n})(window,document,\'script\',\'dataLayer\',\'GTM-XXXXXXX\');</script>\n<!-- End Google Tag Manager -->' },
        ],
    };

    const handleSave = () => {
        setSaving(true);
        const payload = {
            ...scripts,
            analytics_code: analytics,
            ad_enabled: enabled,
            analytics_enabled: analyticsOn,
        };
        router.post(route('admin.google-ads.update'), payload, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setSaving(false);

            },
            onError: () => setSaving(false),
        });
    };

    return (
        <AdminLayout>
            <Head title="Google Ad & Analytics — Admin" />

            <div className="p-4 sm:p-6 lg:p-8">
                {/* Page Title */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-white">Google Ad & Analytics</h1>
                    <p className="text-gray-500 mt-1 text-sm">Kelola kode script iklan Google AdSense dan Analytics untuk setiap posisi halaman</p>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 mb-6">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                                activeTab === tab.key
                                    ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-700/40'
                                    : 'bg-gray-800/50 text-gray-400 border border-gray-800 hover:bg-gray-800 hover:text-gray-200'
                            }`}
                        >
                            <span className="text-base">{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="space-y-6">
                    {/* Script Input */}
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                        <div className="flex items-start justify-between mb-1">
                            <div>
                                <h3 className="text-sm font-semibold text-white">
                                    {currentTab.icon} {currentTab.label}
                                </h3>
                                <p className="text-xs text-gray-500 mt-1">{currentTab.description}</p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0 ml-4">
                                {/* Toggle Switch */}
                                <button
                                    type="button"
                                    onClick={toggleEnabled}
                                    className={`relative w-10 h-6 rounded-full transition-colors duration-200 ${
                                        currentEnabled ? 'bg-cyan-600' : 'bg-gray-700'
                                    }`}
                                >
                                    <span
                                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                                            currentEnabled ? 'translate-x-4' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                                <span className={`text-xs font-medium ${currentEnabled ? 'text-green-400' : 'text-gray-500'}`}>
                                    {currentEnabled ? 'Aktif' : 'Nonaktif'}
                                </span>
                                <div className={`w-2 h-2 rounded-full ${currentValue.trim() ? 'bg-green-400' : 'bg-gray-600'}`} />
                                <span className="text-xs text-gray-500 whitespace-nowrap">
                                    {currentValue.trim() ? 'Terpasang' : 'Kosong'}
                                </span>
                            </div>
                        </div>

                        <textarea
                            value={currentValue}
                            onChange={(e) => handleValueChange(e.target.value)}
                            rows={8}
                            placeholder={currentTab.placeholder}
                            className="w-full mt-3 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-600 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-y"
                        />

                        {/* Example Scripts */}
                        <div className="mt-3">
                            <button
                                type="button"
                                onClick={() => setShowExamples(showExamples === currentTab.key ? '' : currentTab.key)}
                                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors"
                            >
                                <svg className={`w-3.5 h-3.5 transition-transform ${showExamples === currentTab.key ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                                Isi Contoh Script
                            </button>

                            {showExamples === currentTab.key && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {exampleScripts[currentTab.key]?.map((ex, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => handleValueChange(ex.script)}
                                            className="px-3 py-1.5 bg-gray-800 border border-gray-700 hover:border-cyan-700/50 rounded-lg text-xs text-gray-400 hover:text-cyan-300 transition-all"
                                        >
                                            {ex.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                        <h3 className="text-sm font-semibold text-white mb-1">Pratinjau</h3>
                        <p className="text-xs text-gray-500 mb-4">{currentTab.previewLabel}</p>
                        <div className="bg-gray-800/50 border border-dashed border-gray-700 rounded-xl p-6 text-center">
                            {currentValue.trim() ? (
                                <div className="text-xs text-gray-500">
                                    <svg className="w-8 h-8 mx-auto mb-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                                    </svg>
                                    <p>Iklan akan ditampilkan di sini</p>
                                </div>
                            ) : (
                                <div className="text-xs text-gray-600">
                                    <svg className="w-8 h-8 mx-auto mb-2 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <p>Area kosong — {activeTab === 'analytics' ? 'tidak ada script yang disisipkan' : 'iklan tidak tampil'}</p>
                                </div>
                            )}
                            <p className="text-[10px] text-gray-700 mt-2">
                                {activeTab === 'analytics' ? '— Analytics / meta script —' : '728 × 90 px — Google Ad'}
                            </p>
                        </div>
                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg ${
                                currentEnabled
                                    ? 'bg-green-600/10 text-green-400'
                                    : 'bg-gray-800 text-gray-500'
                            }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${currentEnabled ? 'bg-green-400' : 'bg-gray-600'}`} />
                                {currentEnabled
                                    ? activeTab === 'analytics' ? 'Analytics aktif' : 'Iklan tampil di publik'
                                    : activeTab === 'analytics' ? 'Analytics nonaktif' : 'Iklan disembunyikan dari publik'}
                            </span>
                        </div>
                    </div>

                    {/* Save */}
                    <div className="flex justify-end pt-2">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded-xl transition-colors flex items-center gap-2"
                        >
                            {saving ? (
                                <>
                                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Menyimpan Semua...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Simpan Semua Perubahan
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
