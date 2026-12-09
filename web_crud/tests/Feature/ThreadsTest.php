<?php

use App\Models\DiscussionThread;
use App\Models\ThreadReply;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('thread validation requires a title and post body', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('threads.store'), ['title' => '', 'body' => ''])
        ->assertSessionHasErrors(['title', 'body']);

    expect(DiscussionThread::query()->count())->toBe(0);
});

test('users can post image attachments with a thread without a text body', function () {
    Storage::fake('local');
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('threads.store'), [
            'title' => 'Diagram question',
            'body' => '',
            'file' => UploadedFile::fake()->image('diagram.png'),
        ])
        ->assertRedirect();

    $thread = DiscussionThread::query()->firstOrFail();

    expect($thread->body)->toBe('');
    expect($thread->attachment_name)->toBe('diagram.png');
    Storage::disk('local')->assertExists($thread->attachment_path);

    $this->get(route('threads.attachments.show', $thread))
        ->assertOk()
        ->assertHeader('Content-Type', 'image/png');

    $this->get(route('threads.show', $thread))
        ->assertInertia(fn ($page) => $page
            ->where('thread.attachment.name', 'diagram.png')
            ->where('thread.attachment.isImage', true));
});

test('users can reply with a file attachment and download it', function () {
    Storage::fake('local');
    $user = User::factory()->create();
    $thread = DiscussionThread::factory()->create();

    $this->actingAs($user)
        ->post(route('threads.replies.store', $thread), [
            'body' => '',
            'file' => UploadedFile::fake()->create('notes.pdf', 30, 'application/pdf'),
        ])
        ->assertRedirect();

    $reply = ThreadReply::query()->firstOrFail();

    expect($reply->body)->toBe('');
    expect($reply->attachment_name)->toBe('notes.pdf');
    Storage::disk('local')->assertExists($reply->attachment_path);

    $this->get(route('threads.replies.attachments.show', [$thread, $reply]))
        ->assertOk()
        ->assertDownload('notes.pdf');
});

test('thread messages reject unsupported file attachments', function () {
    Storage::fake('local');
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('threads.store'), [
            'title' => 'Unsupported attachment',
            'body' => 'This should not be accepted.',
            'file' => UploadedFile::fake()->create('malware.php', 12, 'text/plain'),
        ])
        ->assertSessionHasErrors('file');

    expect(DiscussionThread::query()->count())->toBe(0);
});

test('reply attachments cannot be fetched through a different thread', function () {
    Storage::fake('local');
    $user = User::factory()->create();
    $thread = DiscussionThread::factory()->create();
    $otherThread = DiscussionThread::factory()->create();
    $path = UploadedFile::fake()
        ->create('notes.pdf', 10, 'application/pdf')
        ->store('thread-attachments', 'local');
    $reply = ThreadReply::query()->create([
        'discussion_thread_id' => $thread->id,
        'user_id' => $user->id,
        'body' => '',
        'attachment_path' => $path,
        'attachment_name' => 'notes.pdf',
        'attachment_mime' => 'application/pdf',
    ]);

    $this->actingAs($user)
        ->get(route('threads.replies.attachments.show', [$otherThread, $reply]))
        ->assertNotFound();
});

test('deleting a thread removes its attached files', function () {
    Storage::fake('local');
    $user = User::factory()->create();
    $threadPath = 'thread-attachments/thread.txt';
    $replyPath = 'thread-attachments/reply.txt';
    Storage::disk('local')->put($threadPath, 'thread attachment');
    Storage::disk('local')->put($replyPath, 'reply attachment');
    $thread = DiscussionThread::factory()->create([
        'user_id' => $user->id,
        'attachment_path' => $threadPath,
        'attachment_name' => 'thread.txt',
        'attachment_mime' => 'text/plain',
    ]);
    $reply = ThreadReply::query()->create([
        'discussion_thread_id' => $thread->id,
        'user_id' => $user->id,
        'body' => '',
        'attachment_path' => $replyPath,
        'attachment_name' => 'reply.txt',
        'attachment_mime' => 'text/plain',
    ]);

    $this->actingAs($user)
        ->delete(route('threads.destroy', $thread))
        ->assertRedirect(route('threads.index'));

    $this->assertModelMissing($thread);
    $this->assertModelMissing($reply);
    Storage::disk('local')->assertMissing([$threadPath, $replyPath]);
});

test('administrators can remove replies from moderated threads', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $owner = User::factory()->create();
    $thread = DiscussionThread::factory()->create(['user_id' => $owner->id]);
    $reply = ThreadReply::query()->create([
        'discussion_thread_id' => $thread->id,
        'user_id' => $owner->id,
        'body' => 'This reply needs moderation.',
    ]);

    $this->actingAs($admin)
        ->delete(route('threads.replies.destroy', [$thread, $reply]))
        ->assertRedirect(route('threads.show', $thread));

    $this->assertModelMissing($reply);
});

test('users cannot delete a reply belonging to another thread', function () {
    $user = User::factory()->create();
    $thread = DiscussionThread::factory()->create(['user_id' => $user->id]);
    $otherThread = DiscussionThread::factory()->create(['user_id' => $user->id]);
    $reply = ThreadReply::query()->create([
        'discussion_thread_id' => $otherThread->id,
        'user_id' => $user->id,
        'body' => 'Reply on a different thread.',
    ]);

    $this->actingAs($user)
        ->delete(route('threads.replies.destroy', [$thread, $reply]))
        ->assertNotFound();

    $this->assertModelExists($reply);
});
