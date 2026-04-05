<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MockExam extends Model
{
    protected $fillable = ['title', 'description', 'category', 'is_full_mock', 'total_time', 'status'];

    public function questions()
    {
        return $this->hasMany(Question::class, 'mock_id');
    }

    public function attempts()
    {
        return $this->hasMany(UserMockAttempt::class, 'mock_id');
    }
}
