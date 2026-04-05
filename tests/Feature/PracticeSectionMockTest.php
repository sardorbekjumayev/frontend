<?php

use App\Models\MockExam;
use App\Models\Question;
use App\Models\User;
use App\Models\UserMockAttempt;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

function createPracticeQuestion(MockExam $mock, array $overrides = []): Question
{
    return Question::create(array_merge([
        'mock_id' => $mock->id,
        'category' => $mock->category,
        'module' => '1',
        'question_type' => 'TEXT',
        'question_text' => '<p>Sample question</p>',
        'options' => [
            ['text' => 'A'],
            ['text' => 'B'],
            ['text' => 'C'],
            ['text' => 'D'],
        ],
        'correct_option' => 0,
        'difficulty' => 'easy',
        'order_index' => 1,
    ], $overrides));
}

test('start mock falls back to an available module for section practice attempts', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $mock = MockExam::create([
        'title' => 'Math Module Drill',
        'description' => 'Section-only practice set',
        'category' => 'MATH',
        'is_full_mock' => false,
        'total_time' => 35,
        'status' => 'published',
    ]);

    createPracticeQuestion($mock, [
        'category' => 'MATH',
        'module' => '1',
    ]);

    $attempt = UserMockAttempt::create([
        'user_id' => $user->id,
        'mock_id' => $mock->id,
        'current_section' => 'MATH',
        'current_module' => '2_easy',
        'status' => 'in_progress',
    ]);

    $response = $this->postJson("/api/practice/mock-exams/{$mock->id}/start");

    $response
        ->assertOk()
        ->assertJsonPath('current_section', 'MATH')
        ->assertJsonPath('current_module', '1')
        ->assertJsonCount(1, 'questions');

    expect($attempt->fresh()->current_module)->toBe('1');
});

test('section practice mock finishes when no follow-up module exists', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $mock = MockExam::create([
        'title' => 'Reading Drill',
        'description' => 'Single-section reading practice',
        'category' => 'READING_WRITING',
        'is_full_mock' => false,
        'total_time' => 32,
        'status' => 'published',
    ]);

    $question = createPracticeQuestion($mock, [
        'category' => 'READING_WRITING',
        'module' => '1',
    ]);

    $attempt = UserMockAttempt::create([
        'user_id' => $user->id,
        'mock_id' => $mock->id,
        'current_section' => 'READING_WRITING',
        'current_module' => '1',
        'status' => 'in_progress',
    ]);

    $response = $this->postJson("/api/practice/mock-exams/{$mock->id}/submit", [
        'attempt_id' => $attempt->id,
        'duration' => 120,
        'answers' => [
            [
                'question_id' => $question->id,
                'selected_option' => 0,
                'time_spent' => 30,
            ],
        ],
    ]);

    $response
        ->assertOk()
        ->assertJsonPath('is_finished', true)
        ->assertJsonPath('requires_break', false)
        ->assertJsonPath('attempt.status', 'completed');

    $attempt->refresh();

    expect($attempt->status)->toBe('completed');
    expect($attempt->reading_score)->toBeGreaterThan(0);
    expect($attempt->math_score)->toBe(0);
    expect($attempt->total_score)->toBe($attempt->reading_score);
});

test('practice mock listings expose recent completed attempts for retakes', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $mock = MockExam::create([
        'title' => 'Math Retake Drill',
        'description' => 'Repeatable section practice',
        'category' => 'MATH',
        'is_full_mock' => false,
        'total_time' => 35,
        'status' => 'published',
    ]);

    createPracticeQuestion($mock, [
        'category' => 'MATH',
        'module' => '1',
    ]);

    $firstAttempt = UserMockAttempt::create([
        'user_id' => $user->id,
        'mock_id' => $mock->id,
        'current_section' => 'MATH',
        'current_module' => '1',
        'status' => 'completed',
        'total_score' => 610,
        'math_score' => 610,
        'duration' => 900,
        'created_at' => now()->subDays(3),
        'updated_at' => now()->subDays(3),
    ]);

    $secondAttempt = UserMockAttempt::create([
        'user_id' => $user->id,
        'mock_id' => $mock->id,
        'current_section' => 'MATH',
        'current_module' => '1',
        'status' => 'completed',
        'total_score' => 640,
        'math_score' => 640,
        'duration' => 870,
        'created_at' => now()->subDays(2),
        'updated_at' => now()->subDays(2),
    ]);

    $thirdAttempt = UserMockAttempt::create([
        'user_id' => $user->id,
        'mock_id' => $mock->id,
        'current_section' => 'MATH',
        'current_module' => '1',
        'status' => 'completed',
        'total_score' => 690,
        'math_score' => 690,
        'duration' => 840,
        'created_at' => now()->subDay(),
        'updated_at' => now()->subDay(),
    ]);

    $response = $this->getJson('/api/practice/sections/MATH/mocks');

    $response
        ->assertOk()
        ->assertJsonPath('0.completed_attempts_count', 3)
        ->assertJsonPath('0.best_score', 690)
        ->assertJsonPath('0.latest_attempt_id', $thirdAttempt->id)
        ->assertJsonPath('0.recent_attempts.0.id', $thirdAttempt->id)
        ->assertJsonPath('0.recent_attempts.1.id', $secondAttempt->id)
        ->assertJsonPath('0.recent_attempts.2.id', $firstAttempt->id)
        ->assertJsonPath('0.recent_attempts.0.attempt_number', 3)
        ->assertJsonPath('0.recent_attempts.1.attempt_number', 2)
        ->assertJsonPath('0.recent_attempts.2.attempt_number', 1);
});
