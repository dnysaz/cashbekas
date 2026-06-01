<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class ImageService
{
    public const MAX_SIZE_KB = 128;
    public const MAX_SIZE_BYTES = 128 * 1024;
    public const MAX_DIMENSION = 1200;

    /**
     * Process image: compress and store.
     */
    public function processAndStore(UploadedFile $file, string $path, string $disk = 'public'): string
    {
        $image = $this->loadImage($file);
        if (!$image) {
            throw new \RuntimeException('Unsupported image format');
        }

        $quality = 85;
        $encoded = $this->encodeImage($image, $quality, $file->getClientMimeType());

        while (strlen($encoded) > self::MAX_SIZE_BYTES && $quality > 30) {
            $quality -= 5;
            $encoded = $this->encodeImage($image, $quality, $file->getClientMimeType());
        }

        if (strlen($encoded) > self::MAX_SIZE_BYTES) {
            $image = $this->scaleImage($image, self::MAX_DIMENSION);
            $encoded = $this->encodeImage($image, 80, $file->getClientMimeType());
        }

        Storage::disk($disk)->put($path, $encoded);
        imagedestroy($image);

        return $path;
    }

    private function loadImage(UploadedFile $file)
    {
        $mime = $file->getClientMimeType();
        $path = $file->getRealPath();

        return match($mime) {
            'image/jpeg', 'image/jpg' => @imagecreatefromjpeg($path),
            'image/png' => @imagecreatefrompng($path),
            'image/webp' => @imagecreatefromwebp($path),
            default => @imagecreatefromjpeg($path) ?: @imagecreatefrompng($path) ?: @imagecreatefromwebp($path),
        };
    }

    private function encodeImage($image, int $quality, ?string $mime): string
    {
        ob_start();

        if ($mime === 'image/png') {
            imagepng($image, null, (int)($quality / 10));
        } elseif ($mime === 'image/webp') {
            imagewebp($image, null, $quality);
        } else {
            imagejpeg($image, null, $quality);
        }

        return ob_get_clean() ?: '';
    }

    private function scaleImage($image, int $maxDimension)
    {
        $width = imagesx($image);
        $height = imagesy($image);

        if ($width <= $maxDimension && $height <= $maxDimension) {
            return $image;
        }

        $ratio = min($maxDimension / $width, $maxDimension / $height);
        $newWidth = (int)($width * $ratio);
        $newHeight = (int)($height * $ratio);

        $scaled = imagecreatetruecolor($newWidth, $newHeight);
        imagealphablending($scaled, true);
        imagesavealpha($scaled, true);
        imagecopyResampled($scaled, $image, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);

        imagedestroy($image);
        return $scaled;
    }
}