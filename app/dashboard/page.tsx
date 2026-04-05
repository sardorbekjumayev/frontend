"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpenCheck, ChartColumnBig, Sigma } from "lucide-react";
import { SubjectBanner } from "@/components/SubjectBanner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { getUserAnalytics, prefetchPracticeCatalog } from "@/lib/api";
import { formatDuration, formatScore } from "@/lib/utils";

interface AnalyticsSummary {
    total_sessions: number;
    avg_total_score: number;
    peak_score: number;
    total_time_spent: number;
}

interface AnalyticsResponse {
    summary: AnalyticsSummary | null;
}

export default function DashboardHomePage() {
    const { user } = useAuth();
    const [summary, setSummary] = useState<AnalyticsSummary | null>(null);

    useEffect(() => {
        const loadSummary = async () => {
            try {
                const response = await getUserAnalytics() as AnalyticsResponse;
                setSummary(response.summary);
            } catch {
                setSummary(null);
            }
        };

        void loadSummary();
        void prefetchPracticeCatalog();
    }, []);

    return (
        <div className="space-y-6">
            <SubjectBanner
                eyebrow="Dashboard Overview"
                title={`Welcome back, ${user?.name?.split(" ")[0] || "Student"}`}
                description="Jump back into your SAT prep, continue unfinished modules, and keep your score moving in the right direction."
                metrics={[
                    { label: "Sessions", value: String(summary?.total_sessions ?? 0) },
                    { label: "Avg Score", value: formatScore(summary?.avg_total_score ?? 0) },
                    { label: "Peak Score", value: formatScore(summary?.peak_score ?? 0) },
                    { label: "Study Time", value: formatDuration(summary?.total_time_spent ?? 0) },
                ]}
            />

            <section className="grid gap-4 lg:grid-cols-3">
                <Link href="/dashboard/reading-writing">
                    <Card className="h-full transition-all hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
                        <CardHeader>
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                                <BookOpenCheck className="h-5 w-5" />
                            </div>
                            <CardTitle>Reading & Writing</CardTitle>
                            <CardDescription>
                                Practice targeted section mocks and sharpen grammar, rhetoric, and comprehension.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <span className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em] text-blue-700">
                                Open section
                                <ArrowRight className="h-4 w-4" />
                            </span>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/dashboard/math">
                    <Card className="h-full transition-all hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md">
                        <CardHeader>
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                                <Sigma className="h-5 w-5" />
                            </div>
                            <CardTitle>Math</CardTitle>
                            <CardDescription>
                                Work through adaptive math modules and build speed across algebra, geometry, and advanced topics.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <span className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em] text-emerald-700">
                                Open section
                                <ArrowRight className="h-4 w-4" />
                            </span>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/dashboard/practice-tests">
                    <Card className="h-full transition-all hover:-translate-y-1 hover:border-amber-200 hover:shadow-md">
                        <CardHeader>
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                                <ChartColumnBig className="h-5 w-5" />
                            </div>
                            <CardTitle>Full Practice Tests</CardTitle>
                            <CardDescription>
                                Simulate the full digital SAT and review your combined Math and Reading & Writing score.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <span className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em] text-amber-700">
                                Start full mock
                                <ArrowRight className="h-4 w-4" />
                            </span>
                        </CardContent>
                    </Card>
                </Link>
            </section>
        </div>
    );
}
