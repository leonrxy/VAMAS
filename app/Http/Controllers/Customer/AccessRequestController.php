<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\VideoAccessRequest;
use App\Models\Video;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AccessRequestController extends Controller
{
    public function index()
    {
        $requests = VideoAccessRequest::with(['video', 'access'])
            ->where('user_id', auth()->id())
            ->latest()
            ->paginate(15);

        $requests->getCollection()->transform(function ($req) {
            if ($req->access) {
                $req->access->is_active = $req->access->isActive();
                $req->access->remaining_time = $req->access->remaining_time;
            }
            return $req;
        });

        return Inertia::render('customer/requests/index', [
            'requests' => $requests,
        ]);
    }

    public function store(Request $request, Video $video)
    {
        $userId = auth()->id();

        // Check if there's already a pending request
        $existingPending = VideoAccessRequest::where('user_id', $userId)
            ->where('video_id', $video->id)
            ->where('status', 'pending')
            ->exists();

        if ($existingPending) {
            return redirect()->back()
                ->with('error', 'Anda sudah memiliki permintaan pending untuk video ini.');
        }

        $validated = $request->validate([
            'customer_note' => 'nullable|string|max:500',
        ]);

        VideoAccessRequest::create([
            'user_id' => $userId,
            'video_id' => $video->id,
            'status' => 'pending',
            'customer_note' => $validated['customer_note'] ?? null,
        ]);

        return redirect()->back()
            ->with('success', 'Permintaan akses berhasil dikirim.');
    }
}
