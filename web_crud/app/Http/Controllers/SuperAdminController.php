<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class SuperAdminController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('super-admin', [
            'users' => User::query()->latest()->paginate(30)->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'joinedAt' => $user->created_at?->toDateString(),
            ]),
            'counts' => [
                'users' => User::query()->count(),
                'admins' => User::query()->where('role', 'admin')->count(),
                'superAdmins' => User::query()->where('role', 'super_admin')->count(),
            ],
        ]);
    }

    public function storeAdmin(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $admin = User::create([...$validated, 'role' => 'admin']);
        $this->audit($request, 'admin.created', $admin);

        return to_route('super-admin.index');
    }

    public function updateRole(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', Rule::in(['student', 'admin', 'super_admin'])],
        ]);

        abort_if($user->is($request->user()), 403, 'You cannot change your own role.');

        $user->update(['role' => $validated['role']]);
        $this->audit($request, 'user.role_updated', $user);

        return to_route('super-admin.index');
    }

    private function audit(Request $request, string $action, User $target): void
    {
        DB::table('admin_audit_logs')->insert([
            'user_id' => $request->user()->id,
            'action' => $action,
            'target_type' => 'user',
            'target_id' => $target->id,
            'details' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
