<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('mock_id')->constrained('mock_exams')->onDelete('cascade');
            $table->enum('category', ['READING_WRITING', 'MATH']);
            $table->enum('question_type', ['TEXT', 'IMAGE'])->default('TEXT');
            $table->text('question_text')->nullable();
            $table->string('question_image')->nullable();
            $table->json('options'); // JSON array of options
            $table->integer('correct_option'); // 0-3
            $table->text('explanation')->nullable();
            $table->enum('difficulty', ['easy', 'medium', 'hard'])->default('medium');
            $table->integer('order_index')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
