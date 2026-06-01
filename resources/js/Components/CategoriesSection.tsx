import { Category } from '@/types';
import { Link } from '@inertiajs/react';

interface Props {
    categories: Category[];
}

export default function CategoriesSection({ categories }: Props) {
    return (
        <section id="kategori" className="py-12 sm:py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Kategori</h2>
                        <p className="mt-1 text-gray-500">Cari berdasarkan kategori</p>
                    </div>
                    <Link href={route('listings.index')} className="hidden sm:inline-flex items-center gap-1 text-cyan-800 hover:text-cyan-900 font-medium text-sm transition-colors">
                        Lihat Semua
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>

                <div className="flex md:grid md:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory md:overflow-visible md:pb-0"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    {categories.map((category) => (
                        <div
                            key={category.id}
                            className="group relative flex flex-col items-center shrink-0 w-[100px] sm:w-auto snap-start md:shrink md:w-auto"
                        >
                            <Link
                                href={route('listings.index', { kategori: category.slug })}
                                className="flex flex-col items-center p-4 sm:p-5 bg-white rounded-2xl border border-gray-100 hover:border-cyan-200 transition-all duration-200 w-full"
                            >
                                <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-cyan-50 group-hover:bg-cyan-100 rounded-xl text-2xl sm:text-3xl transition-colors">
                                    {category.icon || '📦'}
                                </div>
                                <span className="mt-2.5 text-xs sm:text-sm font-medium text-gray-700 group-hover:text-cyan-900 text-center transition-colors">
                                    {category.name}
                                </span>
                            </Link>

                            {category.children && category.children.length > 0 && (
                                <div className="hidden md:block absolute top-full left-1/2 -translate-x-1/2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none group-hover:pointer-events-auto">
                                    <div className="pt-2">
                                        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden" style={{ minWidth: '200px' }}>
                                            <div className="px-4 py-2.5 border-b border-gray-100 bg-gray-50/80">
                                                <Link
                                                    href={route('listings.index', { kategori: category.slug })}
                                                    className="text-sm font-semibold text-cyan-800 hover:text-cyan-900 transition-colors"
                                                >
                                                    Semua {category.name}
                                                    <svg className="w-3.5 h-3.5 inline ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                    </svg>
                                                </Link>
                                            </div>
                                            <div className="p-2 space-y-0.5 max-h-60 overflow-y-auto">
                                                {category.children.map((child) => (
                                                    <Link
                                                        key={child.id}
                                                        href={route('listings.index', { kategori: child.slug })}
                                                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-gray-600 hover:text-cyan-800 hover:bg-cyan-50 transition-colors"
                                                    >
                                                        <span className="text-base">{child.icon || '•'}</span>
                                                        {child.name}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
