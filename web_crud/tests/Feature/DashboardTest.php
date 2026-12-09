<?php

use App\Models\DiscussionThread;
use App\Models\PeerConnection;
use App\Models\PeerMessage;
use App\Models\Resource;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('guests are redirected to the login page', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('authenticated users see their new dashboard summary', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('welcome.name', $user->name)
            ->where('welcome.role', 'Student')
            ->has('stats', 3)
            ->where('stats.0.label', 'Saved library')
            ->where('focus.1.href', route('threads.index'))
            ->where('focus.2.href', route('peers.index')));
});

test('authenticated users can visit the library, saved library, threads and messages', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $this->get(route('resources.index'))->assertOk();
    $this->get(route('library.saved'))->assertOk();
    $this->get(route('threads.index'))->assertOk();
    $this->get(route('peers.index'))->assertOk();
    $this->get('/projects')->assertNotFound();
});

test('the library returns uploaded material and users can save it', function () {
    Storage::fake('local');

    $author = User::factory()->create();
    $reader = User::factory()->create();

    $this->actingAs($author)
        ->post(route('resources.store'), [
            'title' => 'Biology study notes',
            'type' => 'Notes',
            'description' => 'Cell structure review.',
            'file' => UploadedFile::fake()->image('biology-notes.png'),
        ])
        ->assertRedirect(route('resources.index'));

    $resource = Resource::query()->where('title', 'Biology study notes')->firstOrFail();
    Storage::disk('local')->assertExists($resource->file_path);
    $this->assertDatabaseHas('resources', [
        'id' => $resource->id,
        'user_id' => $author->id,
        'original_name' => 'biology-notes.png',
    ]);

    $this->actingAs($reader)
        ->post(route('resources.save', $resource))
        ->assertRedirect();

    $this->assertDatabaseHas('library_saves', [
        'user_id' => $reader->id,
        'resource_id' => $resource->id,
    ]);

    $this->get(route('library.saved'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('library/saved')
            ->has('resources', 1)
            ->where('resources.0.title', 'Biology study notes'));

    $this->get(route('resources.download', $resource))->assertDownload('biology-notes.png');
});

test('users cannot delete another user’s library item', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $resource = Resource::factory()->create(['user_id' => $owner->id]);

    $this->actingAs($otherUser)
        ->delete(route('resources.destroy', $resource))
        ->assertForbidden();

    $this->assertModelExists($resource);
});

test('users can create threads and reply notifications are stored', function () {
    $author = User::factory()->create();
    $responder = User::factory()->create();

    $response = $this->actingAs($author)->post(route('threads.store'), [
        'title' => 'How do I prepare for the lab?',
        'body' => 'What should I review before the practical?',
    ]);

    $thread = DiscussionThread::query()->firstOrFail();
    $response->assertRedirect(route('threads.show', $thread));

    $this->actingAs($responder)
        ->post(route('threads.replies.store', $thread), [
            'body' => 'Review the safety notes and week three slides.',
        ])
        ->assertRedirect(route('threads.show', $thread));

    $this->assertDatabaseHas('thread_replies', [
        'discussion_thread_id' => $thread->id,
        'user_id' => $responder->id,
        'body' => 'Review the safety notes and week three slides.',
    ]);
    $this->assertDatabaseHas('notifications', [
        'notifiable_id' => $author->id,
        'type' => App\Notifications\SocialActivity::class,
    ]);
});

test('users can only delete their own threads', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $thread = DiscussionThread::factory()->create(['user_id' => $owner->id]);

    $this->actingAs($otherUser)
        ->delete(route('threads.destroy', $thread))
        ->assertForbidden();

    $this->assertModelExists($thread);
});

test('peers can exchange messages after connecting', function () {
    $user = User::factory()->create();
    $peer = User::factory()->create();

    $this->actingAs($user)
        ->post(route('peers.store'), ['connected_user_id' => $peer->id])
        ->assertRedirect(route('peers.index'));

    $this->assertDatabaseHas('peer_connections', [
        'user_id' => $peer->id,
        'connected_user_id' => $user->id,
    ]);

    $this->post(route('peers.messages.store'), [
        'peer_id' => $peer->id,
        'body' => 'Are you free to study?',
    ])->assertRedirect(route('peers.index', ['chat' => $peer->id]));

    $this->assertDatabaseHas('peer_messages', [
        'sender_id' => $user->id,
        'receiver_id' => $peer->id,
        'body' => 'Are you free to study?',
    ]);
    $this->assertDatabaseHas('notifications', [
        'notifiable_id' => $peer->id,
        'type' => App\Notifications\SocialActivity::class,
    ]);
});

test('users cannot message a peer they have not connected with', function () {
    $user = User::factory()->create();
    $peer = User::factory()->create();

    $this->actingAs($user)
        ->post(route('peers.messages.store'), [
            'peer_id' => $peer->id,
            'body' => 'This should not send.',
        ])
        ->assertForbidden();

    expect(PeerMessage::query()->count())->toBe(0);
});

test('peers can send and download private file attachments', function () {
    Storage::fake('local');

    $user = User::factory()->create();
    $peer = User::factory()->create();

    $this->actingAs($user)
        ->post(route('peers.store'), ['connected_user_id' => $peer->id])
        ->assertRedirect(route('peers.index'));

    $this->post(route('peers.messages.store'), [
        'peer_id' => $peer->id,
        'body' => '',
        'file' => UploadedFile::fake()->create('study-notes.pdf', 20, 'application/pdf'),
    ])->assertRedirect(route('peers.index', ['chat' => $peer->id]));

    $message = PeerMessage::query()->firstOrFail();
    Storage::disk('local')->assertExists($message->attachment_path);

    $this->get(route('peers.messages.attachments.show', $message))
        ->assertDownload('study-notes.pdf');

    $this->get(route('peers.index', ['chat' => $peer->id]))
        ->assertInertia(fn ($page) => $page
            ->where('chat.messages.0.attachment.name', 'study-notes.pdf')
            ->where('chat.messages.0.body', ''));
});

test('peer image attachments are served inline for conversation participants', function () {
    Storage::fake('local');

    $sender = User::factory()->create();
    $receiver = User::factory()->create();

    $this->actingAs($sender)
        ->post(route('peers.store'), ['connected_user_id' => $receiver->id])
        ->assertRedirect(route('peers.index'));

    $this->post(route('peers.messages.store'), [
        'peer_id' => $receiver->id,
        'body' => 'Here is the diagram.',
        'file' => UploadedFile::fake()->image('diagram.png'),
    ])->assertRedirect(route('peers.index', ['chat' => $receiver->id]));

    $message = PeerMessage::query()->firstOrFail();

    $this->get(route('peers.messages.attachments.show', $message))
        ->assertOk()
        ->assertHeader('Content-Type', 'image/png');
});

test('only participants can retrieve a peer message attachment', function () {
    Storage::fake('local');

    $sender = User::factory()->create();
    $receiver = User::factory()->create();
    $outsider = User::factory()->create();
    $message = PeerMessage::factory()->create([
        'sender_id' => $sender->id,
        'receiver_id' => $receiver->id,
        'attachment_path' => UploadedFile::fake()
            ->create('shared.pdf', 10, 'application/pdf')
            ->store('peer-message-attachments', 'local'),
        'attachment_name' => 'shared.pdf',
        'attachment_mime' => 'application/pdf',
    ]);

    $this->actingAs($outsider)
        ->get(route('peers.messages.attachments.show', $message))
        ->assertForbidden();
});

test('peer messages reject unsupported attachment types', function () {
    Storage::fake('local');

    $user = User::factory()->create();
    $peer = User::factory()->create();

    $this->actingAs($user)
        ->post(route('peers.store'), ['connected_user_id' => $peer->id])
        ->assertRedirect(route('peers.index'));

    $this->from(route('peers.index', ['chat' => $peer->id]))
        ->post(route('peers.messages.store'), [
            'peer_id' => $peer->id,
            'body' => '',
            'file' => UploadedFile::fake()->create('script.exe', 10, 'application/octet-stream'),
        ])
        ->assertSessionHasErrors('file');

    expect(PeerMessage::query()->count())->toBe(0);

    $this->from(route('peers.index', ['chat' => $peer->id]))
        ->post(route('peers.messages.store'), [
            'peer_id' => $peer->id,
            'body' => '',
        ])
        ->assertSessionHasErrors('body');

    expect(PeerMessage::query()->count())->toBe(0);
});

test('administrators can moderate library files and forum threads', function () {
    Storage::fake('local');
    $admin = User::factory()->create(['role' => 'admin']);
    $owner = User::factory()->create();
    $resource = Resource::factory()->create([
        'user_id' => $owner->id,
        'file_path' => null,
    ]);
    $thread = DiscussionThread::factory()->create(['user_id' => $owner->id]);

    $this->actingAs($admin)
        ->delete(route('resources.destroy', $resource))
        ->assertRedirect(route('resources.index'));
    $this->delete(route('threads.destroy', $thread))
        ->assertRedirect(route('threads.index'));

    $this->assertModelMissing($resource);
    $this->assertModelMissing($thread);
    $this->assertDatabaseHas('admin_audit_logs', ['action' => 'resource.moderated']);
    $this->assertDatabaseHas('admin_audit_logs', ['action' => 'thread.moderated']);
});
