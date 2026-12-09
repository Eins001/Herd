<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $savedCount = $user->savedResources()->count();
        $threadCount = $user->discussionThreads()->count();
        $onlineCount = User::query()->where('last_seen_at', '>=', now()->subMinutes(2))->count();

        return Inertia::render('dashboard', [
            'user' => [
                'name' => $user->name,
                'avatar_url' => $user->avatar_url,
                'banner_url' => $user->banner_url,
                'program' => $user->program,
            ],
            'welcome' => [
                'name' => $user->name,
                'role' => ucfirst($user->role ?: 'student'),
            ],
            'stats' => [
                ['label' => 'Saved library', 'value' => $savedCount, 'detail' => 'Files you bookmarked'],
                ['label' => 'Your threads', 'value' => $threadCount, 'detail' => 'Questions and discussions'],
                ['label' => 'Online now', 'value' => $onlineCount, 'detail' => 'People in the hub'],
            ],
            'focus' => [
                ['title' => 'Explore the library', 'detail' => 'Find study guides, class notes, assignments, and useful files shared by your community.', 'action' => 'Browse library', 'href' => route('resources.index')],
                ['title' => 'Join a conversation', 'detail' => 'Ask a question, share what you know, and follow discussions in the community forum.', 'action' => 'Browse threads', 'href' => route('threads.index')],
                ['title' => 'Message your peers', 'detail' => 'Find collaborators and start a direct conversation with people in your hub.', 'action' => 'Open messages', 'href' => route('peers.index')],
            ],
        ]);
    }
}
