"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface RecentAttempt {
    id: number;
    attempt_number: number;
    total_score: number;
    reading_score: number;
    math_score: number;
    duration: number;
    created_at: string;
}

export interface PracticeMockCardData {
    id: number;
    title: string;
    description: string | null;
    total_time: number;
    questions_count: number;
    user_status: "not_started" | "in_progress" | "completed";
    latest_attempt_id: number | null;
    completed_attempts_count: number;
    best_score: number | null;
    recent_attempts: RecentAttempt[];
}

interface MockExamCardProps {
    mock: PracticeMockCardData;
    badgeLabel: string;
    badgeClassName: string;
    hoverClassName: string;
    actionClassName: string;
    icon: LucideIcon;
    defaultDescription: string;
}

export function MockExamCard({
    mock,
    badgeLabel,
    badgeClassName,
    hoverClassName,
    actionClassName,
    icon: Icon,
    defaultDescription,
}: MockExamCardProps) {
    const primaryHref = `/dashboard/mock-exams/${mock.id}/start`;
    const primaryLabel = mock.user_status === "in_progress" ? "Continue" : "Start";

    return (
        <Card className={cn("transition-all hover:-translate-y-1 hover:shadow-md", hoverClassName)}>
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className={cn("mb-3 inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em]", badgeClassName)}>
                            {badgeLabel}
                        </div>
                        <CardTitle>{mock.title}</CardTitle>
                        <CardDescription className="mt-2">
                            {mock.description || defaultDescription}
                        </CardDescription>
                    </div>
                    <div className="rounded-2xl bg-slate-100 px-3 py-2 text-right text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                        {mock.user_status.replace("_", " ")}
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-5 border-t border-slate-100 pt-6">
                <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-slate-500">
                    <span className="inline-flex items-center gap-2">
                        <Clock3 className="h-4 w-4" />
                        {mock.total_time} mins
                    </span>
                    <span className="inline-flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {mock.questions_count} questions
                    </span>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <Link href={primaryHref} className={cn("inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-white", actionClassName)}>
                        {primaryLabel}
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}
