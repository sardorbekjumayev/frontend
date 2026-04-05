<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Question;
use App\Models\MockExam;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class QuestionController extends Controller
{
    public function index($mockId)
    {
        return Question::where('mock_id', $mockId)->orderBy('order_index')->get();
    }

    public function store(Request $request, $mockId)
    {
        $mockExam = MockExam::findOrFail($mockId);

        $validated = $request->validate([
            'category' => 'required|in:READING_WRITING,MATH',
            'module' => 'required|in:1,2_easy,2_hard',
            'question_type' => 'required|in:TEXT,IMAGE',
            'question_text' => 'nullable|string',
            'question_image' => 'nullable|image|max:2048',
            'options' => 'required|array|size:4',
            'correct_option' => 'required|integer|min:0|max:3',
            'explanation' => 'nullable|string',
            'difficulty' => 'required|in:easy,medium,hard',
            'order_index' => 'nullable|integer',
        ]);

        if ($request->hasFile('question_image')) {
            $path = $request->file('question_image')->store('questions', 'public');
            $validated['question_image'] = $path;
        }

        // Handle option images
        $options = $request->input('options');
        foreach ($options as $i => &$option) {
            if ($request->hasFile("options.$i.image")) {
                $path = $request->file("options.$i.image")->store('options', 'public');
                $option['image'] = $path;
            } else {
                // If it's just a string (old format or no image), convert to object
                if (is_string($option)) {
                    $option = ['text' => $option, 'image' => null];
                }
            }
        }
        $validated['options'] = $options;

        $validated['mock_id'] = $mockId;
        $question = Question::create($validated);

        return response()->json($question, 201);
    }

    public function update(Request $request, $mockId, $qid)
    {
        $question = Question::where('mock_id', $mockId)->findOrFail($qid);

        $validated = $request->validate([
            'category' => 'sometimes|in:READING_WRITING,MATH',
            'module' => 'sometimes|in:1,2_easy,2_hard',
            'question_type' => 'sometimes|in:TEXT,IMAGE',
            'question_text' => 'nullable|string',
            'question_image' => 'nullable|image|max:2048',
            'options' => 'sometimes|array|size:4',
            'correct_option' => 'sometimes|integer|min:0|max:3',
            'explanation' => 'nullable|string',
            'difficulty' => 'sometimes|in:easy,medium,hard',
            'order_index' => 'sometimes|integer',
        ]);

        if ($request->hasFile('question_image')) {
            if ($question->question_image) {
                Storage::disk('public')->delete($question->question_image);
            }
            $path = $request->file('question_image')->store('questions', 'public');
            $validated['question_image'] = $path;
        }

        // Handle option images
        if ($request->has('options')) {
            $options = $request->input('options');
            $existingOptions = $question->options;

            foreach ($options as $i => &$option) {
                if ($request->hasFile("options.$i.image")) {
                    // Delete old image if exists
                    if (isset($existingOptions[$i]['image']) && $existingOptions[$i]['image']) {
                        Storage::disk('public')->delete($existingOptions[$i]['image']);
                    }
                    $path = $request->file("options.$i.image")->store('options', 'public');
                    $option['image'] = $path;
                } else {
                    // Check if image is being deleted (sent as empty string)
                    if (isset($option['image']) && $option['image'] === "") {
                        if (isset($existingOptions[$i]['image']) && $existingOptions[$i]['image']) {
                            Storage::disk('public')->delete($existingOptions[$i]['image']);
                        }
                        $option['image'] = null;
                    } 
                    // Keep old image if not uploading a new one, not deleting, and it was already an object
                    elseif (is_array($option) && !isset($option['image']) && isset($existingOptions[$i]['image'])) {
                        $option['image'] = $existingOptions[$i]['image'];
                    } elseif (is_string($option)) {
                        $option = ['text' => $option, 'image' => null];
                    }
                }
            }
            $validated['options'] = $options;
        }

        $question->update($validated);
        return $question;
    }

    public function destroy($mockId, $qid)
    {
        $question = Question::where('mock_id', $mockId)->findOrFail($qid);
        
        // Delete question image
        if ($question->question_image) {
            Storage::disk('public')->delete($question->question_image);
        }

        // Delete option images
        if (is_array($question->options)) {
            foreach ($question->options as $option) {
                if (isset($option['image']) && $option['image']) {
                    Storage::disk('public')->delete($option['image']);
                }
            }
        }

        $question->delete();
        return response()->noContent();
    }
}
