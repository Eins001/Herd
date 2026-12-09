<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use App\Models\User;

#[Signature('users:promote-super-admin {email : Email address of an existing account}')]
#[Description('Promote an existing account to Super Admin')]
class PromoteSuperAdmin extends Command
{
    public function handle(): int
    {
        $user = User::query()->where('email', $this->argument('email'))->first();

        if (! $user) {
            $this->error('No existing user was found with that email address.');

            return self::FAILURE;
        }

        $user->forceFill(['role' => 'super_admin'])->save();

        $this->info("{$user->email} is now a Super Admin.");

        return self::SUCCESS;
    }
}
