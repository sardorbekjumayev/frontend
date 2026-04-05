"use client";

import { memo, type ChangeEvent } from "react";
import { Calculator, CheckSquare, Flag, Grid3X3, Square } from "lucide-react";
import { getStorageUrl } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ExamQuestion } from "@/components/exam/types";

interface ExamAnswerPanelProps {
    question: ExamQuestion;
    questionNumber: number;
    totalQuestions: number;
    marked: boolean;
    onToggleMarked: () => void;
    selectedOption: number | null;
    onSelectOption: (optionIndex: number) => void;
    gridInValue: string;
    onGridInChange: (value: string) => void;
}

export const ExamAnswerPanel = memo(function ExamAnswerPanel({
    question,
    questionNumber,
    totalQuestions,
    marked,
    onToggleMarked,
    selectedOption,
    onSelectOption,
    gridInValue,
    onGridInChange,
}: ExamAnswerPanelProps) {
    const answerMode = question.answer_mode ?? "multiple-choice";

    return (
        <aside className="flex min-h-[420px] flex-col rounded-[10px] border border-[#E3E4E7] bg-white">
            <div className="border-b border-[#DADCE0] bg-[#F7F8FA] px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-[8px] border border-[#DADCE0] bg-white px-3 text-sm font-semibold text-[#1A1A1A]">
                            {questionNumber}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-[#1A1A1A]">Question {questionNumber}</p>
                            <p className="text-xs text-slate-500">of {totalQuestions}</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onToggleMarked}
                        className={cn(
                            "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors",
                            marked
                                ? "border-[#FFD38A] bg-[#FFF6E7] text-[#8A5B00]"
                                : "border-[#E3E4E7] bg-white text-slate-600 hover:bg-[#F7F8FA]"
                        )}
                    >
                        <Flag className="h-4 w-4" />
                        Mark for Review
                    </button>
                </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
                <div className="space-y-4">
                    {renderAnswerArea({
                        answerMode,
                        question,
                        selectedOption,
                        onSelectOption,
                        gridInValue,
                        onGridInChange,
                    })}
                </div>
            </div>
        </aside>
    );
});

function renderAnswerArea({
    answerMode,
    question,
    selectedOption,
    onSelectOption,
    gridInValue,
    onGridInChange,
}: {
    answerMode: NonNullable<ExamQuestion["answer_mode"]> | "multiple-choice";
    question: ExamQuestion;
    selectedOption: number | null;
    onSelectOption: (optionIndex: number) => void;
    gridInValue: string;
    onGridInChange: (value: string) => void;
}) {
    if (answerMode === "grid-in" || answerMode === "math-expression") {
        return (
            <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-md border border-[#E3E4E7] bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-slate-600">
                    {answerMode === "grid-in" ? <Grid3X3 className="h-4 w-4" /> : <Calculator className="h-4 w-4" />}
                    {answerMode === "grid-in" ? "Grid-In Response" : "Math Expression"}
                </div>
                <div className="rounded-[10px] border border-[#E3E4E7] bg-white p-4">
                    <input
                        value={gridInValue}
                        onChange={(event: ChangeEvent<HTMLInputElement>) => onGridInChange(event.target.value)}
                        placeholder={answerMode === "grid-in" ? "Enter your answer" : "Type your expression"}
                        className="w-full rounded-[8px] border border-[#DADCE0] bg-[#F7F8FA] px-4 py-3 text-[15px] text-[#1A1A1A] outline-none transition-colors focus:border-[#3366FF] focus:bg-white"
                    />
                </div>
            </div>
        );
    }

    return (
        <>
            {question.options.map((option, optionIndex) => {
                const optionData = typeof option === "string" ? { text: option, image: null } : option;
                const selected = selectedOption === optionIndex;

                return (
                    <button
                        key={`${question.id}-${optionIndex}`}
                        type="button"
                        onClick={() => onSelectOption(optionIndex)}
                        className={cn(
                            "w-full rounded-[10px] border px-4 py-4 text-left transition-all",
                            selected
                                ? "border-[#3366FF] bg-[#EEF3FF]"
                                : "border-[#E3E4E7] bg-white hover:bg-[#F7F8FA]"
                        )}
                    >
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5">
                                {answerMode === "multi-select" ? (
                                    selected
                                        ? <CheckSquare className="h-5 w-5 text-[#3366FF]" />
                                        : <Square className="h-5 w-5 text-slate-400" />
                                ) : (
                                    <div
                                        className={cn(
                                            "flex h-8 w-8 items-center justify-center rounded-full border text-sm font-semibold",
                                            selected
                                                ? "border-[#3366FF] bg-[#3366FF] text-white"
                                                : "border-[#DADCE0] bg-[#F7F8FA] text-slate-600"
                                        )}
                                    >
                                        {String.fromCharCode(65 + optionIndex)}
                                    </div>
                                )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-3">
                                {optionData.image ? (
                                    <img
                                        src={getStorageUrl(optionData.image)}
                                        alt={`Option ${optionIndex + 1}`}
                                        className="w-full max-w-sm rounded-[8px] border border-[#E3E4E7] object-contain"
                                    />
                                ) : null}
                                {optionData.text ? (
                                    <div
                                        className="text-[15px] leading-7 text-[#1A1A1A]"
                                        dangerouslySetInnerHTML={{ __html: optionData.text }}
                                    />
                                ) : null}
                            </div>
                        </div>
                    </button>
                );
            })}
        </>
    );
}
