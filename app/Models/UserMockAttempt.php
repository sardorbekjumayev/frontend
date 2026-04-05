<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserMockAttempt extends Model
{
    protected $fillable = [
        'user_id', 'mock_id', 'total_score', 'reading_score', 
        'math_score', 'rw_raw_score', 'math_raw_score', 
        'current_section', 'current_module', 'duration', 'status'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function mockExam()
    {
        return $this->belongsTo(MockExam::class, 'mock_id');
    }

    public function answers()
    {
        return $this->hasMany(UserAnswer::class, 'attempt_id');
    }
}
