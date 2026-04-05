"use client";

import { Flag, X } from "lucide-react";
import type { ExamQuestion } from "@/components/exam/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ExamQuestionOverviewProps {
    open: boolean;
    questions: ExamQuestion[];
    currentQuestionIndex: number;
    selectedAnswers: Record<string, number | null>;
    freeResponseAnswers: Record<string, string>;
    markedQuestions: Record<string, boolean>;
    onClose: () => void;
    onJumpToQuestion: (index: number) => void;
    onSubmit: () => void;
    submitting: boolean;
    showSubmit: boolean;
    submitLabel: string;
}

export function ExamQuestionOverview({
    open,
    questions,
    currentQuestionIndex,
    selectedAnswers,
    freeResponseAnswers,
    markedQuestions,
    onClose,
    onJumpToQuestion,
    onSubmit,
    submitting,
    showSubmit,
    submitLabel,
}: ExamQuestionOverviewProps) {
    if (!open) {
        return null;
    }

    const answeredCount = questions.filter((question) => isAnswered(question, selectedAnswers, freeResponseAnswers)).length;
    const markedCount = questions.filter((question) => Boolean(markedQuestions[String(question.id)])).length;
    const unansweredCount = questions.length - answeredCount;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4" onClick={onClose}>
            <div
                className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[14px] border border-[#DADCE0] bg-white shadow-[0_24px_60px_rgba(15,23,42,0.16)]"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4 border-b border-[#E3E4E7] bg-[#F7F8FA] px-5 py-4 sm:px-6">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3366FF]">Module Overview</p>
                        <h2 className="mt-1 text-xl font-semibold text-[#1A1A1A]">Review your question status before moving on</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#E3E4E7] bg-white text-slate-500 transition-colors hover:bg-slate-50"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                    <div className="grid gap-3 sm:grid-cols-3">
                        <StatusCard label="Answered" value={answeredCount} tone="answered" />
                        <StatusCard label="Unanswered" value={unansweredCount} tone="unanswered" />
                        <StatusCard label="Marked for Review" value={markedCount} tone="marked" />
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
                        <Legend tone="answered" label="Answered" />
                        <Legend tone="unanswered" label="Unanswered" />
                        <Legend tone="marked" label="Marked" />
                        <Legend tone="current" label="Current" />
                    </div>

                    <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
                        {questions.map((question, index) => {
                            const answered = isAnswered(question, selectedAnswers, freeResponseAnswers);
                            const marked = Boolean(markedQuestions[String(question.id)]);
                            const current = index === currentQuestionIndex;

                            return (
                                <button
                                    key={question.id}
                                    type="button"
                                    onClick={() => onJumpToQuestion(index)}
                                    className={cn(
                                        "relative flex min-h-16 flex-col items-center justify-center rounded-[10px] border text-sm font-semibold transition-all",
                                        answered
                                            ? "border-[#AFC4FF] bg-[#EEF3FF] text-[#1947C8]"
                                            : "border-[#E3E4E7] bg-white text-slate-700 hover:bg-[#F7F8FA]",
                                        current ? "ring-2 ring-[#3366FF] ring-offset-2 ring-offset-white" : "",
                                        marked ? "border-[#FFD38A]" : ""
                                    )}
                                >
                                    {marked ? (
                                        <span className="absolute right-2 top-2 rounded-full bg-[#FFF2D8] p-1 text-[#A46A00]">
                                            <Flag className="h-3 w-3" />
                                        </span>
                                    ) : null}
                                    <span className="text-base">{index + 1}</span>
                                    <span className="mt-1 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                                        {answered ? "Answered" : "Open"}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-[#E3E4E7] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <p className="text-sm text-slate-600">
                        Click any number to jump directly to that question.
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Button
                            variant="outline"
                            onClick={onClose}
                            className="rounded-[8px] border-[#E3E4E7] bg-white"
                        >
                            Continue Working
                        </Button>
                        {showSubmit ? (
                            <Button
                                onClick={onSubmit}
                                disabled={submitting}
                                className="rounded-[8px] bg-[#3366FF] text-white hover:bg-[#2f5ae0]"
                            >
                                {submitting ? "Submitting..." : submitLabel}
                            </Button>
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    );
}

function isAnswered(
    question: ExamQuestion,
    selectedAnswers: Record<string, number | null>,
    freeResponseAnswers: Record<string, string>
) {
    const answerMode = question.answer_mode ?? "multiple-choice";

    if (answerMode === "grid-in" || answerMode === "math-expression") {
        return Boolean(freeResponseAnswers[String(question.id)]?.trim());
    }

    return selectedAnswers[String(question.id)] !== null && selectedAnswers[String(question.id)] !== undefined;
}

function StatusCard({
    label,
    value,
    tone,
}: {
    label: string;
    value: number;
    tone: "answered" | "unanswered" | "marked";
}) {
    return (
        <div
            className={cn(
                "rounded-[10px] border px-4 py-4",
                tone === "answered" && "border-[#AFC4FF] bg-[#EEF3FF]",
                tone === "unanswered" && "border-[#E3E4E7] bg-[#F7F8FA]",
                tone === "marked" && "border-[#FFD38A] bg-[#FFF6E7]"
            )}
        >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-[#1A1A1A]">{value}</p>
        </div>
    );
}

function Legend({
    tone,
    label,
}: {
    tone: "answered" | "unanswered" | "marked" | "current";
    label: string;
}) {
    return (
        <span className="inline-flex items-center gap-2">
            <span
                className={cn(
                    "h-3 w-3 rounded-full border",
                    tone === "answered" && "border-[#AFC4FF] bg-[#3366FF]",
                    tone === "unanswered" && "border-[#DADCE0] bg-white",
                    tone === "marked" && "border-[#FFD38A] bg-[#FFCB66]",
                    tone === "current" && "border-[#3366FF] bg-white"
                )}
            />
            {label}
        </span>
    );
}
