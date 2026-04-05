"use client";

import { FormEvent, useEffect, useState } from "react";
import { MessageSquareText, Send } from "lucide-react";
import { SubjectBanner } from "@/components/SubjectBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLatestFeedbacks, submitFeedback } from "@/lib/api";
import { formatRelativeTime, getInitials } from "@/lib/utils";

interface FeedbackItem {
    id: number;
    content: string;
    created_at: string;
    user?: {
        name?: string;
    };
}

export default function FeedbackPage() {
    const [content, setContent] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);

    const loadFeedbacks = async () => {
        try {
            const response = await getLatestFeedbacks() as FeedbackItem[];
            setFeedbacks(response);
        } catch {
            setFeedbacks([]);
        }
    };

    useEffect(() => {
        void loadFeedbacks();
    }, []);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setMessage("");
        setSubmitting(true);

        try {
            await submitFeedback(content);
            setContent("");
            setMessage("Thanks! Your feedback has been submitted.");
            await loadFeedbacks();
        } catch (submitError) {
            setMessage(submitError instanceof Error ? submitError.message : "Could not submit feedback.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <SubjectBanner
                eyebrow="Feedback"
                title="Tell us what would make SATGO.UZ better"
                description="Share bugs, feature requests, or anything that would improve your practice flow."
                metrics={[
                    { label: "Latest Notes", value: String(feedbacks.length) },
                    { label: "Status", value: "Open" },
                ]}
            />

            <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
                <Card>
                    <CardHeader>
                        <CardTitle>Send Feedback</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <textarea
                                value={content}
                                onChange={(event) => setContent(event.target.value)}
                                placeholder="Write your feedback here..."
                                className="min-h-40 w-full rounded-[1.5rem] border border-slate-200 bg-white px-4 py-4 text-sm font-medium text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                                required
                            />

                            {message ? (
                                <p className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700">
                                    {message}
                                </p>
                            ) : null}

                            <Button
                                type="submit"
                                disabled={submitting}
                                className="h-12 rounded-2xl bg-[#003366] px-6 font-black uppercase tracking-[0.18em] hover:bg-[#002244]"
                            >
                                <Send className="mr-2 h-4 w-4" />
                                {submitting ? "Sending..." : "Submit Feedback"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Latest Community Feedback</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {feedbacks.length === 0 ? (
                            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-6 text-center">
                                <p className="text-sm font-bold text-slate-500">No feedback yet.</p>
                            </div>
                        ) : (
                            feedbacks.map((feedback) => (
                                <div key={feedback.id} className="rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-black text-blue-700">
                                            {getInitials(feedback.user?.name)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900">{feedback.user?.name || "SATGO.UZ Student"}</p>
                                            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
                                                {formatRelativeTime(feedback.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex gap-3">
                                        <MessageSquareText className="mt-1 h-4 w-4 shrink-0 text-blue-700" />
                                        <p className="text-sm font-medium leading-6 text-slate-600">{feedback.content}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </section>
        </div>
    );
}
