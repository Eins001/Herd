<?php

namespace Database\Factories;

use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->words(3, true),
            'owner_name' => fake()->name(),
            'progress' => fake()->numberBetween(10, 95),
            'due_label' => fake()->randomElement(['Fri, 4:00 PM', 'Mon, 10:00 AM', 'Tue, 2:30 PM']),
            'description' => fake()->sentence(),
        ];
    }
}
