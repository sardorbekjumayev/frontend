"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Clock3, Sparkles, Target } from "lucide-react";
import { SubjectBanner } from "@/components/SubjectBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getUserAnalytics } from "@/lib/api";
import { formatDuration, formatRelativeTime, formatScore } from "@/lib/utils";

interface Attempt {
    id: number;
    attempt_number: number;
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
}

interface AnalyticsResponse {
    attempts: Attempt[];
    summary: {
        total_sessions: number;
        avg_total_score: number;
        avg_reading_score: number;
        avg_math_score: number;
        peak_score: number;
        total_time_spent: number;
    } | null;
    insights: Array<{
        type: string;
        title: string;
        description: string;
    }>;
}

export default function AnalyticsPage() {
    const [data, setData] = useState<AnalyticsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadAnalytics = async () => {
            try {
                const response = await getUserAnalytics() as AnalyticsResponse;
                setData(response);
            } catch (loadError) {
                setError(loadError instanceof Error ? loadError.message : "Could not load analytics.");
            } finally {
                setLoading(false);
            }
        };

        void loadAnalytics();
    }, []);

    if (loading) {
        return <LoadingState />;
    }

    if (error) {
        return <ErrorState message={error} />;
    }

    if (!data?.summary) {
        return (
            <div className="space-y-6">
                <SubjectBanner
                    eyebrow="Analytics"
                    title="Your score story starts here"
                    description="Complete your first section or full mock and SATGO.UZ will start building your analytics profile."
                    metrics={[
                        { label: "Sessions", value: "0" },
                        { label: "Avg Score", value: "0/1600" },
                    ]}
                />
                <Card>
                    <CardContent className="py-10 text-center">
                        <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">No completed attempts yet</p>
                        <p className="mt-3 text-sm font-medium text-slate-600">
                            Start a practice set to unlock your score summary and recent results.
                        </p>
                        <Link href="/dashboard/practice-tests" className="mt-6 inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em] text-blue-700">
                            Open practice tests
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <SubjectBanner
                eyebrow="Analytics"
                title="Clear, simple performance tracking"
                description="A quick view of your total score, section averages, time spent, and most recent results."
                metrics={[
                    { label: "Sessions", value: String(data.summary.total_sessions) },
                    { label: "Avg Score", value: formatScore(data.summary.avg_total_score) },
                    { label: "Peak Score", value: formatScore(data.summary.peak_score) },
                    { label: "Study Time", value: formatDuration(data.summary.total_time_spent) },
                ]}
            />

            <section className="grid gap-4 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base uppercase">Reading Avg</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-black tracking-tight text-slate-900">
                            {formatScore(data.summary.avg_reading_score, 800)}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base uppercase">Math Avg</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-black tracking-tight text-slate-900">
                            {formatScore(data.summary.avg_math_score, 800)}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base uppercase">Best Total</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-black tracking-tight text-slate-900">
                            {formatScore(data.summary.peak_score)}
                        </p>
                    </CardContent>
                </Card>
            </section>

            <section className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
                <Card>
                    <CardHeader>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">Attempt History</p>
                        <CardTitle className="text-2xl">Review every completed run</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {data.attempts.map((attempt) => (
                            <div key={attempt.id} className="flex flex-col gap-3 rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm font-black text-slate-900">
                                        {attempt.mock_exam?.title || "Practice Session"}
                                    </p>
                                    <p className="mt-1 text-xs font-black uppercase tracking-[0.16em] text-blue-700">
                                        Attempt #{attempt.attempt_number}
                                    </p>
                                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                                        {formatRelativeTime(attempt.created_at)} · {formatDuration(attempt.duration)}
                                    </p>
                                </div>
                                <div className="text-left sm:text-right">
                                    <p className="text-lg font-black text-slate-900">
                                        {formatScore(
                                            attempt.total_score,
                                            attempt.mock_exam?.is_full_mock ? 1600 : 800
                                        )}
                                    </p>
                                    {attempt.mock_exam?.id ? (
                                        <Link
                                            href={`/dashboard/mock-exams/${attempt.mock_exam.id}/review/${attempt.id}`}
                                            className="text-xs font-black uppercase tracking-[0.16em] text-blue-700"
                                        >
                                            Review
                                        </Link>
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Quick Snapshot</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-3 rounded-2xl bg-blue-50 px-4 py-4">
                                <Target className="h-5 w-5 text-blue-700" />
                                <div>
                                    <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-700">Avg Total</p>
                                    <p className="text-lg font-black text-slate-900">{formatScore(data.summary.avg_total_score)}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-2xl bg-slate-100 px-4 py-4">
                                <Clock3 className="h-5 w-5 text-slate-700" />
                                <div>
                                    <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Time Invested</p>
                                    <p className="text-lg font-black text-slate-900">{formatDuration(data.summary.total_time_spent)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {data.insights.length > 0 ? (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Insights</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {data.insights.map((insight) => (
                                    <div key={`${insight.type}-${insight.title}`} className="rounded-2xl border border-slate-200 px-4 py-4">
                                        <div className="flex items-center gap-2 text-blue-700">
                                            <Sparkles className="h-4 w-4" />
                                            <p className="text-xs font-black uppercase tracking-[0.18em]">{insight.type}</p>
                                        </div>
                                        <p className="mt-2 text-sm font-black text-slate-900">{insight.title}</p>
                                        <p className="mt-1 text-sm font-medium leading-6 text-slate-600">{insight.description}</p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    ) : null}
                </div>
            </section>
        </div>
    );
}

function LoadingState() {
    return (
        <div className="flex min-h-[320px] items-center justify-center rounded-[2rem] border border-slate-200 bg-white">
            <div className="space-y-4 text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-700">Loading analytics...</p>
            </div>
        </div>
    );
}

function ErrorState({ message }: { message: string }) {
    return (
        <div className="rounded-[2rem] border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Analytics unavailable</p>
            <p className="mt-3 text-sm font-medium text-red-700">{message}</p>
        </div>
    );
}
