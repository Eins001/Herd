<?php

use App\Http\Controllers\Auth\GoogleController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\NotificationsController;
use App\Http\Controllers\PeersController;
use App\Http\Controllers\ResourcesController;
use App\Http\Controllers\SavedLibraryController;
use App\Http\Controllers\SuperAdminController;
use App\Http\Controllers\ThreadsController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::get('auth/google', [GoogleController::class, 'redirect'])->name('auth.google.redirect');
Route::get('auth/google/callback', [GoogleController::class, 'callback'])->name('auth.google.callback');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::get('resources', [ResourcesController::class, 'index'])->name('resources.index');
    Route::post('resources', [ResourcesController::class, 'store'])->name('resources.store');
    Route::patch('resources/{resource}', [ResourcesController::class, 'update'])->name('resources.update');
    Route::delete('resources/{resource}', [ResourcesController::class, 'destroy'])->name('resources.destroy');
    Route::get('resources/{resource}/download', [ResourcesController::class, 'download'])->name('resources.download');
    Route::post('resources/{resource}/save', [SavedLibraryController::class, 'store'])->name('resources.save');
    Route::delete('resources/{resource}/save', [SavedLibraryController::class, 'destroy'])->name('resources.unsave');

    Route::get('library/saved', [SavedLibraryController::class, 'index'])->name('library.saved');

    Route::get('threads', [ThreadsController::class, 'index'])->name('threads.index');
    Route::post('threads', [ThreadsController::class, 'store'])->name('threads.store');
    Route::get('threads/{thread}', [ThreadsController::class, 'show'])->name('threads.show');
    Route::get('threads/{thread}/attachment', [ThreadsController::class, 'threadAttachment'])->name('threads.attachments.show');
    Route::post('threads/{thread}/replies', [ThreadsController::class, 'reply'])->name('threads.replies.store');
    Route::get('threads/{thread}/replies/{reply}/attachment', [ThreadsController::class, 'replyAttachment'])->name('threads.replies.attachments.show');
    Route::delete('threads/{thread}/replies/{reply}', [ThreadsController::class, 'destroyReply'])->name('threads.replies.destroy');
    Route::patch('threads/{thread}', [ThreadsController::class, 'update'])->name('threads.update');
    Route::delete('threads/{thread}', [ThreadsController::class, 'destroy'])->name('threads.destroy');

    Route::get('peers', [PeersController::class, 'index'])->name('peers.index');
    Route::post('peers', [PeersController::class, 'store'])->name('peers.store');
    Route::post('peers/messages', [PeersController::class, 'message'])->name('peers.messages.store');
    Route::get('peers/messages/{message}/attachment', [PeersController::class, 'attachment'])->name('peers.messages.attachments.show');
    Route::post('notifications/{notification}/read', [NotificationsController::class, 'read'])->name('notifications.read');

    Route::middleware('role:admin,super_admin')->prefix('admin')->name('admin.')->group(function (): void {
        Route::get('users', [AdminUserController::class, 'index'])->name('users.index');
        Route::post('users', [AdminUserController::class, 'store'])->name('users.store');
        Route::delete('users/{user}', [AdminUserController::class, 'destroy'])->name('users.destroy');
        Route::patch('settings', [AdminUserController::class, 'updateSettings'])->name('settings.update');
        Route::get('logs', [AdminUserController::class, 'logs'])->name('logs.index');
    });

    Route::middleware('role:super_admin')->prefix('super-admin')->name('super-admin.')->group(function (): void {
        Route::get('/', [SuperAdminController::class, 'index'])->name('index');
        Route::post('admins', [SuperAdminController::class, 'storeAdmin'])->name('admins.store');
        Route::patch('users/{user}/role', [SuperAdminController::class, 'updateRole'])->name('users.role');
    });
});

require __DIR__.'/settings.php';
