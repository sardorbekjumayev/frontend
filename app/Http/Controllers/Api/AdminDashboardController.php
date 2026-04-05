<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Feedback;
use App\Models\MockExam;
use App\Models\Question;
use App\Models\User;
use App\Models\UserMockAttempt;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    public function index(Request $request)
    {
        if ($request->user()?->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $recentUsers = User::where('role', '!=', 'admin')
            ->latest()
            ->take(5)
            ->get(['id', 'name', 'email', 'status', 'created_at']);

        $recentAttempts = UserMockAttempt::query()
            ->with([
                'user:id,name',
                'mockExam:id,title,is_full_mock',
            ])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($attempt) {
                return [
                    'id' => $attempt->id,
                    'status' => $attempt->status,
                    'total_score' => $attempt->total_score,
                    'max_score' => $attempt->mockExam?->is_full_mock ? 1600 : 800,
                    'created_at' => $attempt->created_at,
                    'user' => [
                        'name' => $attempt->user?->name ?? 'Unknown User',
                    ],
                    'mock_exam' => [
                        'title' => $attempt->mockExam?->title ?? 'Unknown Exam',
                        'is_full_mock' => (bool) ($attempt->mockExam?->is_full_mock ?? false),
                    ],
                ];
            });

        $recentFeedbacks = Feedback::with('user:id,name')
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($feedback) {
                return [
                    'id' => $feedback->id,
                    'content' => $feedback->content,
                    'created_at' => $feedback->created_at,
                    'user' => [
                        'name' => $feedback->user?->name ?? 'SATGO.UZ Student',
                    ],
                ];
            });

        return response()->json([
            'totals' => [
                'students' => User::where('role', '!=', 'admin')->count(),
                'premium_students' => User::where('role', '!=', 'admin')->where('status', 'premium')->count(),
                'questions' => Question::count(),
                'mock_exams' => MockExam::count(),
                'published_mock_exams' => MockExam::where('status', 'published')->count(),
                'completed_attempts' => UserMockAttempt::where('status', 'completed')->count(),
                'in_progress_attempts' => UserMockAttempt::where('status', 'in_progress')->count(),
                'feedbacks' => Feedback::count(),
            ],
            'recent_users' => $recentUsers,
            'recent_attempts' => $recentAttempts,
            'recent_feedbacks' => $recentFeedbacks,
        ]);
    }
}
