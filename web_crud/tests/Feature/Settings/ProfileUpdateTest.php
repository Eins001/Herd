<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
});

test('profile information can be updated', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'bio' => 'Product designer exploring AI for education.',
            'program' => 'Computer Science',
            'interests' => 'UX research, accessibility, and learning design',
            'location' => 'Seattle, WA',
            'availability' => 'Available evenings and weekends',
            'pronouns' => 'she/her',
            'avatar' => UploadedFile::fake()->image('avatar.png', 400, 400),
            'banner' => UploadedFile::fake()->image('banner.png', 1200, 400),
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->name)->toBe('Test User');
    expect($user->email)->toBe('test@example.com');
    expect($user->bio)->toBe('Product designer exploring AI for education.');
    expect($user->program)->toBe('Computer Science');
    expect($user->interests)->toBe('UX research, accessibility, and learning design');
    expect($user->location)->toBe('Seattle, WA');
    expect($user->availability)->toBe('Available evenings and weekends');
    expect($user->pronouns)->toBe('she/her');
    expect($user->avatar_url)->toContain('/storage/profile-media/');
    expect($user->banner_url)->toContain('/storage/profile-media/');
    expect($user->email_verified_at)->toBeNull();
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('user can delete their account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->delete(route('profile.destroy'), [
            'password' => 'password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('home'));

    $this->assertGuest();
    expect($user->fresh())->toBeNull();
});

test('correct password must be provided to delete account', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->delete(route('profile.destroy'), [
            'password' => 'wrong-password',
        ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect(route('profile.edit'));

    expect($user->fresh())->not->toBeNull();
});
