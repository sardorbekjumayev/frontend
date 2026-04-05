"use client";

import { memo, type ReactNode } from "react";
import { FileText, ScanSearch, Sigma } from "lucide-react";
import { getStorageUrl } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ExamQuestion } from "@/components/exam/types";

interface ExamContentPanelProps {
    question: ExamQuestion;
    questionNumber: number;
    totalQuestions: number;
    isPassageVisible: boolean;
    showPassageToggle: boolean;
}

export const ExamContentPanel = memo(function ExamContentPanel({
    question,
    questionNumber,
    totalQuestions,
    isPassageVisible,
    showPassageToggle,
}: ExamContentPanelProps) {
    const contentHidden = showPassageToggle && !isPassageVisible;

    return (
        <section className="flex min-h-[420px] flex-col rounded-[10px] border border-[#E3E4E7] bg-white">
            <div className="border-b border-[#DADCE0] bg-[#F7F8FA] px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                            Question {questionNumber} of {totalQuestions}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                            {question.category === "READING_WRITING"
                                ? "Read the passage and answer the question."
                                : "Solve the problem and choose the best answer."}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500">
                        <PanelIcon icon={<FileText className="h-4 w-4" />} label="Prompt" />
                        <PanelIcon icon={<ScanSearch className="h-4 w-4" />} label="Focus" />
                        <PanelIcon icon={<Sigma className="h-4 w-4" />} label="Math" />
                    </div>
                </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
                {contentHidden ? (
                    <div className="flex h-full min-h-[320px] items-center justify-center rounded-[10px] border border-dashed border-[#DADCE0] bg-[#F7F8FA] px-6 text-center text-sm text-slate-500">
                        Passage is hidden. Use the header control to show it again.
                    </div>
                ) : (
                    <div className="space-y-6">
                        {question.question_image ? (
                            <div className="overflow-hidden rounded-[10px] border border-[#E3E4E7] bg-[#F7F8FA] p-3">
                                <img
                                    src={getStorageUrl(question.question_image)}
                                    alt={`Question ${questionNumber}`}
                                    className="w-full rounded-[6px] object-contain"
                                />
                            </div>
                        ) : null}

                        <div
                            className={cn(
                                "max-w-none text-[15px] leading-7 text-[#1A1A1A]",
                                question.category === "READING_WRITING" ? "font-medium" : "font-semibold"
                            )}
                            dangerouslySetInnerHTML={{ __html: question.question_text || "<p>No question text provided.</p>" }}
                        />
                    </div>
                )}
            </div>
        </section>
    );
});

function PanelIcon({ icon, label }: { icon: ReactNode; label: string }) {
    return (
        <span className="inline-flex items-center gap-2 rounded-md border border-[#E3E4E7] bg-white px-2.5 py-1.5 text-xs font-medium">
            {icon}
            {label}
        </span>
    );
}
