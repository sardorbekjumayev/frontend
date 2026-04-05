"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, CircleX, Clock3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getReview, getStorageUrl } from "@/lib/api";
import { formatDuration, formatScore } from "@/lib/utils";

interface QuestionOptionObject {
    text?: string;
    image?: string | null;
}

type QuestionOption = string | QuestionOptionObject;

interface ReviewQuestion {
    id: number;
    question_text: string | null;
    question_image: string | null;
    options: QuestionOption[];
    correct_option: number;
    explanation: string | null;
    category: "READING_WRITING" | "MATH";
    module: string;
    difficulty: string;
}

interface ReviewAnswer {
    id: number;
    selected_option: number | null;
    is_correct: boolean | null;
    time_spent: number;
    question: ReviewQuestion;
}

interface ReviewAttempt {
    id: number;
    total_score: number;
    reading_score: number;
    math_score: number;
    duration: number;
    created_at: string;
    mock_exam?: {
        id: number;
        title: string;
        is_full_mock: boolean;
    };
    answers: ReviewAnswer[];
}

interface ReviewResponse {
    attempt: ReviewAttempt;
}

export default function ReviewPage() {
    const params = useParams<{ attemptId: string | string[] }>();
    const attemptId = Array.isArray(params.attemptId) ? params.attemptId[0] : params.attemptId;
    const [attempt, setAttempt] = useState<ReviewAttempt | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadReview = async () => {
            if (!attemptId) {
                setError("Attempt id is missing.");
                setLoading(false);
                return;
            }

            try {
                const response = await getReview(attemptId) as ReviewResponse;
                setAttempt(response.attempt);
            } catch (loadError) {
                setError(loadError instanceof Error ? loadError.message : "Could not load review.");
            } finally {
                setLoading(false);
            }
        };

        void loadReview();
    }, [attemptId]);

    const correctCount = useMemo(
        () => attempt?.answers.filter((answer) => answer.is_correct).length ?? 0,
        [attempt]
    );

    if (loading) {
        return (
            <div className="flex min-h-[320px] items-center justify-center">
                <div className="space-y-4 text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                    <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-700">Loading review...</p>
                </div>
            </div>
        );
    }

    if (error || !attempt) {
        return (
            <Card className="mx-auto max-w-3xl">
                <CardHeader>
                    <CardTitle className="text-3xl uppercase">Review unavailable</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm font-medium leading-7 text-slate-600">
                        {error || "This completed attempt could not be loaded."}
                    </p>
                    <Link href="/dashboard/analytics" className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em] text-blue-700">
                        <ArrowLeft className="h-4 w-4" />
                        Back to analytics
                    </Link>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <Link href="/dashboard/analytics" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900">
                        <ArrowLeft className="h-4 w-4" />
                        Back to analytics
                    </Link>
                    <h1 className="mt-3 text-3xl font-black uppercase tracking-tight text-slate-900">
                        {attempt.mock_exam?.title || "Practice Review"}
                    </h1>
                    <p className="mt-2 text-sm font-medium text-slate-600">
                        Review every question, your selected answers, and the official explanation.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                    <ScoreCard label="Total Score" value={formatScore(attempt.total_score, attempt.mock_exam?.is_full_mock ? 1600 : 800)} />
                    <ScoreCard label="Reading" value={formatScore(attempt.reading_score, 800)} />
                    <ScoreCard label="Math" value={formatScore(attempt.math_score, 800)} />
                    <ScoreCard label="Duration" value={formatDuration(attempt.duration)} />
                </div>
            </div>

            <Card>
                <CardContent className="grid gap-4 py-6 sm:grid-cols-3">
                    <div className="rounded-[1.5rem] bg-blue-50 px-4 py-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-700">Correct</p>
                        <p className="mt-2 text-3xl font-black tracking-tight text-slate-900">{correctCount}</p>
                    </div>
                    <div className="rounded-[1.5rem] bg-slate-100 px-4 py-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Total Questions</p>
                        <p className="mt-2 text-3xl font-black tracking-tight text-slate-900">{attempt.answers.length}</p>
                    </div>
                    <div className="rounded-[1.5rem] bg-amber-50 px-4 py-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-700">Accuracy</p>
                        <p className="mt-2 text-3xl font-black tracking-tight text-slate-900">
                            {attempt.answers.length > 0 ? Math.round((correctCount / attempt.answers.length) * 100) : 0}%
                        </p>
                    </div>
                </CardContent>
            </Card>

            <section className="space-y-4">
                {attempt.answers.map((answer, index) => (
                    <Card key={answer.id}>
                        <CardHeader>
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                                        Question {index + 1} · {formatSection(answer.question.category)} · Module {formatModule(answer.question.module)}
                                    </p>
                                    <CardTitle className="mt-3 text-xl">Review the question and explanation</CardTitle>
                                </div>
                                <div className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-black uppercase tracking-[0.18em] ${
                                    answer.is_correct ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                                }`}>
                                    {answer.is_correct ? <CheckCircle2 className="h-4 w-4" /> : <CircleX className="h-4 w-4" />}
                                    {answer.is_correct ? "Correct" : "Incorrect"}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="rounded-[1.5rem] bg-slate-50 p-5">
                                {answer.question.question_image ? (
                                    <img
                                        src={getStorageUrl(answer.question.question_image)}
                                        alt={`Question ${index + 1}`}
                                        className="mb-5 w-full rounded-2xl border border-slate-200 object-contain"
                                    />
                                ) : null}

                                <div
                                    className="text-sm font-medium leading-7 text-slate-700"
                                    dangerouslySetInnerHTML={{ __html: answer.question.question_text || "<p>No question text provided.</p>" }}
                                />
                            </div>

                            <div className="space-y-3">
                                {answer.question.options.map((option, optionIndex) => {
                                    const optionData = typeof option === "string" ? { text: option, image: null } : option;
                                    const isCorrect = optionIndex === answer.question.correct_option;
                                    const isSelected = optionIndex === answer.selected_option;

                                    return (
                                        <div
                                            key={`${answer.id}-${optionIndex}`}
                                            className={`rounded-[1.5rem] border px-4 py-4 ${
                                                isCorrect
                                                    ? "border-emerald-200 bg-emerald-50"
                                                    : isSelected
                                                        ? "border-red-200 bg-red-50"
                                                        : "border-slate-200 bg-white"
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                                                    isCorrect
                                                        ? "bg-emerald-600 text-white"
                                                        : isSelected
                                                            ? "bg-red-600 text-white"
                                                            : "bg-slate-100 text-slate-500"
                                                }`}>
                                                    {String.fromCharCode(65 + optionIndex)}
                                                </div>
                                                <div className="space-y-3">
                                                    {optionData.image ? (
                                                        <img
                                                            src={getStorageUrl(optionData.image)}
                                                            alt={`Option ${optionIndex + 1}`}
                                                            className="w-full max-w-sm rounded-2xl border border-slate-200 object-contain"
                                                        />
                                                    ) : null}
                                                    {optionData.text ? (
                                                        <div
                                                            className="text-sm font-medium leading-7 text-slate-700"
                                                            dangerouslySetInnerHTML={{ __html: optionData.text }}
                                                        />
                                                    ) : null}
                                                    <div className="flex flex-wrap gap-2 text-[10px] font-black uppercase tracking-[0.18em]">
                                                        {isCorrect ? <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">Correct Answer</span> : null}
                                                        {isSelected ? <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">Your Choice</span> : null}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {answer.question.explanation ? (
                                <div className="rounded-[1.5rem] border border-blue-100 bg-blue-50 p-5">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-700">Explanation</p>
                                    <div
                                        className="mt-3 text-sm font-medium leading-7 text-slate-700"
                                        dangerouslySetInnerHTML={{ __html: answer.question.explanation }}
                                    />
                                </div>
                            ) : null}

                            <div className="flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                                <span className="inline-flex items-center gap-2">
                                    <Clock3 className="h-4 w-4" />
                                    {formatDuration(answer.time_spent)}
                                </span>
                                <span>Difficulty: {answer.question.difficulty}</span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </section>
        </div>
    );
}

function ScoreCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[1.5rem] border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{label}</p>
            <p className="mt-2 text-lg font-black tracking-tight text-slate-900">{value}</p>
        </div>
    );
}

function formatSection(section: string) {
    return section === "READING_WRITING" ? "Reading & Writing" : "Math";
}

function formatModule(module: string) {
    if (module === "2_easy") return "2 Easy";
    if (module === "2_hard") return "2 Hard";
    return module;
}
