<?php

namespace Database\Factories;

use App\Models\PeerConnection;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PeerConnection>
 */
class PeerConnectionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => 1,
            'connected_user_id' => 2,
            'status' => 'connected',
            'skill' => fake()->randomElement(['UX Research', 'Data Analysis', 'Frontend Design']),
            'availability' => fake()->randomElement(['Available this afternoon', 'Studying for stats', 'Free for review']),
        ];
    }
}
