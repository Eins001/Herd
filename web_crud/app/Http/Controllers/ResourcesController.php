<?php

namespace App\Http\Controllers;

use App\Models\Resource;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ResourcesController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('resources', [
            'resources' => Resource::query()->with(['user:id,name', 'savedBy' => fn ($query) => $query->where('users.id', $request->user()->id)])
                ->latest()->take(50)->get()->map(fn ($resource) => [
                'id' => $resource->id,
                'title' => $resource->title,
                'type' => $resource->type,
                'description' => $resource->description,
                'fileName' => $resource->original_name,
                'isImage' => str_starts_with((string) $resource->mime_type, 'image/'),
                'author' => $resource->user?->name ?? 'Community member',
                'isSaved' => $resource->savedBy->isNotEmpty(),
                'canEdit' => $resource->user_id === $request->user()->id || $request->user()->isAdmin(),
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', 'in:Study guide,Notes,Assignment,Image,Other'],
            'description' => ['nullable', 'string', 'max:2000'],
            'file' => ['required', 'file', 'max:20480', 'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,txt,jpg,jpeg,png,webp', 'extensions:pdf,doc,docx,ppt,pptx,xls,xlsx,txt,jpg,jpeg,png,webp'],
        ]);

        $file = $validated['file'];
        $filePath = $file->store('library', 'local');
        abort_if($filePath === false, 500, 'The uploaded file could not be stored.');

        Resource::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'type' => $validated['type'],
            'description' => $validated['description'] ?? null,
            'file_count' => 1,
            'file_path' => $filePath,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType(),
        ]);

        return redirect()->route('resources.index');
    }

    public function update(Request $request, Resource $resource): RedirectResponse
    {
        $this->authorizeResource($request, $resource);
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', 'in:Study guide,Notes,Assignment,Image,Other'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);
        $resource->update($validated);

        return redirect()->route('resources.index');
    }

    public function destroy(Request $request, Resource $resource): RedirectResponse
    {
        $this->authorizeResource($request, $resource);

        if ($resource->file_path && ! Storage::disk('local')->delete($resource->file_path)) {
            abort(500, 'The library file could not be removed.');
        }

        if ($request->user()->isAdmin()) {
            DB::table('admin_audit_logs')->insert([
                'user_id' => $request->user()->id,
                'action' => 'resource.moderated',
                'target_type' => 'resource',
                'target_id' => $resource->id,
                'details' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $resource->delete();

        return redirect()->route('resources.index');
    }

    public function download(Resource $resource): StreamedResponse
    {
        abort_unless($resource->file_path && Storage::disk('local')->exists($resource->file_path), 404);

        return Storage::disk('local')->download(
            $resource->file_path,
            $resource->original_name ?? 'resource',
            ['X-Content-Type-Options' => 'nosniff'],
        );
    }

    private function authorizeResource(Request $request, Resource $resource): void
    {
        abort_unless(
            $resource->user_id === $request->user()->id || $request->user()->isAdmin(),
            403,
        );
    }
}
