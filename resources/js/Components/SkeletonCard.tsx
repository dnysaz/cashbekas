export default function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
            {/* Image placeholder with shimmer */}
            <div className="relative aspect-[4/3] bg-gray-200 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>

            {/* Info placeholder */}
            <div className="p-4 space-y-3">
                {/* Title lines */}
                <div className="space-y-2">
                    <div className="h-3 bg-gray-200 rounded-lg w-full relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                    <div className="h-3 bg-gray-200 rounded-lg w-3/4 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                </div>

                {/* Price */}
                <div className="h-5 bg-gray-200 rounded-lg w-1/2 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                </div>

                {/* Location + time */}
                <div className="flex items-center justify-between pt-1">
                    <div className="h-3 bg-gray-200 rounded-lg w-24 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                    <div className="h-3 bg-gray-200 rounded-lg w-16 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                </div>
            </div>
        </div>
    );
}

export function SkeletonGrid({ count = 8, cols = 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' }: { count?: number; cols?: string }) {
    return (
        <div className={`grid ${cols} gap-3 sm:gap-6`}>
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonCard key={i} />
            ))}
        </div>
    );
}
