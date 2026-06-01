/**
 * Return the correct public URL for a file stored via Laravel's Storage facade.
 */
export function storageUrl(path: string | null | undefined): string | undefined {
    if (!path) return undefined;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    // @ts-ignore - dynamically set by app.tsx
    const base = (typeof window !== 'undefined' && (window as any).__storageBaseUrl) || '/storage';
    return base + '/' + path.replace(/^\/+/, '');
}

/**
 * Get the Laravel CSRF token from the XSRF-TOKEN cookie.
 */
export function csrfToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}