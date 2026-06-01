import { router } from '@inertiajs/react';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export interface UserLocation {
    province: string;
}

interface LocationContextType {
    location: UserLocation | null;
    isLoading: boolean;
    showModal: boolean;
    setShowModal: (show: boolean) => void;
    setLocation: (loc: UserLocation) => void;
    clearLocation: () => void;
}

const LocationContext = createContext<LocationContextType>({
    location: null,
    isLoading: true,
    showModal: false,
    setShowModal: () => {},
    setLocation: () => {},
    clearLocation: () => {},
});

const MODAL_DELAY_MS = 10000; // 10 seconds

export function LocationProvider({ children }: { children: ReactNode }) {
    const [location, setLocationState] = useState<UserLocation | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const modalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Helper: schedule modal to appear after delay
    const scheduleModal = () => {
        if (modalTimerRef.current) clearTimeout(modalTimerRef.current);
        modalTimerRef.current = setTimeout(() => {
            setShowModal(true);
        }, MODAL_DELAY_MS);
    };

    // Helper: cancel scheduled modal
    const cancelModal = () => {
        if (modalTimerRef.current) {
            clearTimeout(modalTimerRef.current);
            modalTimerRef.current = null;
        }
    };

    const setLocation = (loc: UserLocation) => {
        setLocationState(loc);
        cancelModal(); // User picked a location — stop forcing modal
        localStorage.setItem('cashbekas_location', JSON.stringify(loc));
        // Set cookie for backend auto-filtering (7 day expiry)
        document.cookie = `cashbekas_lokasi=${encodeURIComponent(loc.province)}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
    };

    const clearLocation = () => {
        setLocationState(null);
        localStorage.removeItem('cashbekas_location');
        document.cookie = 'cashbekas_lokasi=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        setShowModal(true);
    };

    // Track previous showModal value for detecting dismissals
    const prevShowModalRef = useRef(false);

    // Initial load: check localStorage → IP detection → schedule modal
    useEffect(() => {
        // Check localStorage first
        const saved = localStorage.getItem('cashbekas_location');
        if (saved) {
            try {
                const parsed = JSON.parse(saved) as UserLocation;
                if (parsed.province) {
                    setLocation(parsed);
                    setIsLoading(false);
                    return;
                }
            } catch {
                // Invalid saved data, continue to IP detection
            }
        }

        // No saved location — schedule modal after 10 seconds
        scheduleModal();

        // Try IP detection as a convenience (8 second timeout)
        const controller = new AbortController();
        const ipTimeoutId = setTimeout(() => controller.abort(), 8000);

        fetch('https://ip-api.com/json/?fields=region,country,query', {
            signal: controller.signal,
        })
            .then((res) => res.json())
            .then((data) => {
                if (data.country === 'Indonesia' && data.region) {
                    const loc: UserLocation = {
                        province: data.region,
                    };
                    setLocation(loc);
                    // Reload page data so backend filters by location
                    const currentPath = window.location.pathname + window.location.search;
                    if (!currentPath.includes('lokasi=')) {
                        router.visit(currentPath, { preserveScroll: true, preserveState: false });
                    }
                }
                // If outside Indonesia or no region — do nothing; modal timer will handle it
            })
            .catch(() => {
                // IP detection failed — do nothing; modal timer will handle it
            })
            .finally(() => {
                clearTimeout(ipTimeoutId);
                setIsLoading(false);
            });

        return () => {
            controller.abort();
            clearTimeout(ipTimeoutId);
            cancelModal();
        };
    }, []);

    // When modal is dismissed (transitioned from true → false) without selecting location, re-schedule it
    useEffect(() => {
        if (prevShowModalRef.current === true && showModal === false && location === null) {
            scheduleModal();
        }
        prevShowModalRef.current = showModal;

        return () => {
            if (modalTimerRef.current) clearTimeout(modalTimerRef.current);
        };
    }, [showModal, location]);

    return (
        <LocationContext.Provider
            value={{
                location,
                isLoading,
                showModal,
                setShowModal,
                setLocation,
                clearLocation,
            }}
        >
            {children}
        </LocationContext.Provider>
    );
}

export function useLocation() {
    const ctx = useContext(LocationContext);
    if (!ctx) throw new Error('useLocation must be used within LocationProvider');
    return ctx;
}
