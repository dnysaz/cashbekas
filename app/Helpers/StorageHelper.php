<?php

namespace App\Helpers;

class StorageHelper
{
    /**
     * Get the current storage disk based on environment.
     * Falls back to 'public' for local development.
     */
    public static function disk(): string
    {
        $disk = config('filesystems.default', 'public');

        // If R2 disk configured but credentials missing, fall back to public
        if ($disk === 'r2') {
            if (!config('filesystems.disks.r2.key') || !config('filesystems.disks.r2.secret') || !config('filesystems.disks.r2.bucket')) {
                return 'public';
            }
        }

        return $disk;
    }

    /**
     * Get public URL for a stored file.
     */
    public static function url(string $path): string
    {
        $disk = self::disk();

        if ($disk === 'r2' && config('filesystems.disks.r2.url')) {
            return config('filesystems.disks.r2.url') . '/' . ltrim($path, '/');
        }

        return '/storage/' . ltrim($path, '/');
    }
}