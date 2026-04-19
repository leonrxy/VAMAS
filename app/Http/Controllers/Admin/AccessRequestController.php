<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\VideoAccessRequest;
use App\Models\VideoAccess;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Inertia\Inertia;

class AccessRequestController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->get('status', 'all');

        $query = VideoAccessRequest::with(['user', 'video', 'access'])
            ->latest();

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $requests = $query->paginate(15);

        // Add extra info for each request
        $requests->getCollection()->transform(function ($req) {
            if ($req->access) {
                $req->access->is_active = $req->access->isActive();
                $req->access->remaining_time = $req->access->remaining_time;
            }
            return $req;
        });

        return Inertia::render('admin/access-requests/index', [
            'requests' => $requests,
            'currentStatus' => $status,
        ]);
    }

    public function approve(Request $request, VideoAccessRequest $accessRequest)
    {
        $validated = $request->validate([
            'duration_value' => 'required|integer|min:1',
            'duration_unit' => 'required|in:hours,days',
            'admin_note' => 'nullable|string',
        ]);

        $accessRequest->status = 'approved';
        $accessRequest->admin_note = $validated['admin_note'];
        $accessRequest->save();

        $now = Carbon::now();
        $expiresAt = $validated['duration_unit'] === 'hours'
            ? $now->copy()->addHours($validated['duration_value'])
            : $now->copy()->addDays($validated['duration_value']);

        VideoAccess::create([
            'user_id' => $accessRequest->user_id,
            'video_id' => $accessRequest->video_id,
            'request_id' => $accessRequest->id,
            'granted_at' => $now,
            'expires_at' => $expiresAt,
        ]);

        return redirect()->route('admin.access-requests.index')
            ->with('success', 'Akses video berhasil diberikan.');
    }

    public function reject(Request $request, VideoAccessRequest $accessRequest)
    {
        $validated = $request->validate([
            'admin_note' => 'nullable|string',
        ]);

        $accessRequest->status = 'rejected';
        $accessRequest->admin_note = $validated['admin_note'];
        $accessRequest->save();

        return redirect()->route('admin.access-requests.index')
            ->with('success', 'Permintaan akses ditolak.');
    }
}
