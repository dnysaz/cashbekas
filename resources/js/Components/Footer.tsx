import GoogleAdBanner from '@/Components/GoogleAdBanner';
import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface Category {
    id: number;
    name: string;
    slug: string;
    icon: string | null;
    children: Array<{
        id: number;
        name: string;
        slug: string;
        icon: string | null;
    }>;
}

interface FooterSettings {
    tiktok: string;
    instagram: string;
    facebook: string;
    email: string;
    admin_email: string;
}

export default function Footer() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [settings, setSettings] = useState<FooterSettings>({
        tiktok: '#',
        instagram: '#',
        facebook: '#',
        email: 'admin@cashbekas.com',
        admin_email: 'admin@cashbekas.com',
    });
    const [openCategories, setOpenCategories] = useState<Set<number>>(new Set());

    useEffect(() => {
        // Fetch categories
        fetch('/api/footer/categories')
            .then(response => response.json())
            .then(data => setCategories(data))
            .catch(error => console.error('Error fetching categories:', error));

        // Fetch settings
        fetch('/api/footer/settings')
            .then(response => response.json())
            .then(data => setSettings(data))
            .catch(error => console.error('Error fetching settings:', error));
    }, []);

    const toggleCategory = (categoryId: number) => {
        setOpenCategories(prev => {
            const newSet = new Set(prev);
            if (newSet.has(categoryId)) {
                newSet.delete(categoryId);
            } else {
                newSet.add(categoryId);
            }
            return newSet;
        });
    };

    return (
        <>
            {/* Google Ad — Footer */}
            <GoogleAdBanner position="footer" />

            <footer className="bg-gray-900 text-gray-400">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {/* Brand */}
                        <div className="col-span-2 md:col-span-1">
                            <Link href="/" className="inline-flex items-center gap-2 mb-4">
                                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-700 to-teal-800 rounded-lg">
                                    <span className="text-white font-bold text-sm">C</span>
                                </div>
                                <span className="text-lg font-bold text-white">CashBekas</span>
                            </Link>
                            <p className="text-sm leading-relaxed">
                                Platform jual beli barang bekas terpercaya di Indonesia.
                                Temukan barang impianmu dengan harga terbaik.
                            </p>
                        </div>

                        {/* Categories Section with Accordion */}
                        <div>
                            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                                Kategori
                            </h3>
                            <ul className="space-y-2.5">
                                {categories.map((category) => (
                                    <li key={`cat-${category.id}`}>
                                        <div className="flex items-center">
                                            <Link 
                                                href={`/search?kategori=${category.slug}`} 
                                                className="text-sm hover:text-cyan-600 transition-colors flex-1"
                                            >
                                                {category.name}
                                            </Link>
                                            {category.children.length > 0 && (
                                                <button
                                                    onClick={() => toggleCategory(category.id)}
                                                    className="text-gray-400 hover:text-white transition-colors"
                                                >
                                                    <svg 
                                                        xmlns="http://www.w3.org/2000/svg" 
                                                        className={`h-4 w-4 transition-transform ${openCategories.has(category.id) ? 'rotate-180' : ''}`}
                                                        fill="none" 
                                                        viewBox="0 0 24 24" 
                                                        stroke="currentColor"
                                                    >
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>
                                        {category.children.length > 0 && openCategories.has(category.id) && (
                                            <ul className="mt-2 ml-4 space-y-1.5">
                                                {category.children.map((child) => (
                                                    <li key={`child-${child.id}`}>
                                                        <Link 
                                                            href={`/search?kategori=${child.slug}`} 
                                                            className="text-sm hover:text-cyan-600 transition-colors block"
                                                        >
                                                            {child.name}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Static Links Section */}
                        <div>
                            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                                Bantuan
                            </h3>
                            <ul className="space-y-2.5">
                                <li>
                                    <Link href="/contact" className="text-sm hover:text-cyan-600 transition-colors">
                                        Pusat Bantuan
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/privacy" className="text-sm hover:text-cyan-600 transition-colors">
                                        Keamanan
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/about" className="text-sm hover:text-cyan-600 transition-colors">
                                        Panduan
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/contact" className="text-sm hover:text-cyan-600 transition-colors">
                                        Hubungi Kami
                                    </Link>
                                </li>
                                <li>
                                    <Link href="#" className="text-sm hover:text-cyan-600 transition-colors">
                                        FAQ
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Company Section */}
                        <div>
                            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                                Perusahaan
                            </h3>
                            <ul className="space-y-2.5">
                                <li>
                                    <Link href="/about" className="text-sm hover:text-cyan-600 transition-colors">
                                        Tentang Kami
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/privacy" className="text-sm hover:text-cyan-600 transition-colors">
                                        Kebijakan Privasi
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/terms" className="text-sm hover:text-cyan-600 transition-colors">
                                        Syarat & Ketentuan
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Bottom bar with social media */}
                    <div className="mt-12 pt-8 border-t border-gray-800">
                        <div className="flex flex-col items-center text-center sm:flex-row sm:justify-between">
                            <p>© 2026 CashBekas. All rights reserved.</p>
                            <div className="flex space-x-4 mt-4 sm:mt-0">
                                <a 
                                    href={settings.tiktok} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-gray-400 hover:text-cyan-600 transition-colors"
                                >
                                    TikTok
                                </a>
                                <a 
                                    href={settings.instagram} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-gray-400 hover:text-cyan-600 transition-colors"
                                >
                                    Instagram
                                </a>
                                <a 
                                    href={settings.facebook} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-gray-400 hover:text-cyan-600 transition-colors"
                                >
                                    Facebook
                                </a>
                                <a 
                                    href={`mailto:${settings.email}`} 
                                    className="text-gray-400 hover:text-cyan-600 transition-colors"
                                >
                                    Email
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </>
    );
}
