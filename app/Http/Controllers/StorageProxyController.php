<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class StorageProxyController extends Controller
{
    /**
     * Serve a file from storage.
     * - If the file exists locally (public/storage), it's handled by the web server directly.
     * - If not, proxy from the R2 disk (for new files uploaded after switching to R2).
     */
    public function serve(string $path)
    {
        $disk = config('filesystems.default', 'local');

        if ($disk === 'r2') {
            try {
                $r2 = Storage::disk('r2');
                if ($r2->exists($path)) {
                    $contents = $r2->get($path);
                    $mimeType = $r2->mimeType($path);

                    return response($contents, 200, [
                        'Content-Type' => $mimeType,
                        'Cache-Control' => 'public, max-age=31536000, immutable',
                    ]);
                }
            } catch (\Exception $e) {
                Log::warning('StorageProxy: Failed to fetch from R2', [
                    'path' => $path,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        // Fallback: try local public disk
        $local = Storage::disk('public');
        if ($local->exists($path)) {
            return response()->file($local->path($path), [
                'Cache-Control' => 'public, max-age=31536000, immutable',
            ]);
        }

        abort(404);
    }
}
