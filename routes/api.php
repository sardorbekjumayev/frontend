<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AdminUserController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/admin/login', [AuthController::class, 'adminLogin']);
Route::get('/feedbacks/latest', [\App\Http\Controllers\Api\FeedbackController::class, 'latest']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Admin Routes
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('users', [AdminUserController::class, 'index']);
        Route::get('stats', [\App\Http\Controllers\Api\AdminDashboardController::class, 'index']);
        Route::apiResource('mock-exams', \App\Http\Controllers\Api\Admin\MockExamController::class);
        Route::get('mock-exams/{id}/questions', [\App\Http\Controllers\Api\Admin\QuestionController::class, 'index']);
        Route::post('mock-exams/{id}/questions', [\App\Http\Controllers\Api\Admin\QuestionController::class, 'store']);
        Route::put('mock-exams/{id}/questions/{qid}', [\App\Http\Controllers\Api\Admin\QuestionController::class, 'update']);
        Route::delete('mock-exams/{id}/questions/{qid}', [\App\Http\Controllers\Api\Admin\QuestionController::class, 'destroy']);
        
        Route::get('feedbacks', [\App\Http\Controllers\Api\FeedbackController::class, 'index']);
        Route::put('profile', [\App\Http\Controllers\Api\ProfileController::class, 'update']);
    });

    // User Routes
    Route::prefix('practice')->group(function () {
        Route::get('sections', [\App\Http\Controllers\Api\User\PracticeController::class, 'sections']);
        Route::get('sections/{category}/mocks', [\App\Http\Controllers\Api\User\PracticeController::class, 'sectionMocks']);
        Route::get('mock-exams', [\App\Http\Controllers\Api\User\PracticeController::class, 'fullMocks']);
        Route::get('mock-exams/{id}', [\App\Http\Controllers\Api\User\PracticeController::class, 'show']);
        Route::post('mock-exams/{id}/start', [\App\Http\Controllers\Api\User\PracticeController::class, 'startMock']);
        Route::post('mock-exams/{id}/submit', [\App\Http\Controllers\Api\User\PracticeController::class, 'submitMock']);
        Route::get('attempts/{id}/review', [\App\Http\Controllers\Api\User\PracticeController::class, 'review']);
        Route::get('analytics', [\App\Http\Controllers\Api\User\PracticeController::class, 'analytics']);
    });

    Route::post('feedbacks', [\App\Http\Controllers\Api\FeedbackController::class, 'store']);
    Route::put('profile', [\App\Http\Controllers\Api\ProfileController::class, 'update']);
});
