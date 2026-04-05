"use client";

import { useEffect, useState } from "react";
import { BookOpenCheck } from "lucide-react";
import { MockExamCard, type PracticeMockCardData } from "@/components/MockExamCard";
import { SubjectBanner } from "@/components/SubjectBanner";
import { getFullMocks } from "@/lib/api";

export default function PracticeTestsPage() {
    const [mocks, setMocks] = useState<PracticeMockCardData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadMocks = async () => {
            try {
                const response = await getFullMocks() as PracticeMockCardData[];
                setMocks(response);
            } catch (loadError) {
                setError(loadError instanceof Error ? loadError.message : "Could not load practice tests.");
            } finally {
                setLoading(false);
            }
        };

        void loadMocks();
    }, []);

    return (
        <div className="space-y-6">
            <SubjectBanner
                eyebrow="Full Practice Tests"
                title="Simulate the complete digital SAT"
                description="Take full-length mock exams, move through both sections, and review your combined score after each attempt."
                accent="amber"
                metrics={[
                    { label: "Available Mocks", value: String(mocks.length) },
                    { label: "Score Range", value: "1600" },
                ]}
            />

            {loading ? (
                <LoadingState label="Loading full practice tests..." />
            ) : error ? (
                <ErrorState message={error} />
            ) : mocks.length === 0 ? (
                <EmptyState />
            ) : (
                <section className="grid gap-4 xl:grid-cols-2">
                    {mocks.map((mock) => (
                        <MockExamCard
                            key={mock.id}
                            mock={mock}
                            badgeLabel="Full Mock"
                            badgeClassName="border border-amber-200 bg-amber-50 text-amber-700"
                            hoverClassName="hover:border-amber-200"
                            actionClassName="bg-amber-600 hover:bg-amber-700"
                            icon={BookOpenCheck}
                            defaultDescription="A full digital SAT simulation with Reading & Writing and Math modules."
                        />
                    ))}
                </section>
            )}
        </div>
    );
}

function LoadingState({ label }: { label: string }) {
    return (
        <div className="flex min-h-[260px] items-center justify-center rounded-[2rem] border border-slate-200 bg-white">
            <div className="space-y-4 text-center">
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-amber-600 border-t-transparent" />
                <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-700">{label}</p>
            </div>
        </div>
    );
}

function ErrorState({ message }: { message: string }) {
    return (
        <div className="rounded-[2rem] border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Could not load tests</p>
            <p className="mt-3 text-sm font-medium text-red-700">{message}</p>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="rounded-[2rem] border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">No full mocks yet</p>
            <p className="mt-3 text-sm font-medium text-slate-600">
                Full practice exams will appear here once they are published.
            </p>
        </div>
    );
}
