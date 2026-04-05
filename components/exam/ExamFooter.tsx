"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, PanelRightOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ExamFooterProps {
    questionNumber: number;
    totalQuestions: number;
    onPrevious: () => void;
    onNext: () => void;
    onSubmit: () => void;
    onOpenOverview: () => void;
    previousDisabled: boolean;
    submitting: boolean;
    submitLabel: string;
    isLastQuestion: boolean;
    mobileAction?: {
        label: string;
        onClick: () => void;
        icon?: ReactNode;
    };
}

export function ExamFooter({
    questionNumber,
    totalQuestions,
    onPrevious,
    onNext,
    onSubmit,
    onOpenOverview,
    previousDisabled,
    submitting,
    submitLabel,
    isLastQuestion,
    mobileAction,
}: ExamFooterProps) {
    return (
        <footer className="sticky bottom-0 z-30 border-t border-[#DADCE0] bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-[1800px] flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            onClick={onPrevious}
                            disabled={previousDisabled}
                            className="rounded-[8px] border-[#E3E4E7] bg-white"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back
                        </Button>

                        {mobileAction ? (
                            <Button
                                variant="outline"
                                onClick={mobileAction.onClick}
                                className="rounded-[8px] border-[#E3E4E7] bg-white lg:hidden"
                            >
                                {mobileAction.icon ?? <PanelRightOpen className="mr-2 h-4 w-4" />}
                                {mobileAction.label}
                            </Button>
                        ) : null}
                    </div>

                    <button
                        type="button"
                        onClick={onOpenOverview}
                        className="text-center text-sm font-medium text-slate-600 transition-colors hover:text-[#3366FF]"
                    >
                        Question {questionNumber} of {totalQuestions}
                    </button>

                    <div className="flex items-center gap-2 self-end md:self-auto">
                        {isLastQuestion ? (
                            <Button
                                onClick={onSubmit}
                                disabled={submitting}
                                className="rounded-[8px] bg-[#3366FF] px-5 text-white hover:bg-[#2f5ae0]"
                            >
                                {submitting ? "Submitting..." : submitLabel}
                            </Button>
                        ) : (
                            <Button
                                onClick={onNext}
                                className="rounded-[8px] bg-[#3366FF] px-5 text-white hover:bg-[#2f5ae0]"
                            >
                                Next
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </footer>
    );
}
