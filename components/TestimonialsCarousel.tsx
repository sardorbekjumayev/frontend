"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { getLatestFeedbacks } from "@/lib/api";

interface FeedbackItem {
    id: number;
    content: string;
    created_at: string;
    user?: {
        name?: string;
    };
}

const fallbackTestimonials: FeedbackItem[] = [
    {
        id: 1,
        content: "The mock tests felt very close to the real digital SAT, and the platform made practice much more organized for me.",
        created_at: new Date().toISOString(),
        user: { name: "Alisher Navoiy" },
    },
    {
        id: 2,
        content: "I liked how simple everything felt. I could focus on solving instead of wasting time navigating the site.",
        created_at: new Date().toISOString(),
        user: { name: "Sardorbek" },
    },
    {
        id: 3,
        content: "The analytics and review flow helped me understand exactly where I was making mistakes.",
        created_at: new Date().toISOString(),
        user: { name: "Leyla Sultanova" },
    },
];

export function TestimonialsCarousel() {
    const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>(fallbackTestimonials);
    const [activeIndex, setActiveIndex] = useState(0);
    const [visibleCount, setVisibleCount] = useState(4);
    const [isAnimating, setIsAnimating] = useState(true);

    const resetSlider = () => {
        setActiveIndex(0);
        setIsAnimating(true);
    };

    useEffect(() => {
        const updateVisibleCount = () => {
            if (window.innerWidth < 768) {
                setVisibleCount(1);
                resetSlider();
                return;
            }

            if (window.innerWidth < 1024) {
                setVisibleCount(2);
                resetSlider();
                return;
            }

            if (window.innerWidth < 1280) {
                setVisibleCount(3);
                resetSlider();
                return;
            }

            setVisibleCount(4);
            resetSlider();
        };

        updateVisibleCount();
        window.addEventListener("resize", updateVisibleCount);

        return () => window.removeEventListener("resize", updateVisibleCount);
    }, []);

    useEffect(() => {
        const loadFeedbacks = async () => {
            try {
                const res = await getLatestFeedbacks();

                if (Array.isArray(res) && res.length > 0) {
                    setFeedbacks(res);
                    resetSlider();
                }
            } catch (error) {
                console.error("Failed to load latest feedbacks", error);
            }
        };

        loadFeedbacks();
    }, []);

    const extendedFeedbacks = useMemo(() => {
        if (feedbacks.length <= visibleCount) {
            return feedbacks;
        }

        return [...feedbacks, ...feedbacks.slice(0, visibleCount)];
    }, [feedbacks, visibleCount]);

    useEffect(() => {
        if (feedbacks.length <= visibleCount) {
            return;
        }

        const interval = window.setInterval(() => {
            setActiveIndex((prev) => prev + 1);
            setIsAnimating(true);
        }, 4000);

        return () => window.clearInterval(interval);
    }, [feedbacks.length, visibleCount]);

    const handleTransitionEnd = () => {
        if (feedbacks.length <= visibleCount) {
            return;
        }

        if (activeIndex < feedbacks.length) {
            return;
        }

        setIsAnimating(false);
        setActiveIndex(0);

        window.setTimeout(() => {
            setIsAnimating(true);
        }, 50);
    };

    const movePrev = () => {
        if (feedbacks.length <= visibleCount) {
            return;
        }

        setIsAnimating(true);
        setActiveIndex((prev) => (prev === 0 ? feedbacks.length - 1 : prev - 1));
    };

    const moveNext = () => {
        if (feedbacks.length <= visibleCount) {
            return;
        }

        setIsAnimating(true);
        setActiveIndex((prev) => prev + 1);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
                <div className="space-y-2">
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Latest Feedback</p>
                    <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 uppercase tracking-tight">Loved by students</h2>
                </div>

                <div className="hidden md:flex items-center gap-2">
                    <button
                        onClick={movePrev}
                        className="h-11 w-11 rounded-full border border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:text-blue-600 transition-all"
                        aria-label="Previous testimonials"
                    >
                        <ChevronLeft className="h-5 w-5 mx-auto" />
                    </button>
                    <button
                        onClick={moveNext}
                        className="h-11 w-11 rounded-full border border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:text-blue-600 transition-all"
                        aria-label="Next testimonials"
                    >
                        <ChevronRight className="h-5 w-5 mx-auto" />
                    </button>
                </div>
            </div>

            <div className="overflow-hidden">
                <div
                    className={`flex ${isAnimating ? "transition-transform duration-700 ease-out" : ""}`}
                    style={{
                        transform: `translateX(-${(activeIndex * 100) / extendedFeedbacks.length}%)`,
                    }}
                    onTransitionEnd={handleTransitionEnd}
                >
                    {extendedFeedbacks.map((feedback, index) => (
                        <div
                            key={`${feedback.id}-${index}`}
                            className="px-2"
                            style={{ flex: `0 0 ${100 / visibleCount}%` }}
                        >
                            <Card className="h-full border border-slate-100 bg-slate-50/40 rounded-[1.5rem] shadow-sm">
                                <CardHeader className="h-full p-5 flex flex-col justify-between">
                                    <div className="space-y-3">
                                        <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                                            <Quote className="h-4 w-4" />
                                        </div>
                                        <p className="text-sm text-slate-600 font-medium leading-6 min-h-[84px]">
                                            &ldquo;{feedback.content}&rdquo;
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3 pt-4">
                                        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-sm font-bold">
                                            {getInitial(feedback.user?.name)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-slate-900">{feedback.user?.name || "SATGO.UZ Student"}</p>
                                            <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest">
                                                {formatRelativeTime(feedback.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                </CardHeader>
                            </Card>
                        </div>
                    ))}
                </div>
            </div>

            {feedbacks.length > visibleCount && (
                <div className="flex items-center justify-center gap-2">
                    {feedbacks.map((feedback, index) => (
                        <button
                            key={feedback.id}
                            onClick={() => {
                                setIsAnimating(true);
                                setActiveIndex(index);
                            }}
                            className={`h-2.5 rounded-full transition-all ${index === (activeIndex % feedbacks.length) ? "w-8 bg-blue-600" : "w-2.5 bg-slate-300 hover:bg-slate-400"}`}
                            aria-label={`Go to testimonial ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

function getInitial(name?: string) {
    return (name?.trim()?.charAt(0) || "S").toUpperCase();
}

function formatRelativeTime(dateString: string) {
    const diffMs = new Date(dateString).getTime() - Date.now();
    const minutes = Math.round(diffMs / (1000 * 60));
    const hours = Math.round(diffMs / (1000 * 60 * 60));
    const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
    const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

    if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute");
    if (Math.abs(hours) < 24) return formatter.format(hours, "hour");
    return formatter.format(days, "day");
}
