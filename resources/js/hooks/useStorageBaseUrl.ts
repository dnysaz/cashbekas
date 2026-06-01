import { usePage } from '@inertiajs/react';

export function useStorageBaseUrl(): string {
    const { props } = usePage() as { props: { storageBaseUrl?: string } };
    return props.storageBaseUrl ?? '/storage';
}