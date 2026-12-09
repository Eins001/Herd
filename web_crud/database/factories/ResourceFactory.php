<?php

namespace Database\Factories;

use App\Models\Resource;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<resource>
 */
class ResourceFactory extends Factory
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
            'type' => fake()->randomElement(['Lecture notes', 'Past questions', 'Study guide']),
            'description' => fake()->sentence(),
            'score' => fake()->randomFloat(1, 4.0, 5.0),
            'file_count' => fake()->numberBetween(3, 18),
        ];
    }
}
