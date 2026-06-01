import {
    createContext,
    useContext,
    useState,
    useCallback,
    useMemo,
    useEffect,
    useRef,
    type ReactNode,
} from 'react';

type ToastType = 'success' | 'error';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
    exiting?: boolean;
}

interface ToastContextValue {
    success: (message: string) => void;
    error: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return ctx;
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
    const [progress, setProgress] = useState(100);
    const startTime = useRef(Date.now());
    const duration = 3500;
    const rafRef = useRef<number>(0);

    useEffect(() => {
        const animate = () => {
            const elapsed = Date.now() - startTime.current;
            const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
            setProgress(remaining);
            if (remaining > 0) {
                rafRef.current = requestAnimationFrame(animate);
            }
        };
        rafRef.current = requestAnimationFrame(animate);
        const timer = setTimeout(() => onDismiss(toast.id), duration);
        return () => {
            cancelAnimationFrame(rafRef.current);
            clearTimeout(timer);
        };
    }, [toast.id, onDismiss]);

    return (
        <div
            className={`pointer-events-auto w-80 sm:w-96 bg-white rounded-2xl border shadow-xl overflow-hidden transition-all duration-300 ${
                toast.exiting
                    ? 'opacity-0 translate-x-8 scale-95'
                    : 'opacity-100 translate-x-0 scale-100'
            } ${
                toast.type === 'success'
                    ? 'border-green-200 shadow-green-900/5'
                    : 'border-red-200 shadow-red-900/5'
            }`}
        >
            <div className="flex items-start gap-3 px-4 py-3.5">
                {/* Icon */}
                <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        toast.type === 'success'
                            ? 'bg-green-100'
                            : 'bg-red-100'
                    }`}
                >
                    {toast.type === 'success' ? (
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                    ) : (
                        <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    )}
                </div>

                {/* Message */}
                <p
                    className={`flex-1 text-sm font-medium leading-snug pt-0.5 ${
                        toast.type === 'success' ? 'text-green-900' : 'text-red-900'
                    }`}
                >
                    {toast.message}
                </p>

                {/* Close button */}
                <button
                    onClick={() => onDismiss(toast.id)}
                    className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 hover:bg-gray-100 transition-colors"
                >
                    <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Progress bar */}
            <div
                className={`h-0.5 transition-all duration-75 ${
                    toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                }`}
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}

let toastCounter = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = useCallback((message: string, type: ToastType) => {
        const id = `toast-${++toastCounter}-${Date.now()}`;
        setToasts((prev) => [...prev, { id, message, type }]);
    }, []);

    const dismissToast = useCallback((id: string) => {
        // Start exit animation
        setToasts((prev) =>
            prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)),
        );
        // Remove after animation
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 300);
    }, []);

    const value = useMemo(
        () => ({
            success: (message: string) => addToast(message, 'success'),
            error: (message: string) => addToast(message, 'error'),
        }),
        [addToast],
    );

    return (
        <ToastContext.Provider value={value}>
            {children}

            {/* Toast container — fixed top-right */}
            <div
                className="pointer-events-none fixed top-4 right-4 z-[9999] flex flex-col gap-3"
                aria-live="polite"
                aria-label="Notifications"
            >
                {toasts.map((t) => (
                    <ToastItem key={t.id} toast={t} onDismiss={dismissToast} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}
