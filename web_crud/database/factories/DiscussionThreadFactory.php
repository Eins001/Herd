<?php

namespace Database\Factories;

use App\Models\DiscussionThread;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DiscussionThread>
 */
class DiscussionThreadFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(4),
            'reply_count' => fake()->numberBetween(4, 35),
            'last_activity' => fake()->randomElement(['2 mins ago', '20 mins ago', '1 hour ago']),
        ];
    }
}
