import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { LocationProvider } from './Context/LocationContext';
import LocationModal from './Components/LocationModal';
import ErrorPage from './Pages/Error';
import { ToastProvider } from './Context/ToastContext';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: async (name) => {
        if (name === 'Error') {
            return ErrorPage;
        }
        return resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        );
    },
    setup({ el, App, props }) {
        // Set storage base URL globally for utils.ts
        const p = props as { initialPage?: { props?: { storageBaseUrl?: string } } };
        if (p.initialPage?.props?.storageBaseUrl) {
            (window as any).__storageBaseUrl = p.initialPage.props.storageBaseUrl;
        }

        const root = createRoot(el);

        root.render(
            <LocationProvider>
                <ToastProvider>
                    <App {...props} />
                    <LocationModal />
                </ToastProvider>
            </LocationProvider>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});