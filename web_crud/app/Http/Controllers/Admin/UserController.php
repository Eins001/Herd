<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/users', [
            'users' => User::query()
                ->where('role', 'student')
                ->latest()
                ->paginate(20)
                ->through(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'program' => $user->program,
                    'joinedAt' => $user->created_at?->toDateString(),
                ]),
            'announcement' => DB::table('app_settings')->where('key', 'announcement')->value('value') ?? '',
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $user = User::create([...$validated, 'role' => 'student']);
        $this->audit($request, 'user.created', $user);

        return to_route('admin.users.index');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->role === 'student' && $user->id !== $request->user()->id, 403);

        $this->audit($request, 'user.deleted', $user);
        $user->delete();

        return to_route('admin.users.index');
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'announcement' => ['nullable', 'string', 'max:300'],
        ]);

        DB::table('app_settings')->updateOrInsert(
            ['key' => 'announcement'],
            ['value' => $validated['announcement'] ?? '', 'updated_at' => now(), 'created_at' => now()],
        );
        $this->audit($request, 'settings.announcement_updated');

        return to_route('admin.users.index');
    }

    public function logs(): Response
    {
        return Inertia::render('admin/logs', [
            'logs' => DB::table('admin_audit_logs')
                ->leftJoin('users', 'users.id', '=', 'admin_audit_logs.user_id')
                ->latest('admin_audit_logs.created_at')
                ->select([
                    'admin_audit_logs.id',
                    'admin_audit_logs.action',
                    'admin_audit_logs.target_type',
                    'admin_audit_logs.target_id',
                    'admin_audit_logs.created_at',
                    'users.name as actor',
                ])
                ->paginate(30)
                ->through(fn ($log) => [
                    'id' => $log->id,
                    'action' => $log->action,
                    'target' => $log->target_type ? "{$log->target_type} #{$log->target_id}" : 'System setting',
                    'actor' => $log->actor ?? 'Former user',
                    'createdAt' => $log->created_at,
                ]),
        ]);
    }

    private function audit(Request $request, string $action, ?User $target = null): void
    {
        DB::table('admin_audit_logs')->insert([
            'user_id' => $request->user()->id,
            'action' => $action,
            'target_type' => $target ? 'user' : null,
            'target_id' => $target?->id,
            'details' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
