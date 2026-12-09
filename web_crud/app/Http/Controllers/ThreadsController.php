<?php

namespace App\Http\Controllers;

use App\Models\DiscussionThread;
use App\Models\ThreadReply;
use App\Notifications\SocialActivity;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ThreadsController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('threads/index', [
            'threads' => DiscussionThread::query()
                ->with('user:id,name')
                ->withCount('replies')
                ->latest()
                ->paginate(20)
                ->through(fn (DiscussionThread $thread) => [
                    'id' => $thread->id,
                    'title' => $thread->title,
                    'body' => $thread->body,
                    'author' => $thread->user?->name ?? 'Community member',
                    'replies' => $thread->replies_count,
                    'lastActivity' => $thread->updated_at?->diffForHumans(),
                    'canEdit' => $thread->user_id === $request->user()->id,
                    'canModerate' => $request->user()->isAdmin(),
                    'attachment' => $this->attachmentProps(
                        $thread->attachment_name,
                        $thread->attachment_mime,
                        route('threads.attachments.show', $thread),
                    ),
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'body' => ['required_without:file', 'nullable', 'string', 'max:5000'],
            'file' => $this->attachmentRules(),
        ]);

        $thread = $request->user()->discussionThreads()->create([
            'title' => $validated['title'],
            'body' => $validated['body'] ?? '',
            ...$this->storeAttachment($validated['file'] ?? null),
        ]);

        return to_route('threads.show', $thread);
    }

    public function show(Request $request, DiscussionThread $thread): Response
    {
        $thread->load('user:id,name', 'replies.user:id,name');

        return Inertia::render('threads/show', [
            'thread' => [
                'id' => $thread->id,
                'title' => $thread->title,
                'body' => $thread->body,
                'author' => $thread->user?->name ?? 'Community member',
                'createdAt' => $thread->created_at?->diffForHumans(),
                'canEdit' => $thread->user_id === $request->user()->id,
                'canModerate' => $request->user()->isAdmin(),
                'attachment' => $this->attachmentProps(
                    $thread->attachment_name,
                    $thread->attachment_mime,
                    route('threads.attachments.show', $thread),
                ),
                'replies' => $thread->replies->map(fn (ThreadReply $reply) => [
                    'id' => $reply->id,
                    'body' => $reply->body,
                    'author' => $reply->user?->name ?? 'Community member',
                    'createdAt' => $reply->created_at?->diffForHumans(),
                    'attachment' => $this->attachmentProps(
                        $reply->attachment_name,
                        $reply->attachment_mime,
                        route('threads.replies.attachments.show', [$thread, $reply]),
                    ),
                    'canDelete' => $reply->user_id === $request->user()->id
                        || $request->user()->isAdmin(),
                ]),
            ],
        ]);
    }

    public function reply(Request $request, DiscussionThread $thread): RedirectResponse
    {
        $validated = $request->validate([
            'body' => ['required_without:file', 'nullable', 'string', 'max:3000'],
            'file' => $this->attachmentRules(),
        ]);

        $thread->replies()->create([
            'user_id' => $request->user()->id,
            'body' => $validated['body'] ?? '',
            ...$this->storeAttachment($validated['file'] ?? null),
        ]);
        $thread->touch();

        if ($thread->user_id !== $request->user()->id) {
            $thread->user?->notify(new SocialActivity(
                'New reply to your thread',
                "{$request->user()->name} replied to “{$thread->title}”.",
                route('threads.show', $thread),
            ));
        }

        return to_route('threads.show', $thread);
    }

    public function threadAttachment(DiscussionThread $thread): StreamedResponse
    {
        abort_unless(
            $thread->attachment_path
                && Storage::disk('local')->exists($thread->attachment_path),
            404,
        );

        return $this->attachmentResponse(
            $thread->attachment_path,
            $thread->attachment_name,
            $thread->attachment_mime,
        );
    }

    public function replyAttachment(
        DiscussionThread $thread,
        ThreadReply $reply,
    ): StreamedResponse {
        abort_unless($reply->discussion_thread_id === $thread->id, 404);
        abort_unless(
            $reply->attachment_path
                && Storage::disk('local')->exists($reply->attachment_path),
            404,
        );

        return $this->attachmentResponse(
            $reply->attachment_path,
            $reply->attachment_name,
            $reply->attachment_mime,
        );
    }

    public function update(Request $request, DiscussionThread $thread): RedirectResponse
    {
        abort_unless(
            $thread->user_id === $request->user()->id || $request->user()->isAdmin(),
            403,
        );

        $thread->update($request->validate([
            'title' => ['required', 'string', 'max:180'],
            'body' => ['required', 'string', 'max:5000'],
        ]));

        return to_route('threads.show', $thread);
    }

    public function destroy(Request $request, DiscussionThread $thread): RedirectResponse
    {
        abort_unless(
            $thread->user_id === $request->user()->id || $request->user()->isAdmin(),
            403,
        );

        $thread->load('replies');
        foreach ([$thread, ...$thread->replies] as $message) {
            $this->deleteAttachment($message->attachment_path);
        }

        if ($request->user()->isAdmin()) {
            \Illuminate\Support\Facades\DB::table('admin_audit_logs')->insert([
                'user_id' => $request->user()->id,
                'action' => 'thread.moderated',
                'target_type' => 'thread',
                'target_id' => $thread->id,
                'details' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $thread->delete();

        return to_route('threads.index');
    }

    public function destroyReply(
        Request $request,
        DiscussionThread $thread,
        ThreadReply $reply,
    ): RedirectResponse {
        abort_unless($reply->discussion_thread_id === $thread->id, 404);
        abort_unless(
            $reply->user_id === $request->user()->id || $request->user()->isAdmin(),
            403,
        );

        $this->deleteAttachment($reply->attachment_path);
        $reply->delete();

        return to_route('threads.show', $thread);
    }

    /**
     * @return list<string>
     */
    private function attachmentRules(): array
    {
        return [
            'nullable',
            'file',
            'max:20480',
            'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,txt,jpg,jpeg,png,webp',
            'extensions:pdf,doc,docx,ppt,pptx,xls,xlsx,txt,jpg,jpeg,png,webp',
        ];
    }

    /**
     * @return array{attachment_path: string|null, attachment_name: string|null, attachment_mime: string|null}
     */
    private function storeAttachment(?UploadedFile $file): array
    {
        if ($file === null) {
            return [
                'attachment_path' => null,
                'attachment_name' => null,
                'attachment_mime' => null,
            ];
        }

        $path = $file->store('thread-attachments', 'local');
        abort_if($path === false, 500, 'The message attachment could not be stored.');

        return [
            'attachment_path' => $path,
            'attachment_name' => $file->getClientOriginalName(),
            'attachment_mime' => $file->getMimeType(),
        ];
    }

    /**
     * @return array{name: string, isImage: bool, url: string}|null
     */
    private function attachmentProps(?string $name, ?string $mime, string $url): ?array
    {
        if ($name === null || $mime === null) {
            return null;
        }

        return [
            'name' => $name,
            'isImage' => in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true),
            'url' => $url,
        ];
    }

    private function attachmentResponse(
        string $path,
        ?string $name,
        ?string $mime,
    ): StreamedResponse {
        if (in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return Storage::disk('local')->response($path, $name, [
                'Content-Type' => $mime,
                'X-Content-Type-Options' => 'nosniff',
            ]);
        }

        return Storage::disk('local')->download($path, $name ?? 'attachment', [
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function deleteAttachment(?string $path): void
    {
        if ($path !== null && Storage::disk('local')->exists($path)) {
            abort_unless(Storage::disk('local')->delete($path), 500, 'The message attachment could not be removed.');
        }
    }
}
