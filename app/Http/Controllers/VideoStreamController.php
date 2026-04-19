<?php

namespace App\Http\Controllers;

use App\Models\Video;
use App\Models\VideoAccess;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class VideoStreamController extends Controller
{
    public function stream(Video $video): StreamedResponse
    {
        $userId = auth()->id();
        $user = auth()->user();

        // Admin can always stream
        if ($user->role !== 'admin') {
            // Check active access for customers
            $hasAccess = VideoAccess::where('user_id', $userId)
                ->where('video_id', $video->id)
                ->where('expires_at', '>', now())
                ->exists();

            if (!$hasAccess) {
                abort(403, 'Anda tidak memiliki akses untuk video ini.');
            }
        }

        $disk = Storage::disk($video->disk);
        $path = $video->file_path;

        if (!$disk->exists($path)) {
            abort(404, 'File video tidak ditemukan.');
        }

        $fileSize = $disk->size($path);
        $mimeType = $video->mime_type;

        $headers = [
            'Content-Type' => $mimeType,
            'Accept-Ranges' => 'bytes',
        ];

        // Handle range requests for video seeking
        $request = request();
        $start = 0;
        $end = $fileSize - 1;
        $statusCode = 200;

        if ($request->header('Range')) {
            $range = $request->header('Range');
            $range = str_replace('bytes=', '', $range);
            $rangeParts = explode('-', $range);

            $start = intval($rangeParts[0]);
            $end = isset($rangeParts[1]) && $rangeParts[1] !== '' ? intval($rangeParts[1]) : $fileSize - 1;

            $headers['Content-Range'] = "bytes {$start}-{$end}/{$fileSize}";
            $statusCode = 206;
        }

        $length = $end - $start + 1;
        $headers['Content-Length'] = $length;

        return response()->stream(function () use ($disk, $path, $start, $length) {
            $stream = $disk->readStream($path);
            fseek($stream, $start);

            $remaining = $length;
            $bufferSize = 8192;

            while ($remaining > 0 && !feof($stream)) {
                $readSize = min($bufferSize, $remaining);
                echo fread($stream, $readSize);
                $remaining -= $readSize;
                flush();
            }

            fclose($stream);
        }, $statusCode, $headers);
    }
}
