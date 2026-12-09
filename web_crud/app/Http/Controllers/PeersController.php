<?php

namespace App\Http\Controllers;

use App\Models\PeerConnection;
use App\Models\PeerMessage;
use App\Models\User;
use App\Notifications\SocialActivity;
use Carbon\CarbonInterface;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PeersController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $userId = $request->user()->id;
        $selectedPeerId = $request->integer('chat');
        $selectedPeer = $selectedPeerId > 0
            ? User::query()->find($selectedPeerId)
            : null;

        if ($selectedPeer && ! $this->isConnected($userId, $selectedPeer->id)) {
            $selectedPeer = null;
        }

        return Inertia::render('peers', [
            'peers' => PeerConnection::query()
                ->where('user_id', $userId)
                ->where('connected_user_id', '!=', $userId)
                ->with('connectedUser')
                ->latest()
                ->get()
                ->map(fn ($connection) => [
                    'id' => $connection->id,
                    'userId' => $connection->connected_user_id,
                    'name' => $connection->connectedUser?->name ?? 'Anonymous peer',
                    'avatarUrl' => $connection->connectedUser?->avatar_url,
                    'bannerUrl' => $connection->connectedUser?->banner_url,
                    'skill' => $connection->skill ?? 'Collaboration',
                    'availability' => $connection->availability ?? 'Available soon',
                    'status' => $connection->status,
                    'activity' => $this->activityStatus($connection->connectedUser?->last_seen_at),
                ]),
            'suggestions' => User::query()
                ->where('id', '!=', $userId)
                ->whereNotIn(
                    'id',
                    PeerConnection::query()
                        ->select('connected_user_id')
                        ->where('user_id', $userId),
                )
                ->latest()
                ->take(12)
                ->get(['id', 'name', 'program', 'availability', 'avatar_url', 'banner_url', 'last_seen_at'])
                ->map(fn ($user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'avatarUrl' => $user->avatar_url,
                    'bannerUrl' => $user->banner_url,
                    'skill' => $user->program ?? 'Collaboration',
                    'availability' => $user->availability ?? 'Open to connect',
                    'activity' => $this->activityStatus($user->last_seen_at),
                ]),
            'chat' => $selectedPeer
                ? [
                    'peer' => [
                        'id' => $selectedPeer->id,
                        'name' => $selectedPeer->name,
                        'avatarUrl' => $selectedPeer->avatar_url,
                        'bannerUrl' => $selectedPeer->banner_url,
                        'activity' => $this->activityStatus($selectedPeer->last_seen_at),
                    ],
                    'messages' => PeerMessage::query()
                        ->where(function ($query) use ($userId, $selectedPeer): void {
                            $query->where('sender_id', $userId)
                                ->where('receiver_id', $selectedPeer->id);
                        })
                        ->orWhere(function ($query) use ($userId, $selectedPeer): void {
                            $query->where('sender_id', $selectedPeer->id)
                                ->where('receiver_id', $userId);
                        })
                        ->with('sender:id,name')
                        ->oldest()
                        ->get()
                        ->map(fn (PeerMessage $message) => [
                            'id' => $message->id,
                            'body' => $message->body,
                            'isMine' => $message->sender_id === $userId,
                            'senderName' => $message->sender?->name,
                            'createdAt' => $message->created_at?->toIso8601String(),
                            'attachment' => $this->attachmentProps(
                                $message->attachment_name,
                                $message->attachment_mime,
                                route('peers.messages.attachments.show', $message),
                            ),
                        ]),
                ]
                : null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'connected_user_id' => [
                'required',
                'exists:users,id',
                Rule::notIn([$request->user()->id]),
                Rule::unique('peer_connections')->where(fn ($query) => $query->where('user_id', $request->user()->id)),
            ],
            'skill' => ['nullable', 'string', 'max:255'],
            'availability' => ['nullable', 'string', 'max:255'],
        ]);

        PeerConnection::create([
            'user_id' => $request->user()->id,
            'connected_user_id' => $validated['connected_user_id'],
            'status' => 'connected',
            'skill' => $validated['skill'] ?? 'Collaboration',
            'availability' => $validated['availability'] ?? 'Available soon',
        ]);
        PeerConnection::query()->firstOrCreate(
            [
                'user_id' => $validated['connected_user_id'],
                'connected_user_id' => $request->user()->id,
            ],
            [
                'status' => 'connected',
                'skill' => $validated['skill'] ?? 'Collaboration',
                'availability' => $validated['availability'] ?? 'Available soon',
            ],
        );

        return redirect()->route('peers.index');
    }

    public function message(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'peer_id' => ['required', 'exists:users,id'],
            'body' => ['required_without:file', 'nullable', 'string', 'max:2000'],
            'file' => $this->attachmentRules(),
        ]);

        abort_unless(
            $this->isConnected($request->user()->id, (int) $validated['peer_id']),
            403,
        );

        $attachment = $this->storeAttachment($validated['file'] ?? null);

        PeerMessage::create([
            'sender_id' => $request->user()->id,
            'receiver_id' => $validated['peer_id'],
            'body' => $validated['body'] ?? '',
            ...$attachment,
        ]);

        $recipient = User::query()->findOrFail($validated['peer_id']);
        $recipient->notify(new SocialActivity(
            'New message',
            "{$request->user()->name} sent you a message".($attachment['attachment_name'] ? ' with an attachment.' : '.'),
            route('peers.index', ['chat' => $request->user()->id]),
        ));

        return to_route('peers.index', ['chat' => $validated['peer_id']]);
    }

    public function attachment(Request $request, PeerMessage $message): StreamedResponse
    {
        abort_unless(
            in_array($request->user()->id, [$message->sender_id, $message->receiver_id], true),
            403,
        );
        abort_unless(
            $message->attachment_path
                && Storage::disk('local')->exists($message->attachment_path),
            404,
        );

        if (in_array($message->attachment_mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return Storage::disk('local')->response($message->attachment_path, $message->attachment_name, [
                'Content-Type' => $message->attachment_mime,
                'X-Content-Type-Options' => 'nosniff',
            ]);
        }

        return Storage::disk('local')->download(
            $message->attachment_path,
            $message->attachment_name ?? 'attachment',
            ['X-Content-Type-Options' => 'nosniff'],
        );
    }

    private function isConnected(int $userId, int $peerId): bool
    {
        return PeerConnection::query()
            ->where(fn ($query) => $query
                ->where('user_id', $userId)
                ->where('connected_user_id', $peerId))
            ->orWhere(fn ($query) => $query
                ->where('user_id', $peerId)
                ->where('connected_user_id', $userId))
            ->exists();
    }

    private function activityStatus(?CarbonInterface $lastSeenAt): string
    {
        if (! $lastSeenAt || $lastSeenAt->lt(now()->subMinutes(15))) {
            return 'offline';
        }

        return $lastSeenAt->lt(now()->subMinutes(2)) ? 'idle' : 'online';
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

        $path = $file->store('peer-message-attachments', 'local');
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
}
