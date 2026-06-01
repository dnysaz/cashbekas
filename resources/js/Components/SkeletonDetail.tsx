export default function SkeletonDetail() {
    return (
        <div className="pt-16 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
                {/* Breadcrumb skeleton */}
                <div className="flex items-center gap-2 mb-6">
                    <div className="h-3 bg-gray-200 rounded w-16 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                    <div className="w-3.5 h-3.5 bg-gray-200 rounded" />
                    <div className="h-3 bg-gray-200 rounded w-20 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                    <div className="w-3.5 h-3.5 bg-gray-200 rounded" />
                    <div className="h-3 bg-gray-200 rounded w-32 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                </div>

                <div className="lg:grid lg:grid-cols-3 lg:gap-8">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Title skeleton */}
                        <div className="bg-white rounded-2xl p-6 border border-gray-100">
                            <div className="space-y-3">
                                <div className="h-6 bg-gray-200 rounded-lg w-3/4 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                                <div className="h-6 bg-gray-200 rounded-lg w-1/2 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                            </div>
                            <div className="flex items-center gap-2 mt-3">
                                <div className="h-5 bg-gray-200 rounded-md w-14 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                                <div className="h-4 bg-gray-200 rounded w-px" />
                                <div className="h-4 bg-gray-200 rounded w-24 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                            </div>
                        </div>

                        {/* Image skeleton */}
                        <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
                            <div className="relative aspect-[4/3] bg-gray-200">
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                            </div>
                            <div className="flex gap-2 p-4 border-t border-gray-100">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <div key={i} className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gray-200 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Description skeleton */}
                        <div className="bg-white rounded-2xl p-6 border border-gray-100">
                            <div className="h-5 bg-gray-200 rounded-lg w-24 mb-4 relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                            </div>
                            <div className="space-y-2">
                                <div className="h-3 bg-gray-200 rounded-lg w-full relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                                <div className="h-3 bg-gray-200 rounded-lg w-full relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                                <div className="h-3 bg-gray-200 rounded-lg w-5/6 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                                <div className="h-3 bg-gray-200 rounded-lg w-3/4 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                                <div className="h-3 bg-gray-200 rounded-lg w-2/3 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="hidden lg:block space-y-6">
                        <div className="sticky top-24 space-y-6">
                            {/* Price Card skeleton */}
                            <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                <div className="h-9 bg-gray-200 rounded-lg w-1/2 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                                <div className="mt-4 space-y-3">
                                    <div className="flex items-center gap-2">
                                        <div className="h-5 bg-gray-200 rounded-md w-14 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                        </div>
                                        <div className="h-4 bg-gray-200 rounded w-px" />
                                        <div className="h-4 bg-gray-200 rounded w-20 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                        </div>
                                    </div>
                                    <div className="h-4 bg-gray-200 rounded w-36 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <div className="h-12 bg-gray-200 rounded-xl w-full relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                    </div>
                                </div>
                            </div>

                            {/* Seller Card skeleton */}
                            <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                <div className="h-4 bg-gray-200 rounded w-28 mb-4 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="w-14 h-14 rounded-full bg-gray-200 shrink-0 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-200 rounded w-28 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                        </div>
                                        <div className="h-3 bg-gray-200 rounded w-36 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                        </div>
                                        <div className="h-3 bg-gray-200 rounded w-24 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Location Card skeleton */}
                            <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                <div className="h-4 bg-gray-200 rounded w-28 mb-4 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                                <div className="h-32 bg-gray-200 rounded-xl relative overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
