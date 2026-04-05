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
        Schema::table('user_mock_attempts', function (Blueprint $table) {
            $table->string('current_section')->default('READING_WRITING')->after('mock_id');
            $table->string('current_module')->default('1')->after('current_section');
            $table->integer('rw_raw_score')->default(0)->after('reading_score');
            $table->integer('math_raw_score')->default(0)->after('math_score');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('user_mock_attempts', function (Blueprint $table) {
            //
        });
    }
};
