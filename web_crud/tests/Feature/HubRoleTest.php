<?php

use App\Models\User;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;

test('users, admins and super admins receive only their role pages', function () {
    $user = User::factory()->create(['role' => 'student']);
    $admin = User::factory()->create(['role' => 'admin']);
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $this->actingAs($user)->get(route('admin.users.index'))->assertForbidden();
    $this->get(route('super-admin.index'))->assertForbidden();

    $this->actingAs($admin)->get(route('admin.users.index'))->assertOk();
    $this->get(route('super-admin.index'))->assertForbidden();

    $this->actingAs($superAdmin)->get(route('super-admin.index'))->assertOk();
    $this->get(route('admin.users.index'))->assertOk();
});

test('deleted users cannot recreate an account by signing in with Google', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $deletedUser = User::factory()->create([
        'email' => 'deleted@example.test',
        'google_id' => 'deleted-google-id',
    ]);
    $googleProvider = Mockery::mock();
    $googleProvider->shouldReceive('user')
        ->once()
        ->andReturn(SocialiteUser::fake([
            'id' => 'deleted-google-id',
            'email' => 'deleted@example.test',
        ]));
    Socialite::shouldReceive('driver')
        ->once()
        ->with('google')
        ->andReturn($googleProvider);

    $this->actingAs($admin)
        ->delete(route('admin.users.destroy', $deletedUser))
        ->assertRedirect(route('admin.users.index'));

    $this->post(route('logout'))->assertRedirect(route('home'));

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors([
            'email' => 'No account is linked to this Google account. Sign up before signing in.',
        ]);

    $this->assertGuest();
    $this->assertDatabaseMissing('users', [
        'email' => 'deleted@example.test',
    ]);
});

test('Google sign-in still authenticates an existing account', function () {
    $user = User::factory()->create([
        'email' => 'existing@example.test',
        'google_id' => null,
    ]);
    $googleProvider = Mockery::mock();
    $googleProvider->shouldReceive('user')
        ->once()
        ->andReturn(SocialiteUser::fake([
            'id' => 'existing-google-id',
            'email' => 'existing@example.test',
        ]));
    Socialite::shouldReceive('driver')
        ->once()
        ->with('google')
        ->andReturn($googleProvider);

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('dashboard'));

    $this->assertAuthenticatedAs($user);
    $this->assertDatabaseHas('users', [
        'id' => $user->id,
        'google_id' => 'existing-google-id',
    ]);
});

test('admins can create and delete standard users but cannot edit account details', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $standardUser = User::factory()->create();

    $this->actingAs($admin)
        ->post(route('admin.users.store'), [
            'name' => 'New Student',
            'email' => 'new-student@example.test',
            'password' => 'StrongPassword123!',
            'password_confirmation' => 'StrongPassword123!',
            'role' => 'super_admin',
        ])
        ->assertRedirect(route('admin.users.index'));

    $this->assertDatabaseHas('users', [
        'email' => 'new-student@example.test',
        'role' => 'student',
    ]);

    $this->patch('/admin/users/'.$standardUser->id, [
        'name' => 'Changed User',
        'email' => 'changed@example.test',
    ])->assertStatus(405);

    $this->assertDatabaseHas('users', [
        'id' => $standardUser->id,
        'name' => $standardUser->name,
        'email' => $standardUser->email,
    ]);

    $this->delete(route('admin.users.destroy', $standardUser))
        ->assertRedirect(route('admin.users.index'));
    $this->assertModelMissing($standardUser);
});

test('super admins can assign roles but cannot remove themselves or the final super admin', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);
    $admin = User::factory()->create(['role' => 'admin']);
    $secondSuperAdmin = User::factory()->create(['role' => 'super_admin']);

    $this->actingAs($superAdmin)
        ->patch(route('super-admin.users.role', $admin), ['role' => 'student'])
        ->assertRedirect(route('super-admin.index'));

    $this->assertDatabaseHas('users', ['id' => $admin->id, 'role' => 'student']);

    $this->patch(route('super-admin.users.role', $superAdmin), ['role' => 'admin'])
        ->assertForbidden();

    $this->patch(route('super-admin.users.role', $secondSuperAdmin), ['role' => 'admin'])
        ->assertRedirect(route('super-admin.index'));
});

test('the setup command promotes an existing account and does not create an account', function () {
    $user = User::factory()->create(['email' => 'promote@example.test']);

    $this->artisan('users:promote-super-admin', ['email' => $user->email])
        ->expectsOutput('promote@example.test is now a Super Admin.')
        ->assertExitCode(0);

    $this->assertDatabaseHas('users', ['id' => $user->id, 'role' => 'super_admin']);

    $this->artisan('users:promote-super-admin', ['email' => 'missing@example.test'])
        ->expectsOutput('No existing user was found with that email address.')
        ->assertExitCode(1);
});

test('admins can change the hub announcement and view the audit log', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->patch(route('admin.settings.update'), ['announcement' => 'Study week starts Monday.'])
        ->assertRedirect(route('admin.users.index'));

    $this->assertDatabaseHas('app_settings', [
        'key' => 'announcement',
        'value' => 'Study week starts Monday.',
    ]);

    $this->get(route('admin.logs.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/logs')
            ->where('logs.data.0.action', 'settings.announcement_updated'));
});
