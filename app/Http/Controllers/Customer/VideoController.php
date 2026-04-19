<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Video;
use App\Models\VideoAccess;
use Inertia\Inertia;

class VideoController extends Controller
{
    public function index()
    {
        $userId = auth()->id();

        $videos = Video::latest()->paginate(15);

        // For each video, add access status for current user
        $videos->getCollection()->transform(function ($video) use ($userId) {
            // Check if user has active access
            $activeAccess = VideoAccess::where('user_id', $userId)
                ->where('video_id', $video->id)
                ->where('expires_at', '>', now())
                ->first();

            $video->has_active_access = $activeAccess !== null;
            $video->access_expires_at = $activeAccess?->expires_at;
            $video->access_remaining = $activeAccess?->remaining_time;

            // Check if user has pending request
            $video->has_pending_request = $video->accessRequests()
                ->where('user_id', $userId)
                ->where('status', 'pending')
                ->exists();

            return $video;
        });

        return Inertia::render('customer/videos/index', [
            'videos' => $videos,
        ]);
    }

    public function watch(Video $video)
    {
        $userId = auth()->id();

        // Check active access
        $activeAccess = VideoAccess::where('user_id', $userId)
            ->where('video_id', $video->id)
            ->where('expires_at', '>', now())
            ->first();

        if (!$activeAccess) {
            return redirect()->route('customer.videos.index')
                ->with('error', 'Anda tidak memiliki akses aktif untuk video ini.');
        }

        return Inertia::render('customer/videos/watch', [
            'video' => $video,
            'access' => [
                'expires_at' => $activeAccess->expires_at,
                'remaining_time' => $activeAccess->remaining_time,
                'granted_at' => $activeAccess->granted_at,
            ],
        ]);
    }
}
