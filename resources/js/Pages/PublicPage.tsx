import { Head, Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import NavbarSearch from '@/Components/NavbarSearch';
import Footer from '@/Components/Footer';
import { useLocation } from '@/Context/LocationContext';

interface PublicPageProps extends Record<string, unknown> {
    pageTitle: string;
    content: string;
    route: string;
}

export default function PublicPage({ pageTitle, content, route: currentRoute }: PageProps<PublicPageProps>) {
    const { auth } = usePage().props as { auth: { user: unknown } };
    const { location: userLocation, setShowModal } = useLocation();

    const renderContent = (text: string) => {
        if (!text) return <p className="text-gray-500 italic">No content available yet.</p>;

        const lines = text.split('\n');
        const blocks: React.ReactNode[] = [];
        let i = 0;

        while (i < lines.length) {
            const line = lines[i].trim();

            if (line.startsWith('### ')) {
                blocks.push(<h3 key={`h3-${i}`} className="text-lg font-semibold text-gray-900 mt-6 mb-2">{line.slice(4)}</h3>);
                i++;
            } else if (line.startsWith('## ')) {
                blocks.push(<h2 key={`h2-${i}`} className="text-xl font-bold text-gray-900 mt-8 mb-3">{line.slice(3)}</h2>);
                i++;
            } else if (line.startsWith('- ')) {
                const items: string[] = [line.slice(2)];
                i++;
                while (i < lines.length && lines[i].trim().startsWith('- ')) {
                    items.push(lines[i].trim().slice(2));
                    i++;
                }
                blocks.push(
                    <ul key={`ul-${i}`} className="space-y-1.5 my-2">
                        {items.map((item, idx) => (
                            <li key={idx} className="text-gray-600 text-sm ml-4 list-disc list-inside">{item}</li>
                        ))}
                    </ul>
                );
            } else if (line === '') {
                blocks.push(<br key={`br-${i}`} />);
                i++;
            } else {
                blocks.push(<p key={`p-${i}`} className="text-gray-600 text-sm leading-relaxed">{line}</p>);
                i++;
            }
        }

        return blocks;
    };

    const footerLinks = [
        { label: 'Terms', href: '/terms', active: currentRoute === 'terms' },
        { label: 'Privacy', href: '/privacy', active: currentRoute === 'privacy' },
        { label: 'About', href: '/about', active: currentRoute === 'about' },
        { label: 'Contact', href: '/contact', active: currentRoute === 'contact' },
    ];

    return (
        <>
            <Head title={`${pageTitle} - CashBekas`} />

            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-cyan-700 to-teal-800 rounded-lg">
                                <span className="text-white font-bold text-sm">C</span>
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-cyan-800 to-teal-800 bg-clip-text text-transparent">
                                CashBekas
                            </span>
                        </Link>

                        {userLocation && (
                            <div className="relative">
                                <button
                                    onClick={() => setShowModal(true)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-xs font-medium rounded-xl transition-colors"
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    {userLocation.province}
                                </button>
                            </div>
                        )}

                        <div className="flex-1 max-w-lg mx-0 md:mx-4 lg:mx-8">
                            <NavbarSearch />
                        </div>

                        <div className="flex items-center gap-1 md:gap-3">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center px-3 md:px-4 py-2 bg-cyan-800 text-white text-sm font-medium rounded-xl hover:bg-cyan-900 transition-colors"
                                >
                                    Dashboard
                                </Link>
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
                                        className="inline-flex items-center px-3 md:px-4 py-2 bg-cyan-800 text-white text-sm font-medium rounded-xl hover:bg-cyan-900 transition-colors"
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
            <div className="pt-16 bg-gray-50 min-h-screen">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 lg:p-10">
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">{pageTitle}</h1>
                        <div className="prose prose-gray max-w-none">
                            {renderContent(content)}
                        </div>
                    </div>

                    {/* Page links */}
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
                        {footerLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`hover:text-gray-900 transition-colors ${link.active ? 'text-cyan-700 font-medium' : ''}`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            <Footer />
        </>
    );
}
