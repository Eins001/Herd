<?php

namespace App\Http\Controllers;

use App\Models\Resource;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SavedLibraryController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('library/saved', [
            'resources' => $request->user()->savedResources()
                ->with('user:id,name')
                ->latest('library_saves.created_at')
                ->get()
                ->map(fn (Resource $resource) => [
                    'id' => $resource->id,
                    'title' => $resource->title,
                    'type' => $resource->type,
                    'fileName' => $resource->original_name,
                    'author' => $resource->user?->name ?? 'Community member',
                ]),
            'threads' => $request->user()->discussionThreads()
                ->withCount('replies')
                ->latest()
                ->take(20)
                ->get()
                ->map(fn ($thread) => [
                    'id' => $thread->id,
                    'title' => $thread->title,
                    'replies' => $thread->replies_count,
                    'createdAt' => $thread->created_at?->diffForHumans(),
                ]),
        ]);
    }

    public function store(Request $request, Resource $resource): RedirectResponse
    {
        $request->user()->savedResources()->syncWithoutDetaching([$resource->id]);

        return back();
    }

    public function destroy(Request $request, Resource $resource): RedirectResponse
    {
        $request->user()->savedResources()->detach($resource->id);

        return back();
    }
}
