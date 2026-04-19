<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoAccessRequest;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $user = auth()->user();

        if ($user->isAdmin()) {
            return $this->adminDashboard();
        }

        return $this->customerDashboard($user);
    }

    private function adminDashboard()
    {
        $totalVideos = Video::count();
        $totalCustomers = User::where('role', 'customer')->count();
        $pendingRequests = VideoAccessRequest::where('status', 'pending')->count();
        $recentRequests = VideoAccessRequest::with(['user', 'video'])
            ->latest()
            ->take(5)
            ->get();

        return Inertia::render('dashboard', [
            'stats' => [
                'totalVideos' => $totalVideos,
                'totalCustomers' => $totalCustomers,
                'pendingRequests' => $pendingRequests,
            ],
            'recentRequests' => $recentRequests,
        ]);
    }

    private function customerDashboard($user)
    {
        $userId = $user->id;

        $activeAccesses = VideoAccess::with('video')
            ->where('user_id', $userId)
            ->where('expires_at', '>', now())
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($access) {
                $access->is_active = $access->isActive();
                $access->remaining_time = $access->remaining_time;
                return $access;
            });

        $recentRequests = VideoAccessRequest::with('video')
            ->where('user_id', $userId)
            ->latest()
            ->take(5)
            ->get();

        return Inertia::render('dashboard', [
            'activeAccesses' => $activeAccesses,
            'recentRequests' => $recentRequests,
        ]);
    }
}
