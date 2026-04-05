"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardBottomNav } from "@/components/DashboardBottomNav";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({
    children,
}: Readonly<{
    children: ReactNode;
}>) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, loading } = useAuth();
    const isExamMode = pathname?.startsWith("/dashboard/mock-exams/") && pathname?.endsWith("/start");

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/auth/login");
        }
    }, [loading, user, router]);

    if (loading || !user) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="space-y-4 text-center">
                    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                    <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-700">
                        Loading your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (isExamMode) {
        return <div className="min-h-screen bg-[#edf3fb]">{children}</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <DashboardSidebar />
            <div className="md:pl-72">
                <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 md:px-8 md:pb-10 md:pt-8">
                    {children}
                </main>
                <DashboardBottomNav />
            </div>
        </div>
    );
}
