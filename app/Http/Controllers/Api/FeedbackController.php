<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Feedback;

class FeedbackController extends Controller
{
    public function latest()
    {
        $feedbacks = Feedback::with('user:id,name')
            ->latest()
            ->take(15)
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

        return response()->json($feedbacks);
    }

    public function store(Request $request)
    {
        $request->validate([
            'content' => 'required|string',
        ]);

        $feedback = Feedback::create([
            'user_id' => $request->user()->id,
            'content' => $request->content,
        ]);

        return response()->json([
            'message' => 'Feedback submitted successfully',
            'feedback' => $feedback,
        ], 201);
    }

    public function index(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $feedbacks = Feedback::with('user:id,name,email')
            ->latest()
            ->get();

        return response()->json($feedbacks);
    }
}
