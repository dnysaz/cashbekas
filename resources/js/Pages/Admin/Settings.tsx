import AdminLayout from '@/Layouts/AdminLayout';
import { PageProps } from '@/types';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { storageUrl } from '@/utils';

interface SettingsData {
    site_name: string;
    site_logo: string | null;
    admin_email: string;
    seo_title: string;
    seo_description: string;
    seo_keywords: string;
    og_image: string | null;
    terms_and_conditions: string;
    privacy_policy: string;
    about: string;
    contact: string;
    moderation_required: boolean;
    max_listings_per_user: number;
    listing_active_days: number;
    listing_auto_approve: boolean;
    ai_moderation_enabled: boolean;
    deepseek_api_key: string;
    midtrans_server_key: string;
    midtrans_client_key: string;
    midtrans_is_production: boolean;
    credit_price: number;
    default_credits: number;
    tiktok_url: string | null;
    instagram_url: string | null;
    facebook_url: string | null;
}

interface SettingsPageProps extends Record<string, unknown> {
    settings: SettingsData;
    flash?: { success?: string };
}

type TabId = 'general' | 'seo' | 'ads' | 'content' | 'social' | 'moderation' | 'midtrans';

const TABS: { id: TabId; label: string; icon: string }[] = [
    { id: 'general', label: 'General', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
    { id: 'seo', label: 'SEO', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
    { id: 'ads', label: 'Ads', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { id: 'midtrans', label: 'Midtrans', icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z' },
    { id: 'social', label: 'Social', icon: 'M17 20h5v-2a3 3 0 00-3-3h-4a3 3 0 00-3 3v2H7a2 2 0 00-2 2v2a2 2 0 002 2h10a2 2 0 002-2v-2a2 2 0 00-2-2zM12 12a3 3 0 100-6 3 3 0 000 6z' },
    { id: 'content', label: 'Content', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { id: 'moderation', label: 'Moderation', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
];

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            type="button"
            onClick={() => onChange(!enabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                enabled ? 'bg-cyan-600' : 'bg-gray-700'
            }`}
        >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
            }`} />
        </button>
    );
}

function SectionCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-all">
            <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>
            <p className="text-xs text-gray-500 mb-4">{description}</p>
            {children}
        </div>
    );
}

function SaveButton({ saving, onClick }: { saving: boolean; onClick: () => void }) {
    return (
        <div className="flex justify-end pt-2">
            <button
                onClick={onClick}
                disabled={saving}
                className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded-xl transition-colors flex items-center gap-2"
            >
                {saving ? (
                    <>
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Saving...
                    </>
                ) : (
                    <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Save Settings
                    </>
                )}
            </button>
        </div>
    );
}

export default function AdminSettings({ settings }: PageProps<SettingsPageProps>) {
    const [activeTab, setActiveTab] = useState<TabId>('general');
    const [saving, setSaving] = useState(false);

    // ─── General State ──────────────────────────────
    const [siteName, setSiteName] = useState(settings.site_name);
    const [adminEmail, setAdminEmail] = useState(settings.admin_email);
    const [defaultCredits, setDefaultCredits] = useState(settings.default_credits);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newPasswordConfirmation, setNewPasswordConfirmation] = useState('');

    // ─── SEO State ──────────────────────────────────
    const [seoTitle, setSeoTitle] = useState(settings.seo_title);
    const [seoDescription, setSeoDescription] = useState(settings.seo_description);
    const [seoKeywords, setSeoKeywords] = useState(settings.seo_keywords);
    const [ogImagePreview, setOgImagePreview] = useState<string | null>(null);

    // ─── Content State ──────────────────────────────
    const [termsContent, setTermsContent] = useState(settings.terms_and_conditions);
    const [privacyContent, setPrivacyContent] = useState(settings.privacy_policy);
    const [aboutContent, setAboutContent] = useState(settings.about);
    const [contactContent, setContactContent] = useState(settings.contact);

    // ─── Ads State ──────────────────────────────────
    const [maxListings, setMaxListings] = useState(settings.max_listings_per_user);
    const [listingActiveDays, setListingActiveDays] = useState(settings.listing_active_days);

    // ─── Social Media State ───────────────────────────
    const [tiktokUrl, setTiktokUrl] = useState(settings.tiktok_url || '');
    const [instagramUrl, setInstagramUrl] = useState(settings.instagram_url || '');
    const [facebookUrl, setFacebookUrl] = useState(settings.facebook_url || '');
    const [adminEmailSocial, setAdminEmailSocial] = useState(settings.admin_email || '');

    // ─── Moderation State ───────────────────────────
    const [moderation, setModeration] = useState(settings.moderation_required);
    const [autoApprove, setAutoApprove] = useState(settings.listing_auto_approve);
    const [aiEnabled, setAiEnabled] = useState(settings.ai_moderation_enabled);
    const [apiKey, setApiKey] = useState('');

    // ─── Midtrans State ─────────────────────────────
    const [midtransServerKey, setMidtransServerKey] = useState('');
    const [midtransClientKey, setMidtransClientKey] = useState('');
    const [midtransProduction, setMidtransProduction] = useState(settings.midtrans_is_production);
    const [creditPrice, setCreditPrice] = useState(settings.credit_price || 5000);

    const hasApiKey = settings.deepseek_api_key.length > 0;
    const hasMidtransKeys = settings.midtrans_server_key.length > 0 && settings.midtrans_client_key.length > 0;
    const logoUrl = storageUrl(settings.site_logo);
    const ogImageUrl = storageUrl(settings.og_image);

    // ─── General Handlers ───────────────────────────

    const handleSaveGeneral = () => {
        setSaving(true);
        router.post(route('admin.settings.update-general'), {
            site_name: siteName,
            admin_email: adminEmail,
            default_credits: defaultCredits,
            current_password: currentPassword || undefined,
            new_password: newPassword || undefined,
            new_password_confirmation: newPasswordConfirmation || undefined,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);
                setCurrentPassword('');
                setNewPassword('');
                setNewPasswordConfirmation('');

            },
            onError: () => setSaving(false),
        });
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => setLogoPreview(reader.result as string);
        reader.readAsDataURL(file);

        const formData = new FormData();
        formData.append('logo', file);
        router.post(route('admin.settings.upload-logo'), formData, {
            preserveScroll: true,
            onSuccess: () => {

                setTimeout(() => setLogoPreview(null), 100);
            },
            onError: () => setLogoPreview(null),
        });
    };

    const handleRemoveLogo = () => {
        router.delete(route('admin.settings.remove-logo'), {
            preserveScroll: true,
            onSuccess: () => {},
        });
    };

    // ─── SEO Handlers ───────────────────────────────

    const handleSaveSeo = () => {
        setSaving(true);
        router.post(route('admin.settings.update-seo'), {
            seo_title: seoTitle,
            seo_description: seoDescription,
            seo_keywords: seoKeywords,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);

            },
            onError: () => setSaving(false),
        });
    };

    const handleOgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => setOgImagePreview(reader.result as string);
        reader.readAsDataURL(file);

        const formData = new FormData();
        formData.append('og_image', file);
        router.post(route('admin.settings.upload-og-image'), formData, {
            preserveScroll: true,
            onSuccess: () => {

                setTimeout(() => setOgImagePreview(null), 100);
            },
            onError: () => setOgImagePreview(null),
        });
    };

    const handleRemoveOgImage = () => {
        router.delete(route('admin.settings.remove-og-image'), {
            preserveScroll: true,
            onSuccess: () => {},
        });
    };

    // ─── Content Handlers ───────────────────────────

    const handleSaveContent = () => {
        setSaving(true);
        router.post(route('admin.settings.update-content'), {
            terms_and_conditions: termsContent,
            privacy_policy: privacyContent,
            about: aboutContent,
            contact: contactContent,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);

            },
            onError: () => setSaving(false),
        });
    };

    // ─── Social Media Handler ──────────────────────────

    const handleSaveSocial = () => {
        setSaving(true);
        router.post(route('admin.settings.update-social'), {
            tiktok_url: tiktokUrl || undefined,
            instagram_url: instagramUrl || undefined,
            facebook_url: facebookUrl || undefined,
            admin_email: adminEmailSocial || undefined,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);

            },
            onError: () => setSaving(false),
        });
    };

    // ─── Ads / Moderation Handlers ──────────────────

    const handleSaveAds = () => {
        setSaving(true);
        const payload: any = {
            moderation_required: moderation,
            listing_auto_approve: autoApprove,
            max_listings_per_user: maxListings,
            listing_active_days: listingActiveDays,
            ai_moderation_enabled: aiEnabled,
        };
        if (apiKey.trim()) {
            payload.deepseek_api_key = apiKey.trim();
        }
        router.post(route('admin.settings.update-ads'), payload, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);

            },
            onError: () => setSaving(false),
        });
    };

    // ─── Midtrans Handlers ─────────────────────────

    const handleSaveMidtrans = () => {
        setSaving(true);
        router.post(route('admin.settings.update-midtrans'), {
            midtrans_server_key: midtransServerKey || undefined,
            midtrans_client_key: midtransClientKey || undefined,
            midtrans_is_production: midtransProduction,
            credit_price: creditPrice,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSaving(false);

            },
            onError: () => setSaving(false),
        });
    };

    return (
        <AdminLayout>
            <Head title="Settings" />

            <div className="p-4 sm:p-6 lg:p-8">
                {/* Page Title */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white">Settings</h1>
                    <p className="text-gray-500 mt-1 text-sm">Configure CashBekas marketplace settings</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 mb-6 bg-gray-900 border border-gray-800 rounded-2xl p-1.5 overflow-x-auto">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                                activeTab === tab.id
                                    ? 'bg-cyan-600/10 text-cyan-400 border border-cyan-800/30'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                            }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={tab.icon} />
                            </svg>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="space-y-4">

                    {/* ═══════════════════════════════════════
                        GENERAL TAB
                    ═══════════════════════════════════════ */}
                    {activeTab === 'general' && (
                        <>
                            {/* Site Name */}
                            <SectionCard title="Site Name" description="Your marketplace name displayed across the site">
                                <input
                                    type="text"
                                    value={siteName}
                                    onChange={(e) => setSiteName(e.target.value)}
                                    className="w-full sm:w-96 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                />
                            </SectionCard>

                            {/* Logo */}
                            <SectionCard title="Site Logo" description="Upload your marketplace logo (JPEG, PNG, WebP, SVG, max 2MB)">
                                <div className="flex items-start gap-5">
                                    <div className="w-28 h-28 rounded-2xl bg-gray-800 border border-gray-700 flex items-center justify-center overflow-hidden shrink-0">
                                        {(logoPreview || logoUrl) ? (
                                            <img
                                                src={logoPreview || logoUrl}
                                                alt="Site logo"
                                                className="w-full h-full object-contain p-2"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center gap-1 text-gray-500">
                                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                <span className="text-xs">No logo</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl cursor-pointer text-sm text-gray-300 transition-colors">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                            </svg>
                                            Choose File
                                            <input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" onChange={handleLogoUpload} className="hidden" />
                                        </label>
                                        {(logoUrl || settings.site_logo) && (
                                            <button
                                                onClick={handleRemoveLogo}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 hover:text-red-300 transition-colors"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                Remove Logo
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </SectionCard>

                            {/* Admin Email */}
                            <SectionCard title="Admin Email" description="Primary email address for admin correspondence">
                                <input
                                    type="email"
                                    value={adminEmail}
                                    onChange={(e) => setAdminEmail(e.target.value)}
                                    className="w-full sm:w-96 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                />
                            </SectionCard>

                            {/* Default Credits */}
                            <SectionCard title="Default Credits" description="Jumlah kredit awal yang didapat user baru saat mendaftar">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="number"
                                        min={0}
                                        max={1000}
                                        value={defaultCredits}
                                        onChange={(e) => setDefaultCredits(parseInt(e.target.value) || 0)}
                                        className="w-24 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                    />
                                    <span className="text-sm text-gray-500">kredit per user baru</span>
                                </div>
                                <p className="text-xs text-gray-600 mt-2">
                                    1 kredit = 1 listing. User bisa beli kredit tambahan via Midtrans.
                                </p>
                            </SectionCard>

                            {/* Change Password */}
                            <SectionCard title="Change Password" description="Update your admin account password">
                                <div className="space-y-3 max-w-md">
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Current Password</label>
                                        <input
                                            type="password"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            placeholder="Enter current password"
                                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">New Password</label>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="Min 8 characters"
                                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Confirm New Password</label>
                                        <input
                                            type="password"
                                            value={newPasswordConfirmation}
                                            onChange={(e) => setNewPasswordConfirmation(e.target.value)}
                                            placeholder="Repeat new password"
                                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                        />
                                    </div>
                                </div>
                            </SectionCard>

                            <SaveButton saving={saving} onClick={handleSaveGeneral} />
                        </>
                    )}

                    {/* ═══════════════════════════════════════
                        SEO TAB
                    ═══════════════════════════════════════ */}
                    {activeTab === 'seo' && (
                        <>
                            {/* Meta Title */}
                            <SectionCard title="Meta Title" description="Title tag for search engines and browser tabs">
                                <input
                                    type="text"
                                    value={seoTitle}
                                    onChange={(e) => setSeoTitle(e.target.value)}
                                    placeholder="CashBekas — Jual Beli Barang Bekas di Indonesia"
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                />
                                <div className="flex items-center gap-2 mt-1.5">
                                    <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                seoTitle.length > 60 ? 'bg-yellow-500' : seoTitle.length > 50 ? 'bg-green-500' : 'bg-gray-600'
                                            }`}
                                            style={{ width: `${Math.min(100, (seoTitle.length / 60) * 100)}%` }}
                                        />
                                    </div>
                                    <span className={`text-xs ${seoTitle.length > 60 ? 'text-yellow-400' : 'text-gray-500'}`}>
                                        {seoTitle.length}/60
                                    </span>
                                </div>
                            </SectionCard>

                            {/* Meta Description */}
                            <SectionCard title="Meta Description" description="Snippet shown under your page title in search results">
                                <textarea
                                    value={seoDescription}
                                    onChange={(e) => setSeoDescription(e.target.value)}
                                    rows={4}
                                    placeholder="Tempat jual beli barang bekas terpercaya di Indonesia..."
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-none"
                                />
                                <div className="flex items-center gap-2 mt-1.5">
                                    <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                seoDescription.length > 160 ? 'bg-yellow-500' : seoDescription.length > 120 ? 'bg-green-500' : 'bg-gray-600'
                                            }`}
                                            style={{ width: `${Math.min(100, (seoDescription.length / 160) * 100)}%` }}
                                        />
                                    </div>
                                    <span className={`text-xs ${seoDescription.length > 160 ? 'text-yellow-400' : 'text-gray-500'}`}>
                                        {seoDescription.length}/160
                                    </span>
                                </div>
                            </SectionCard>

                            {/* Meta Keywords */}
                            <SectionCard title="Meta Keywords" description="Keywords separated by commas to help search engines understand your content">
                                <textarea
                                    value={seoKeywords}
                                    onChange={(e) => setSeoKeywords(e.target.value)}
                                    rows={3}
                                    placeholder="jual beli, barang bekas, second hand, thrift, marketplace indonesia"
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-none"
                                />
                                <p className="text-xs text-gray-600 mt-1">
                                    {seoKeywords ? seoKeywords.split(',').length : 0} keywords
                                </p>
                            </SectionCard>

                            {/* OG Image */}
                            <SectionCard title="Open Graph Image" description="Image displayed when your site is shared on social media (1200×630px recommended)">
                                <div className="flex items-start gap-4">
                                    <div className="w-40 h-28 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center overflow-hidden shrink-0">
                                        {(ogImagePreview || ogImageUrl) ? (
                                            <img
                                                src={ogImagePreview || ogImageUrl}
                                                alt="OG Image preview"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center gap-1 text-gray-500">
                                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                <span className="text-xs">No image</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl cursor-pointer text-sm text-gray-300 transition-colors">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                            </svg>
                                            Choose Image
                                            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleOgImageUpload} className="hidden" />
                                        </label>
                                        {(ogImageUrl || settings.og_image) && (
                                            <button
                                                onClick={handleRemoveOgImage}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 hover:text-red-300 transition-colors"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                Remove Image
                                            </button>
                                        )}
                                        <p className="text-xs text-gray-600">JPEG, PNG, or WebP. Max 2MB.</p>
                                    </div>
                                </div>
                            </SectionCard>

                            {/* SEO Preview Card */}
                            <SectionCard title="Search Result Preview" description="How your page will appear in Google search results">
                                <div className="max-w-[600px] bg-white rounded-xl p-4 border border-gray-200">
                                    <div className="flex gap-4">
                                        <div className="flex-1 min-w-0">
                                            {/* URL breadcrumb */}
                                            <div className="flex items-center gap-1 text-[14px] text-[#006621] mb-0.5">
                                                <span className="w-3.5 h-3.5 rounded-full bg-gray-300 shrink-0" />
                                                <span className="truncate">{window.location.hostname}</span>
                                            </div>
                                            {/* Title */}
                                            <p className="text-[20px] text-[#1a0dab] hover:text-[#1a0dab] hover:underline font-normal leading-snug cursor-pointer truncate">
                                                {seoTitle || 'Site Title'}
                                            </p>
                                            {/* Description */}
                                            <p className="text-[14px] text-[#4d5156] leading-5 mt-0.5 line-clamp-2">
                                                {seoDescription || 'Site description will appear here...'}
                                            </p>
                                        </div>
                                        {/* OG Image thumbnail */}
                                        {(ogImagePreview || ogImageUrl) && (
                                            <div className="w-[92px] h-[92px] rounded-lg overflow-hidden shrink-0 mt-0.5 border border-gray-100">
                                                <img
                                                    src={ogImagePreview || ogImageUrl}
                                                    alt="OG"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </SectionCard>

                            <SaveButton saving={saving} onClick={handleSaveSeo} />
                        </>
                    )}

                    {/* ═══════════════════════════════════════
                        ADS TAB
                    ═══════════════════════════════════════ */}
                    {activeTab === 'ads' && (
                        <>
                            <SectionCard title="Max Listings per User" description="Maximum number of listings a single user can create">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="number"
                                        min={1}
                                        max={100}
                                        value={maxListings}
                                        onChange={(e) => setMaxListings(parseInt(e.target.value) || 1)}
                                        className="w-24 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                    />
                                    <span className="text-sm text-gray-500">listings per user</span>
                                </div>
                            </SectionCard>

                            <SectionCard title="Listing Active Period" description="How long a listing stays active before being automatically deactivated">
                                <div className="flex items-center gap-4">
                                    <select
                                        value={listingActiveDays}
                                        onChange={(e) => setListingActiveDays(parseInt(e.target.value))}
                                        className="w-48 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 cursor-pointer"
                                    >
                                        <option value={15}>15 Days</option>
                                        <option value={30}>30 Days</option>
                                        <option value={45}>45 Days</option>
                                        <option value={60}>60 Days</option>
                                    </select>
                                    <span className="text-sm text-gray-500">After this period, listings will be auto-deactivated</span>
                                </div>
                            </SectionCard>

                            <SaveButton saving={saving} onClick={handleSaveAds} />
                        </>
                    )}

                    {/* ═══════════════════════════════════════
                        MIDTRANS TAB
                    ═══════════════════════════════════════ */}
                    {activeTab === 'midtrans' && (
                        <>
                            <SectionCard title="Midtrans Payment Gateway" description="Configure your Midtrans payment gateway integration for credit purchases">
                                <div className="space-y-5 max-w-lg">
                                    {/* Connection Status */}
                                    <div className="flex items-center gap-3 p-3 bg-gray-800/50 border border-gray-700/50 rounded-xl">
                                        {hasMidtransKeys ? (
                                            <>
                                                <span className="w-2.5 h-2.5 rounded-full bg-green-400 shrink-0" />
                                                <div>
                                                    <p className="text-sm text-gray-300 font-medium">Connected</p>
                                                    <p className="text-xs text-gray-500">Midtrans payment gateway is configured</p>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 shrink-0" />
                                                <div>
                                                    <p className="text-sm text-gray-300 font-medium">Not Configured</p>
                                                    <p className="text-xs text-gray-500">Enter your Server Key and Client Key below</p>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* Server Key */}
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1.5">Server Key</label>
                                        <input
                                            type="password"
                                            value={midtransServerKey}
                                            onChange={(e) => setMidtransServerKey(e.target.value)}
                                            placeholder={settings.midtrans_server_key ? '••••••••••••••••' : 'Midtrans Server Key'}
                                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 placeholder:text-gray-600"
                                        />
                                        {settings.midtrans_server_key && (
                                            <p className="text-xs text-gray-600 mt-1">Leave empty to keep the current key</p>
                                        )}
                                    </div>

                                    {/* Client Key */}
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1.5">Client Key</label>
                                        <input
                                            type="text"
                                            value={midtransClientKey}
                                            onChange={(e) => setMidtransClientKey(e.target.value)}
                                            placeholder={settings.midtrans_client_key ? '••••••••••••••••' : 'Midtrans Client Key'}
                                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 placeholder:text-gray-600"
                                        />
                                        {settings.midtrans_client_key && (
                                            <p className="text-xs text-gray-600 mt-1">Leave empty to keep the current key</p>
                                        )}
                                    </div>

                                    {/* Environment Toggle */}
                                    <div className="flex items-center justify-between py-2">
                                        <div>
                                            <p className="text-sm text-gray-300">Production Mode</p>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {midtransProduction
                                                    ? 'Using production environment (real payments)'
                                                    : 'Using sandbox environment (test payments)'
                                                }
                                            </p>
                                        </div>
                                        <Toggle enabled={midtransProduction} onChange={setMidtransProduction} />
                                    </div>

                                    {/* Credit Price */}
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1.5">Harga per Kredit (Rp)</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="number"
                                                min={1000}
                                                max={1000000}
                                                value={creditPrice}
                                                    onChange={(e) => setCreditPrice(parseInt(e.target.value) || 5000)}
                                                className="w-32 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                            />
                                            <span className="text-sm text-gray-500">IDR 1 kredit = 1 listing slot</span>
                                        </div>
                                        <p className="text-xs text-gray-600 mt-1">Harga per kredit dalam Rupiah.</p>
                                    </div>

                                    {/* Info Box */}
                                    <div className="p-3 bg-gray-800/30 border border-gray-700/30 rounded-xl">
                                        <div className="flex items-start gap-2.5">
                                            <svg className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <div>
                                                <p className="text-xs text-gray-500">
                                                    <span className="text-gray-400 font-medium">Current price: </span>
                                                    Rp {creditPrice.toLocaleString('id-ID')} per kredit (1 kredit = 1 listing slot)
                                                </p>
                                                <p className="text-xs text-gray-600 mt-1">
                                                    Users get <strong className="text-gray-400">5 free credits</strong> every month (reset on the 1st).
                                                    Additional credits can be purchased via Midtrans payment.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SectionCard>

                            <SaveButton saving={saving} onClick={handleSaveMidtrans} />
                        </>
                    )}

                    {/* ═══════════════════════════════════════
                        CONTENT TAB
                    ═══════════════════════════════════════ */}
                    {activeTab === 'content' && (
                        <>
                            <SectionCard title="Terms and Conditions" description="Legal terms that users must agree to">
                                <textarea
                                    value={termsContent}
                                    onChange={(e) => setTermsContent(e.target.value)}
                                    rows={12}
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-y"
                                />
                            </SectionCard>

                            <SectionCard title="Privacy Policy" description="How user data is collected, used, and protected">
                                <textarea
                                    value={privacyContent}
                                    onChange={(e) => setPrivacyContent(e.target.value)}
                                    rows={12}
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-y"
                                />
                            </SectionCard>

                            <SectionCard title="About Us" description="Information about your marketplace">
                                <textarea
                                    value={aboutContent}
                                    onChange={(e) => setAboutContent(e.target.value)}
                                    rows={12}
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-y"
                                />
                            </SectionCard>

                            <SectionCard title="Contact" description="Contact information displayed to users">
                                <textarea
                                    value={contactContent}
                                    onChange={(e) => setContactContent(e.target.value)}
                                    rows={12}
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-y"
                                />
                            </SectionCard>

                            <SaveButton saving={saving} onClick={handleSaveContent} />
                        </>
                    )}

                    {/* ═══════════════════════════════════════
                        SOCIAL TAB
                    ═══════════════════════════════════════ */}
                    {activeTab === 'social' && (
                        <>
                            <SectionCard title="TikTok" description="TikTok profile URL for footer social links">
                                <input
                                    type="url"
                                    value={tiktokUrl}
                                    onChange={(e) => setTiktokUrl(e.target.value)}
                                    placeholder="https://tiktok.com/@yourusername"
                                    className="w-full sm:w-96 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                />
                                {settings.tiktok_url && (
                                    <p className="text-xs text-gray-600 mt-1">Leave empty to keep the current value.</p>
                                )}
                            </SectionCard>

                            <SectionCard title="Instagram" description="Instagram profile URL for footer social links">
                                <input
                                    type="url"
                                    value={instagramUrl}
                                    onChange={(e) => setInstagramUrl(e.target.value)}
                                    placeholder="https://instagram.com/yourusername"
                                    className="w-full sm:w-96 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                />
                                {settings.instagram_url && (
                                    <p className="text-xs text-gray-600 mt-1">Leave empty to keep the current value.</p>
                                )}
                            </SectionCard>

                            <SectionCard title="Facebook" description="Facebook page URL for footer social links">
                                <input
                                    type="url"
                                    value={facebookUrl}
                                    onChange={(e) => setFacebookUrl(e.target.value)}
                                    placeholder="https://facebook.com/yourpage"
                                    className="w-full sm:w-96 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                />
                                {settings.facebook_url && (
                                    <p className="text-xs text-gray-600 mt-1">Leave empty to keep the current value.</p>
                                )}
                            </SectionCard>

                            <SectionCard title="Admin Email" description="Email address for admin correspondence (displayed in footer)">
                                <input
                                    type="email"
                                    value={adminEmailSocial}
                                    onChange={(e) => setAdminEmailSocial(e.target.value)}
                                    placeholder="admin@cashbekas.com"
                                    className="w-full sm:w-96 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                                />
                                {settings.admin_email && (
                                    <p className="text-xs text-gray-600 mt-1">Leave empty to keep the current value.</p>
                                )}
                            </SectionCard>

                            <SaveButton saving={saving} onClick={handleSaveSocial} />
                        </>
                    )}

                    {/* ═══════════════════════════════════════
                        MODERATION TAB
                    ═══════════════════════════════════════ */}
                    {activeTab === 'moderation' && (
                        <>
                            <SectionCard title="Listing Moderation" description="Configure whether new listings require moderation before going live">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-300">Require Moderation</p>
                                        <p className="text-xs text-gray-500 mt-0.5">New listings must be approved by admin before publishing</p>
                                    </div>
                                    <Toggle enabled={moderation} onChange={setModeration} />
                                </div>
                                {moderation && (
                                    <div className="mt-4 pt-4 border-t border-gray-800">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-300">Auto Approve</p>
                                                <p className="text-xs text-gray-500 mt-0.5">Automatically approve listings from trusted users</p>
                                            </div>
                                            <Toggle enabled={autoApprove} onChange={setAutoApprove} />
                                        </div>
                                    </div>
                                )}
                            </SectionCard>

                            <SectionCard title="AI Moderation" description="Use AI (DeepSeek) for smarter content analysis">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <p className="text-sm text-gray-300">AI Moderation Active</p>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {aiEnabled
                                                ? 'AI will analyze listing content for suspicious patterns'
                                                : 'Only local keyword filtering will be used'
                                            }
                                        </p>
                                    </div>
                                    <Toggle enabled={aiEnabled} onChange={setAiEnabled} />
                                </div>

                                <div className="mb-4 p-3 bg-gray-800/50 border border-gray-700/50 rounded-xl">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs text-gray-500 font-medium">API Key Status</span>
                                        {hasApiKey ? (
                                            <span className="text-xs text-green-400 flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                                                Connected
                                            </span>
                                        ) : (
                                            <span className="text-xs text-yellow-400 flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                                                Not configured
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="password"
                                            placeholder={hasApiKey ? '••••••••••••••••' : 'sk-...'}
                                            value={apiKey}
                                            onChange={(e) => setApiKey(e.target.value)}
                                            className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 placeholder:text-gray-600"
                                        />
                                        {apiKey && (
                                            <button
                                                type="button"
                                                onClick={() => setApiKey('')}
                                                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                                            >
                                                Clear
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-600 mt-2">
                                        {hasApiKey
                                            ? 'Leave empty to keep the current API key'
                                            : 'Enter a DeepSeek API key to enable AI moderation'
                                        }
                                    </p>
                                </div>

                                <div className="p-3 bg-gray-800/30 border border-gray-700/30 rounded-xl">
                                    <div className="flex items-start gap-2.5">
                                        <svg className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <div>
                                            <p className="text-xs text-gray-500">
                                                <span className="text-gray-400 font-medium">Current mode: </span>
                                                {aiEnabled && hasApiKey
                                                    ? 'AI + Keywords — local keyword filtering + DeepSeek AI for intelligent content analysis'
                                                    : aiEnabled && !hasApiKey
                                                    ? 'Keywords only — AI is enabled but no API key is set, only local keyword filtering is active'
                                                    : 'Keywords only — AI is disabled, only local keyword filtering is used'
                                                }
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </SectionCard>

                            <SaveButton saving={saving} onClick={handleSaveAds} />
                        </>
                    )}

                </div>
            </div>
        </AdminLayout>
    );
}
