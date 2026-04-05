<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    protected $fillable = [
        'mock_id', 'category', 'question_type', 'question_text', 
        'question_image', 'options', 'correct_option', 'explanation', 
        'difficulty', 'order_index', 'module'
    ];

    protected $casts = [
        'options' => 'array',
    ];

    public function mockExam()
    {
        return $this->belongsTo(MockExam::class, 'mock_id');
    }
}
