<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\MockExam;
use App\Models\Question;
use App\Models\UserMockAttempt;
use App\Models\UserAnswer;
use Illuminate\Support\Facades\Auth;

class PracticeController extends Controller
{
    public function sections()
    {
        return response()->json([
            ['id' => 'READING_WRITING', 'title' => 'Reading & Writing'],
            ['id' => 'MATH', 'title' => 'Math'],
        ]);
    }

    public function sectionMocks($category)
    {
        return MockExam::where('status', 'published')
            ->where('category', $category)
            ->withCount(['questions' => function ($query) use ($category) {
                $query->where('category', $category);
            }])
            ->with(['attempts' => function ($query) {
                $query
                    ->where('user_id', Auth::id())
                    ->latest('created_at');
            }])
            ->get()
            ->map(function ($mock) {
                return $this->decorateMockForUser($mock);
            });
    }

    public function fullMocks()
    {
        return MockExam::where('status', 'published')
            ->where('is_full_mock', true)
            ->withCount('questions')
            ->with(['attempts' => function ($query) {
                $query
                    ->where('user_id', Auth::id())
                    ->latest('created_at');
            }])
            ->get()
            ->map(function ($mock) {
                return $this->decorateMockForUser($mock);
            });
    }

    public function show($id)
    {
        return MockExam::where('status', 'published')->withCount('questions')->findOrFail($id);
    }

    public function startMock($id)
    {
        $mock = MockExam::where('status', 'published')->findOrFail($id);
        $user = Auth::user();

        // Determine the starting section based on the mock's category
        $startSection = $mock->is_full_mock ? 'READING_WRITING' : $mock->category;

        $attempt = UserMockAttempt::where('user_id', $user->id)
            ->where('mock_id', $mock->id)
            ->where('status', 'in_progress')
            ->first();

        if (!$attempt) {
            $attempt = UserMockAttempt::create([
                'user_id'         => $user->id,
                'mock_id'         => $mock->id,
                'current_section' => $startSection,
                'current_module'  => '1',
                'status'          => 'in_progress',
            ]);
        }

        [$attempt, $questions] = $this->resolveAttemptQuestions($attempt, $mock, $startSection);

        if ($questions->isEmpty()) {
            return response()->json([
                'message' => 'No questions are available for this practice set yet.'
            ], 422);
        }

        return response()->json([
            'attempt'         => $attempt,
            'mock'            => $mock,
            'questions'       => $questions,
            'current_section' => $attempt->current_section,
            'current_module'  => $attempt->current_module,
            'is_full_mock'    => $mock->is_full_mock,
        ]);
    }

    public function submitMock(Request $request, $id)
    {
        return \DB::transaction(function () use ($request, $id) {
            $attempt = UserMockAttempt::where('mock_id', $id)
                ->where('user_id', Auth::id())
                ->where('status', 'in_progress')
                ->with('mockExam')
                ->findOrFail($request->attempt_id);

            $answers = $request->input('answers', []);
            $moduleRawScore = 0;

            foreach ($answers as $ans) {
                $question = Question::where('mock_id', $attempt->mock_id)->findOrFail($ans['question_id']);
                $isCorrect = $question->correct_option == $ans['selected_option'];
                
                UserAnswer::updateOrCreate(
                    [
                        'attempt_id' => $attempt->id,
                        'question_id' => $question->id,
                    ],
                    [
                        'selected_option' => $ans['selected_option'],
                        'is_correct' => $isCorrect,
                        'time_spent' => $ans['time_spent'] ?? 0,
                    ]
                );

                if ($isCorrect) {
                    $moduleRawScore++;
                }
            }

            $nextSection = $attempt->current_section;
            $nextModule = $attempt->current_module;
            $isFinished = false;
            $requiresBreak = false;

            // Adaptive Logic & State Management
            if ($attempt->current_section === 'READING_WRITING') {
                if ($attempt->current_module === '1') {
                    $attempt->rw_raw_score = $moduleRawScore;
                    $nextModule = $moduleRawScore >= 15 ? '2_hard' : '2_easy';
                } else {
                    // Finished RW Section
                    $attempt->rw_raw_score += $moduleRawScore;
                    if ($attempt->mockExam->is_full_mock) {
                        $nextSection = 'MATH';
                        $nextModule = '1';
                        $requiresBreak = true;
                    } else {
                        $isFinished = true;
                    }
                }
            } else { // MATH Section
                if ($attempt->current_module === '1') {
                    $attempt->math_raw_score = $moduleRawScore;
                    $nextModule = $moduleRawScore >= 12 ? '2_hard' : '2_easy';
                } else {
                    // Finished Math Section (Exam Over)
                    $attempt->math_raw_score += $moduleRawScore;
                    $isFinished = true;
                }
            }

            if ($isFinished) {
                $this->finalizeAttempt($attempt, (int) $request->duration);
            } else {
                $hasNextQuestions = $this->getModuleQuestions($attempt->mock_id, $nextSection, $nextModule)->isNotEmpty();

                if (!$hasNextQuestions && !$attempt->mockExam->is_full_mock) {
                    $isFinished = true;
                    $requiresBreak = false;
                    $nextSection = $attempt->current_section;
                    $nextModule = $attempt->current_module;

                    $this->finalizeAttempt($attempt, (int) $request->duration);
                } else {
                    if (!$hasNextQuestions) {
                        return response()->json([
                            'message' => 'The next module has no questions configured yet.'
                        ], 422);
                    }

                    $attempt->update([
                        'current_section' => $nextSection,
                        'current_module' => $nextModule,
                        'duration' => $attempt->duration + (int) $request->duration,
                    ]);
                }
            }

            return response()->json([
                'status' => $attempt->status,
                'next_section' => $nextSection,
                'next_module' => $nextModule,
                'requires_break' => $requiresBreak,
                'is_finished' => $isFinished,
                'attempt' => $attempt->load('answers.question')
            ]);
        });
    }

    private function calculateScaledScore($raw, $total)
    {
        // Standard SAT scoring is complex, but for MVP:
        // Score = 200 + (Raw / Total) * 600
        if ($total == 0) return 200;
        $scaled = 200 + round(($raw / $total) * 600);
        return min(800, max(200, $scaled));
    }

    private function getModuleQuestions(int $mockId, string $section, string $module)
    {
        return Question::where('mock_id', $mockId)
            ->where('category', $section)
            ->where('module', $module)
            ->orderBy('order_index')
            ->get();
    }

    private function resolveAttemptQuestions(UserMockAttempt $attempt, MockExam $mock, string $defaultSection): array
    {
        $questions = $this->getModuleQuestions($mock->id, $attempt->current_section, $attempt->current_module);

        if ($questions->isNotEmpty()) {
            return [$attempt, $questions];
        }

        $sections = array_values(array_unique(array_filter([
            $attempt->current_section,
            $defaultSection,
            $mock->category,
        ])));

        $modules = array_values(array_unique(array_filter([
            $attempt->current_module,
            '1',
            '2_easy',
            '2_hard',
        ])));

        foreach ($sections as $section) {
            foreach ($modules as $module) {
                $fallbackQuestions = $this->getModuleQuestions($mock->id, $section, $module);

                if ($fallbackQuestions->isEmpty()) {
                    continue;
                }

                if ($attempt->current_section !== $section || $attempt->current_module !== $module) {
                    $attempt->update([
                        'current_section' => $section,
                        'current_module' => $module,
                    ]);
                    $attempt->refresh();
                }

                return [$attempt, $fallbackQuestions];
            }
        }

        return [$attempt, $questions];
    }

    private function finalizeAttempt(UserMockAttempt $attempt, int $duration): void
    {
        $mock = $attempt->mockExam ?? $attempt->load('mockExam')->mockExam;

        $readingTotal = $mock->is_full_mock
            ? 54
            : Question::where('mock_id', $attempt->mock_id)
                ->where('category', 'READING_WRITING')
                ->count();

        $mathTotal = $mock->is_full_mock
            ? 44
            : Question::where('mock_id', $attempt->mock_id)
                ->where('category', 'MATH')
                ->count();

        $rwScore = $readingTotal > 0
            ? $this->calculateScaledScore($attempt->rw_raw_score, $readingTotal)
            : 0;

        $mathScore = $mathTotal > 0
            ? $this->calculateScaledScore($attempt->math_raw_score, $mathTotal)
            : 0;

        $totalScore = $mock->is_full_mock
            ? $rwScore + $mathScore
            : ($mock->category === 'READING_WRITING' ? $rwScore : $mathScore);

        $attempt->update([
            'reading_score' => $rwScore,
            'math_score' => $mathScore,
            'total_score' => $totalScore,
            'status' => 'completed',
            'duration' => $attempt->duration + $duration,
        ]);
    }

    private function decorateMockForUser(MockExam $mock): MockExam
    {
        $attempts = $mock->attempts;
        $inProgressAttempt = $attempts->firstWhere('status', 'in_progress');
        $completedAttempts = $attempts->where('status', 'completed')->values();
        $latestCompletedAttempt = $completedAttempts->first();
        $completedCount = $completedAttempts->count();

        $mock->user_status = $inProgressAttempt
            ? 'in_progress'
            : ($latestCompletedAttempt ? 'completed' : 'not_started');
        $mock->latest_attempt_id = $latestCompletedAttempt?->id;
        $mock->completed_attempts_count = $completedCount;
        $mock->best_score = $completedAttempts->max('total_score') ?: null;
        $mock->recent_attempts = $completedAttempts
            ->take(3)
            ->values()
            ->map(function ($attempt, $index) use ($completedCount) {
                return [
                    'id' => $attempt->id,
                    'attempt_number' => $completedCount - $index,
                    'total_score' => $attempt->total_score,
                    'reading_score' => $attempt->reading_score,
                    'math_score' => $attempt->math_score,
                    'duration' => $attempt->duration,
                    'created_at' => $attempt->created_at,
                ];
            });
        $mock->unsetRelation('attempts');

        return $mock;
    }

    public function review($attemptId)
    {
        $attempt = UserMockAttempt::where('user_id', Auth::id())
            ->where('status', 'completed')
            ->with(['answers.question', 'mockExam'])
            ->findOrFail($attemptId);

        return response()->json([
            'attempt' => $attempt
        ]);
    }

    public function analytics()
    {
        $user = Auth::user();
        $attempts = UserMockAttempt::where('user_id', $user->id)
            ->where('status', 'completed')
            ->with('mockExam')
            ->orderBy('created_at', 'asc')
            ->get();

        if ($attempts->isEmpty()) {
            return response()->json([
                'attempts' => [],
                'summary' => null,
                'trends' => [],
                'insights' => []
            ]);
        }

        $attemptNumbersByMock = [];
        $attempts = $attempts->map(function ($attempt) use (&$attemptNumbersByMock) {
            $mockKey = (string) $attempt->mock_id;
            $attemptNumbersByMock[$mockKey] = ($attemptNumbersByMock[$mockKey] ?? 0) + 1;
            $attempt->setAttribute('attempt_number', $attemptNumbersByMock[$mockKey]);

            return $attempt;
        });

        // 1. Calculate Summary
        $summary = [
            'total_sessions' => $attempts->count(),
            'avg_total_score' => round($attempts->avg('total_score')),
            'avg_reading_score' => round($attempts->avg('reading_score')),
            'avg_math_score' => round($attempts->avg('math_score')),
            'peak_score' => $attempts->max('total_score'),
            'total_time_spent' => $attempts->sum('duration'),
        ];

        // 2. Trends Data
        $trends = $attempts->map(function ($attempt) {
            return [
                'date' => $attempt->created_at->format('M d'),
                'total_score' => $attempt->total_score,
                'reading_score' => $attempt->reading_score,
                'math_score' => $attempt->math_score,
            ];
        });

        // 3. Sectional Performance & Accuracy
        $allAnswers = UserAnswer::whereIn('attempt_id', $attempts->pluck('id'))
            ->with('question')
            ->get();

        $readingAnswers = $allAnswers->filter(fn($a) => $a->question->category == 'READING_WRITING');
        $mathAnswers = $allAnswers->filter(fn($a) => $a->question->category == 'MATH');

        $accuracy = [
            'reading' => $readingAnswers->count() > 0 ? round(($readingAnswers->where('is_correct', true)->count() / $readingAnswers->count()) * 100) : 0,
            'math' => $mathAnswers->count() > 0 ? round(($mathAnswers->where('is_correct', true)->count() / $mathAnswers->count()) * 100) : 0,
        ];

        $avgTime = [
            'reading' => $readingAnswers->count() > 0 ? round($readingAnswers->avg('time_spent')) : 0,
            'math' => $mathAnswers->count() > 0 ? round($mathAnswers->avg('time_spent')) : 0,
        ];

        // 4. Insights Logic
        $insights = [];
        if ($accuracy['math'] > $accuracy['reading'] + 10) {
            $insights[] = [
                'type' => 'strength',
                'title' => 'Math Powerhouse',
                'description' => 'Your math accuracy is significantly higher. Keep it up!',
            ];
        } elseif ($accuracy['reading'] > $accuracy['math'] + 10) {
            $insights[] = [
                'type' => 'strength',
                'title' => 'Literary Expert',
                'description' => 'You show great strength in Reading & Writing modules.',
            ];
        }

        // Improvement insight
        if ($attempts->count() >= 3) {
            $last3Avg = $attempts->slice(-3)->avg('total_score');
            $prev3Avg = $attempts->slice(-6, 3)->avg('total_score');
            if ($last3Avg > $prev3Avg) {
                $improvement = round((($last3Avg - $prev3Avg) / ($prev3Avg ?: 1)) * 100);
                $insights[] = [
                    'type' => 'improvement',
                    'title' => "Score Improved by {$improvement}%",
                    'description' => 'Your recent efforts are clearly paying off. Maintain this momentum!',
                ];
            }
        }

        // Difficulty Matrix
        $difficultyMatrix = [
            'easy' => $allAnswers->filter(fn($a) => $a->question->difficulty == 'Easy')->count() > 0 ? round(($allAnswers->filter(fn($a) => $a->question->difficulty == 'Easy' && $a->is_correct)->count() / $allAnswers->filter(fn($a) => $a->question->difficulty == 'Easy')->count()) * 100) : 0,
            'medium' => $allAnswers->filter(fn($a) => $a->question->difficulty == 'Medium')->count() > 0 ? round(($allAnswers->filter(fn($a) => $a->question->difficulty == 'Medium' && $a->is_correct)->count() / $allAnswers->filter(fn($a) => $a->question->difficulty == 'Medium')->count()) * 100) : 0,
            'hard' => $allAnswers->filter(fn($a) => $a->question->difficulty == 'Hard')->count() > 0 ? round(($allAnswers->filter(fn($a) => $a->question->difficulty == 'Hard' && $a->is_correct)->count() / $allAnswers->filter(fn($a) => $a->question->difficulty == 'Hard')->count()) * 100) : 0,
        ];

        return response()->json([
            'attempts' => $attempts->reverse()->values(),
            'summary' => $summary,
            'trends' => $trends,
            'accuracy' => $accuracy,
            'avg_time' => $avgTime,
            'insights' => $insights,
            'difficulty_matrix' => $difficultyMatrix
        ]);
    }
}
