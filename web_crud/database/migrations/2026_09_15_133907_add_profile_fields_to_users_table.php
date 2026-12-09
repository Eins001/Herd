<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->text('bio')->nullable()->after('email');
            $table->string('program')->nullable()->after('bio');
            $table->text('interests')->nullable()->after('program');
            $table->string('location')->nullable()->after('interests');
            $table->string('availability')->nullable()->after('location');
            $table->string('pronouns')->nullable()->after('availability');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'bio',
                'program',
                'interests',
                'location',
                'availability',
                'pronouns',
            ]);
        });
    }
};
