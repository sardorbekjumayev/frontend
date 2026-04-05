"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { MockExamCard, type PracticeMockCardData } from "@/components/MockExamCard";
import { SubjectBanner } from "@/components/SubjectBanner";
import { getSectionMocks } from "@/lib/api";

export default function ReadingWritingPage() {
    const [mocks, setMocks] = useState<PracticeMockCardData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadMocks = async () => {
            try {
                const response = await getSectionMocks("READING_WRITING") as PracticeMockCardData[];
                setMocks(response);
            } catch (loadError) {
                setError(loadError instanceof Error ? loadError.message : "Could not load Reading & Writing mocks.");
            } finally {
                setLoading(false);
            }
        };

        void loadMocks();
    }, []);

    return (
        <div className="space-y-6">
            <SubjectBanner
                eyebrow="Reading & Writing"
                title="Refine your reading and writing instincts"
                description="Practice section-based mocks built around the digital SAT Reading & Writing format."
                accent="blue"
                metrics={[
                    { label: "Available Sets", value: String(mocks.length) },
                    { label: "Focus", value: "R&W" },
                ]}
            />

            {loading ? (
                <LoadingState label="Loading Reading & Writing sets..." />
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
                            badgeLabel="Reading & Writing"
                            badgeClassName="border border-blue-200 bg-blue-50 text-blue-700"
                            hoverClassName="hover:border-blue-200"
                            actionClassName="bg-[#003366] hover:bg-[#002244]"
                            icon={FileText}
                            defaultDescription="Targeted section practice for the digital SAT Reading & Writing modules."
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
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-700">{label}</p>
            </div>
        </div>
    );
}

function ErrorState({ message }: { message: string }) {
    return (
        <div className="rounded-[2rem] border border-red-200 bg-red-50 px-6 py-10 text-center">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Could not load section</p>
            <p className="mt-3 text-sm font-medium text-red-700">{message}</p>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="rounded-[2rem] border border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">No sets yet</p>
            <p className="mt-3 text-sm font-medium text-slate-600">
                Reading & Writing practice mocks will appear here once they are published.
            </p>
        </div>
    );
}
