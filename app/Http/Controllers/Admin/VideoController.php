<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Video;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class VideoController extends Controller
{
    public function index()
    {
        $videos = Video::withCount('accessRequests')
            ->latest()
            ->paginate(15);

        return Inertia::render('admin/videos/index', [
            'videos' => $videos,
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/videos/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'video_file' => 'required|file|mimes:mp4,webm,mov,avi|max:102400', // 100MB max
        ]);

        $file = $request->file('video_file');
        $path = $file->store('videos', 'local');

        Video::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'file_path' => $path,
            'disk' => 'local',
            'file_size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
        ]);

        return redirect()->route('admin.videos.index')
            ->with('success', 'Video berhasil diupload.');
    }

    public function edit(Video $video)
    {
        return Inertia::render('admin/videos/edit', [
            'video' => $video,
        ]);
    }

    public function update(Request $request, Video $video)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'video_file' => 'nullable|file|mimes:mp4,webm,mov,avi|max:102400',
        ]);

        $video->title = $validated['title'];
        $video->description = $validated['description'];

        if ($request->hasFile('video_file')) {
            // Delete old file
            Storage::disk($video->disk)->delete($video->file_path);

            $file = $request->file('video_file');
            $path = $file->store('videos', 'local');

            $video->file_path = $path;
            $video->disk = 'local';
            $video->file_size = $file->getSize();
            $video->mime_type = $file->getMimeType();
        }

        $video->save();

        return redirect()->route('admin.videos.index')
            ->with('success', 'Video berhasil diupdate.');
    }

    public function destroy(Video $video)
    {
        // Delete file from storage
        Storage::disk($video->disk)->delete($video->file_path);

        $video->delete();

        return redirect()->route('admin.videos.index')
            ->with('success', 'Video berhasil dihapus.');
    }
}
