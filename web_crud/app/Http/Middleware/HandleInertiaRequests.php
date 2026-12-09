<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        if ($user
            && ! $request->headers->has('X-Inertia-Partial-Component')
            && (! $user->last_seen_at || $user->last_seen_at->lt(now()->subMinute()))) {
            $user->forceFill(['last_seen_at' => now()])->save();
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => ['user' => $user],
            'notifications' => fn () => $user
                ? $user->notifications()->latest()->limit(8)->get()->map(fn ($notification) => [
                    'id' => $notification->id,
                    'title' => $notification->data['title'] ?? 'New activity',
                    'body' => $notification->data['body'] ?? '',
                    'url' => $notification->data['url'] ?? route('dashboard'),
                    'createdAt' => $notification->created_at?->diffForHumans(),
                    'readAt' => $notification->read_at?->toIso8601String(),
                ])
                : [],
            'unreadNotificationCount' => fn () => $user?->unreadNotifications()->count() ?? 0,
            'appSettings' => fn () => [
                'announcement' => \Illuminate\Support\Facades\DB::table('app_settings')
                    ->where('key', 'announcement')
                    ->value('value'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
