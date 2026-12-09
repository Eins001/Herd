<?php

use App\Models\Resource;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('the library rejects unsupported uploads without storing a record', function () {
    Storage::fake('local');
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('resources.store'), [
            'title' => 'Unexpected file',
            'type' => 'Other',
            'file' => UploadedFile::fake()->create('unexpected.php', 12, 'text/plain'),
        ])
        ->assertSessionHasErrors('file');

    expect(Resource::query()->count())->toBe(0);
});

test('a user can remove a saved file and cannot see another user’s saved files', function () {
    $owner = User::factory()->create();
    $reader = User::factory()->create();
    $otherReader = User::factory()->create();
    $resource = Resource::factory()->create(['user_id' => $owner->id]);

    $this->actingAs($reader)
        ->post(route('resources.save', $resource))
        ->assertRedirect();

    $this->get(route('library.saved'))
        ->assertInertia(fn ($page) => $page->has('resources', 1));

    $this->actingAs($otherReader)
        ->get(route('library.saved'))
        ->assertInertia(fn ($page) => $page->has('resources', 0));

    $this->actingAs($reader)
        ->delete(route('resources.unsave', $resource))
        ->assertRedirect();

    $this->assertDatabaseMissing('library_saves', [
        'user_id' => $reader->id,
        'resource_id' => $resource->id,
    ]);
});
