import { useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';

interface GoogleAdBannerProps {
    position: 'search' | 'home_top' | 'between' | 'detail' | 'detail_top' | 'footer';
}

export default function GoogleAdBanner({ position }: GoogleAdBannerProps) {
    const page = usePage();
    const props = page.props as Record<string, unknown>;
    const adScripts = props.adScripts as Record<string, string> | undefined;
    const adEnabled = props.adEnabled as Record<string, boolean> | undefined;
    const isEnabled = adEnabled?.[position] ?? true;
    const adScript = adScripts?.[position] || '';

    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!adScript || !containerRef.current) return;

        containerRef.current.innerHTML = '';

        const wrapper = document.createElement('div');
        wrapper.innerHTML = adScript;

        const scripts = wrapper.querySelectorAll('script');
        scripts.forEach((oldScript) => {
            const newScript = document.createElement('script');
            Array.from(oldScript.attributes).forEach((attr) => {
                newScript.setAttribute(attr.name, attr.value);
            });
            newScript.textContent = oldScript.textContent;
            oldScript.parentNode?.replaceChild(newScript, oldScript);
        });

        containerRef.current.appendChild(wrapper);

        return () => {
            if (containerRef.current) {
                containerRef.current.innerHTML = '';
            }
        };
    }, [adScript]);

    // If this ad position is disabled, render nothing
    if (!isEnabled) return null;

    return (
        <div className="w-full my-4 sm:my-6 flex justify-center">
            {adScript ? (
                <div className="w-full max-w-7xl" ref={containerRef} />
            ) : (
                <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="relative w-full h-20 sm:h-24 bg-gray-100 rounded-md">
                        {/* Ad label */}
                        <div className="absolute bottom-1 right-2 px-1.5 py-0.5 bg-gray-300/60 text-[10px] font-semibold text-gray-400 rounded">
                            Ad
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
