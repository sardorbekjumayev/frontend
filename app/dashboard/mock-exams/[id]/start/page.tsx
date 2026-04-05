"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, PauseCircle } from "lucide-react";
import { ExamAnswerPanel } from "@/components/exam/ExamAnswerPanel";
import { ExamContentPanel } from "@/components/exam/ExamContentPanel";
import { ExamFooter } from "@/components/exam/ExamFooter";
import { ExamHeader } from "@/components/exam/ExamHeader";
import { ExamQuestionOverview } from "@/components/exam/ExamQuestionOverview";
import type { ExamQuestion } from "@/components/exam/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { startMock, submitMock } from "@/lib/api";
import { formatDuration } from "@/lib/utils";

interface MockExam {
    id: number;
    title: string;
    description: string | null;
    total_time: number;
    is_full_mock: boolean;
    category?: string | null;
}

interface Attempt {
    id: number;
    current_section: string;
    current_module: string;
    status: string;
    duration: number;
}

interface StartResponse {
    attempt: Attempt;
    mock: MockExam;
    questions: ExamQuestion[];
    current_section: string;
    current_module: string;
    is_full_mock: boolean;
}

interface SubmitResponse {
    status: string;
    next_section: string;
    next_module: string;
    requires_break: boolean;
    is_finished: boolean;
    attempt: {
        id: number;
    };
}

export default function StartMockPage() {
    const params = useParams<{ id: string | string[] }>();
    const router = useRouter();
    const examId = Array.isArray(params.id) ? params.id[0] : params.id;
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [mock, setMock] = useState<MockExam | null>(null);
    const [attempt, setAttempt] = useState<Attempt | null>(null);
    const [questions, setQuestions] = useState<ExamQuestion[]>([]);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number | null>>({});
    const [freeResponseAnswers, setFreeResponseAnswers] = useState<Record<string, string>>({});
    const [moduleElapsedSeconds, setModuleElapsedSeconds] = useState(0);
    const [breakInfo, setBreakInfo] = useState<{ nextSection: string; nextModule: string } | null>(null);
    const [markedQuestions, setMarkedQuestions] = useState<Record<string, boolean>>({});
    const [directionsOpen, setDirectionsOpen] = useState(false);
    const [passageVisible, setPassageVisible] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [fullscreenSupported, setFullscreenSupported] = useState(false);
    const [mobileAnswerOpen, setMobileAnswerOpen] = useState(false);
    const [overviewOpen, setOverviewOpen] = useState(false);
    const timePerQuestionRef = useRef<Record<string, number>>({});
    const activeQuestionStartedAtRef = useRef<number | null>(null);

    const currentQuestion = useMemo(() => questions[questionIndex], [questions, questionIndex]);
    const remainingSeconds = useMemo(() => {
        if (!mock) {
            return 0;
        }

        return Math.max((mock.total_time * 60) - moduleElapsedSeconds, 0);
    }, [mock, moduleElapsedSeconds]);

    const showPassageToggle = currentQuestion?.category === "READING_WRITING";
    const sectionLabel = attempt && mock ? buildSectionLabel(mock, attempt) : "Exam Module";
    const directions = currentQuestion ? getDirections(currentQuestion.category) : "";
    const progressPercent = questions.length > 0 ? ((questionIndex + 1) / questions.length) * 100 : 0;

    const loadSession = useCallback(async () => {
        if (!examId) {
            setError("Mock exam id is missing.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await startMock(examId) as StartResponse;
            setMock(response.mock);
            setAttempt(response.attempt);
            setQuestions(response.questions.map((question) => ({
                ...question,
                answer_mode: question.answer_mode ?? "multiple-choice",
            })));
            setQuestionIndex(0);
            setSelectedAnswers({});
            setFreeResponseAnswers({});
            setModuleElapsedSeconds(0);
            setBreakInfo(null);
            setPassageVisible(true);
            setMobileAnswerOpen(false);
            setOverviewOpen(false);
            timePerQuestionRef.current = {};
            activeQuestionStartedAtRef.current = Date.now();
        } catch (loadError) {
            setMock(null);
            setQuestions([]);
            setError(loadError instanceof Error ? loadError.message : "Could not load this mock exam.");
        } finally {
            setLoading(false);
        }
    }, [examId]);

    const handleSubmitModule = useCallback(async () => {
        if (!attempt || !examId || questions.length === 0 || submitting) {
            return;
        }

        if (currentQuestion && activeQuestionStartedAtRef.current) {
            const key = String(currentQuestion.id);
            const elapsed = Math.max(Math.floor((Date.now() - activeQuestionStartedAtRef.current) / 1000), 0);

            timePerQuestionRef.current[key] = (timePerQuestionRef.current[key] ?? 0) + elapsed;
            activeQuestionStartedAtRef.current = Date.now();
        }

        setSubmitting(true);
        setError("");

        try {
            const payload = {
                attempt_id: attempt.id,
                duration: moduleElapsedSeconds,
                answers: questions.map((question) => ({
                    question_id: question.id,
                    selected_option: selectedAnswers[String(question.id)] ?? null,
                    time_spent: timePerQuestionRef.current[String(question.id)] ?? 0,
                })),
            };

            const response = await submitMock(examId, payload) as SubmitResponse;

            if (response.is_finished) {
                router.replace(`/dashboard/mock-exams/${examId}/review/${response.attempt.id}`);
                return;
            }

            if (response.requires_break) {
                setBreakInfo({
                    nextSection: response.next_section,
                    nextModule: response.next_module,
                });
                return;
            }

            await loadSession();
        } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : "Could not submit this module.");
        } finally {
            setSubmitting(false);
        }
    }, [attempt, currentQuestion, examId, loadSession, moduleElapsedSeconds, questions, router, selectedAnswers, submitting]);

    const requestFullscreen = useCallback(async () => {
        if (typeof document === "undefined") {
            return;
        }

        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
                return;
            }

            if (document.documentElement.requestFullscreen) {
                await document.documentElement.requestFullscreen();
            }
        } catch {
            setError("Fullscreen request was blocked by the browser. You can continue without it.");
        }
    }, []);

    useEffect(() => {
        void loadSession();
    }, [loadSession]);

    useEffect(() => {
        if (typeof document === "undefined") {
            return;
        }

        const handleFullscreenChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };

        setFullscreenSupported(Boolean(document.documentElement.requestFullscreen));
        handleFullscreenChange();
        document.addEventListener("fullscreenchange", handleFullscreenChange);

        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = "";
        };
    }, []);

    useEffect(() => {
        if (!currentQuestion || loading || breakInfo) {
            return;
        }

        activeQuestionStartedAtRef.current = Date.now();
    }, [breakInfo, currentQuestion, loading]);

    useEffect(() => {
        if (loading || submitting || breakInfo || questions.length === 0 || !currentQuestion || remainingSeconds <= 0) {
            return;
        }

        const interval = window.setInterval(() => {
            setModuleElapsedSeconds((prev) => prev + 1);
        }, 1000);

        return () => window.clearInterval(interval);
    }, [breakInfo, currentQuestion, loading, questions.length, remainingSeconds, submitting]);

    useEffect(() => {
        if (loading || submitting || breakInfo || questions.length === 0 || remainingSeconds > 0) {
            return;
        }

        void handleSubmitModule();
    }, [breakInfo, handleSubmitModule, loading, questions.length, remainingSeconds, submitting]);

    useEffect(() => {
        if (loading || breakInfo) {
            return;
        }

        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = "";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
        };
    }, [breakInfo, loading]);

    const handleSelectOption = (optionIndex: number) => {
        if (!currentQuestion) {
            return;
        }

        setSelectedAnswers((prev) => ({
            ...prev,
            [String(currentQuestion.id)]: optionIndex,
        }));
    };

    const handleGridInChange = (value: string) => {
        if (!currentQuestion) {
            return;
        }

        setFreeResponseAnswers((prev) => ({
            ...prev,
            [String(currentQuestion.id)]: value,
        }));
    };

    const toggleMarkedQuestion = (questionId: number) => {
        setMarkedQuestions((prev) => ({
            ...prev,
            [String(questionId)]: !prev[String(questionId)],
        }));
    };

    const moveToQuestion = (nextIndex: number) => {
        if (!currentQuestion || nextIndex === questionIndex) {
            setOverviewOpen(false);
            return;
        }

        if (activeQuestionStartedAtRef.current) {
            const key = String(currentQuestion.id);
            const elapsed = Math.max(Math.floor((Date.now() - activeQuestionStartedAtRef.current) / 1000), 0);
            timePerQuestionRef.current[key] = (timePerQuestionRef.current[key] ?? 0) + elapsed;
        }

        activeQuestionStartedAtRef.current = Date.now();
        setQuestionIndex(Math.max(0, Math.min(questions.length - 1, nextIndex)));
        setOverviewOpen(false);
    };

    if (loading) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center space-y-6 bg-[#F7F8FA] px-4">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#3366FF] border-t-transparent" />
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
                    Opening exam workspace...
                </p>
            </div>
        );
    }

    if (error || !mock || questions.length === 0 || !attempt || !currentQuestion) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-4 py-8">
                <Card className="mx-auto w-full max-w-3xl rounded-[10px] shadow-none">
                    <CardHeader>
                        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-red-700">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Session unavailable
                        </p>
                        <CardTitle className="mt-4 text-3xl">This practice set could not be opened</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <p className="text-sm leading-7 text-slate-600">
                            {error || "No questions are available for this practice set yet."}
                        </p>
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Button onClick={() => void loadSession()} className="rounded-[8px] bg-[#3366FF] hover:bg-[#2f5ae0]">
                                Retry
                            </Button>
                            <Link href="/dashboard/practice-tests">
                                <Button variant="outline" className="rounded-[8px]">
                                    Back to dashboard
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (breakInfo) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-4 py-8">
                <Card className="mx-auto w-full max-w-3xl overflow-hidden rounded-[10px] shadow-none">
                    <CardHeader className="border-b border-[#E3E4E7] bg-white">
                        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-700">
                            <PauseCircle className="h-3.5 w-3.5" />
                            Scheduled break
                        </p>
                        <CardTitle className="mt-4 text-3xl">Break time</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5 py-6">
                        <p className="text-sm leading-7 text-slate-600">
                            Section complete. Next up: <span className="font-semibold text-slate-900">{formatSection(breakInfo.nextSection)}</span> module{" "}
                            <span className="font-semibold text-slate-900">{formatModule(breakInfo.nextModule)}</span>.
                        </p>
                        <Button
                            onClick={() => {
                                setBreakInfo(null);
                                void loadSession();
                            }}
                            className="rounded-[8px] bg-[#3366FF] hover:bg-[#2f5ae0]"
                        >
                            Continue Test
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const answerPanel = (
        <ExamAnswerPanel
            question={currentQuestion}
            questionNumber={questionIndex + 1}
            totalQuestions={questions.length}
            marked={Boolean(markedQuestions[String(currentQuestion.id)])}
            onToggleMarked={() => toggleMarkedQuestion(currentQuestion.id)}
            selectedOption={selectedAnswers[String(currentQuestion.id)] ?? null}
            onSelectOption={handleSelectOption}
            gridInValue={freeResponseAnswers[String(currentQuestion.id)] ?? ""}
            onGridInChange={handleGridInChange}
        />
    );

    return (
        <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#1A1A1A]">
            <ExamHeader
                sectionLabel={sectionLabel}
                timerLabel={formatDuration(remainingSeconds)}
                progressPercent={progressPercent}
                directions={directions}
                directionsOpen={directionsOpen}
                onToggleDirections={() => setDirectionsOpen((prev) => !prev)}
                showPassageToggle={showPassageToggle}
                isPassageVisible={passageVisible}
                onTogglePassage={() => setPassageVisible((prev) => !prev)}
                fullscreenSupported={fullscreenSupported}
                isFullscreen={isFullscreen}
                onToggleFullscreen={() => void requestFullscreen()}
            />

            <main className="mx-auto flex w-full max-w-[1800px] flex-1 flex-col px-4 pb-28 pt-4 sm:px-6 lg:px-8">
                {error ? (
                    <div className="mb-4 rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                ) : null}

                {!isFullscreen && fullscreenSupported ? (
                    <div className="mb-4 rounded-[10px] border border-[#E3E4E7] bg-white px-4 py-4">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3366FF]">Recommended</p>
                                <p className="mt-1 text-sm text-slate-600">
                                    For the most realistic Bluebook-style practice, switch into full screen before you continue.
                                </p>
                            </div>
                            <Button onClick={() => void requestFullscreen()} className="rounded-[8px] bg-[#3366FF] hover:bg-[#2f5ae0]">
                                Enter Full Screen
                            </Button>
                        </div>
                    </div>
                ) : null}

                <div className="grid flex-1 gap-4 lg:grid-cols-[minmax(0,1.12fr)_minmax(360px,0.88fr)]">
                    <ExamContentPanel
                        question={currentQuestion}
                        questionNumber={questionIndex + 1}
                        totalQuestions={questions.length}
                        isPassageVisible={passageVisible}
                        showPassageToggle={showPassageToggle}
                    />

                    <div className="hidden lg:block">
                        {answerPanel}
                    </div>
                </div>

                {mobileAnswerOpen ? (
                    <div className="fixed inset-x-0 bottom-[72px] top-[88px] z-30 px-4 lg:hidden">
                        <div className="flex h-full flex-col rounded-[10px] border border-[#E3E4E7] bg-[#F7F8FA]/70 backdrop-blur-sm">
                            <div className="flex items-center justify-between border-b border-[#DADCE0] bg-white px-4 py-3">
                                <p className="text-sm font-semibold text-[#1A1A1A]">Answer Panel</p>
                                <button
                                    type="button"
                                    onClick={() => setMobileAnswerOpen(false)}
                                    className="rounded-md border border-[#E3E4E7] px-3 py-1.5 text-xs font-semibold text-slate-600"
                                >
                                    Close
                                </button>
                            </div>
                            <div className="min-h-0 flex-1 overflow-hidden p-3">
                                {answerPanel}
                            </div>
                        </div>
                    </div>
                ) : null}
            </main>

            <ExamFooter
                questionNumber={questionIndex + 1}
                totalQuestions={questions.length}
                onPrevious={() => moveToQuestion(questionIndex - 1)}
                onNext={() => moveToQuestion(questionIndex + 1)}
                onSubmit={() => setOverviewOpen(true)}
                onOpenOverview={() => setOverviewOpen(true)}
                previousDisabled={questionIndex === 0}
                submitting={submitting}
                submitLabel="Submit Module"
                isLastQuestion={questionIndex === questions.length - 1}
                mobileAction={{
                    label: mobileAnswerOpen ? "Hide Answers" : "Show Answers",
                    onClick: () => setMobileAnswerOpen((prev) => !prev),
                }}
            />

            <ExamQuestionOverview
                open={overviewOpen}
                questions={questions}
                currentQuestionIndex={questionIndex}
                selectedAnswers={selectedAnswers}
                freeResponseAnswers={freeResponseAnswers}
                markedQuestions={markedQuestions}
                onClose={() => setOverviewOpen(false)}
                onJumpToQuestion={moveToQuestion}
                onSubmit={() => {
                    setOverviewOpen(false);
                    void handleSubmitModule();
                }}
                submitting={submitting}
                showSubmit={questionIndex === questions.length - 1}
                submitLabel="Submit Module"
            />
        </div>
    );
}

function buildSectionLabel(mock: MockExam, attempt: Attempt) {
    const moduleLabel = formatModule(attempt.current_module);

    if (mock.is_full_mock) {
        const sectionNumber = attempt.current_section === "READING_WRITING" ? 1 : 2;
        const sectionTitle = attempt.current_section === "READING_WRITING" ? "Reading & Writing" : "Math";
        return `Section ${sectionNumber}, Module ${moduleLabel}: ${sectionTitle}`;
    }

    return `Section Practice, Module ${moduleLabel}: ${formatSection(attempt.current_section)}`;
}

function getDirections(section: Attempt["current_section"] | ExamQuestion["category"]) {
    if (section === "READING_WRITING") {
        return "Read each passage and question carefully, then choose the best answer. Use the controls to hide or show the passage as needed.";
    }

    return "Solve each problem carefully and choose the best answer. If the question includes a graph, formula, or diagram, use the left panel as your working reference.";
}

function formatSection(section: string) {
    return section === "READING_WRITING" ? "Reading & Writing" : "Math";
}

function formatModule(module: string) {
    if (module === "2_easy") return "2";
    if (module === "2_hard") return "2";
    return module;
}
