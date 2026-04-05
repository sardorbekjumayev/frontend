<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\MockExam;
use Illuminate\Http\Request;

class MockExamController extends Controller
{
    public function index()
    {
        return MockExam::latest()->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'category' => 'nullable|in:READING_WRITING,MATH',
            'is_full_mock' => 'required|boolean',
            'total_time' => 'required|integer',
            'status' => 'required|in:draft,published',
        ]);

        $mockExam = MockExam::create($validated);
        return response()->json($mockExam, 201);
    }

    public function show($id)
    {
        return MockExam::with('questions')->findOrFail($id);
    }

    public function update(Request $request, $id)
    {
        $mockExam = MockExam::findOrFail($id);
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'category' => 'nullable|in:READING_WRITING,MATH',
            'is_full_mock' => 'sometimes|boolean',
            'total_time' => 'sometimes|integer',
            'status' => 'sometimes|in:draft,published',
        ]);

        $mockExam->update($validated);
        return $mockExam;
    }

    public function destroy($id)
    {
        $mockExam = MockExam::findOrFail($id);
        $mockExam->delete();
        return response()->noContent();
    }
}
