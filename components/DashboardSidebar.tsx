"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpenCheck, Home, LogOut, MessageSquareText, PenSquare, Sigma, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const navItems = [
    { href: "/dashboard", label: "Overview", icon: Home },
    { href: "/dashboard/reading-writing", label: "Reading & Writing", icon: PenSquare },
    { href: "/dashboard/math", label: "Math", icon: Sigma },
    { href: "/dashboard/practice-tests", label: "Practice Tests", icon: BookOpenCheck },
    { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/dashboard/feedback", label: "Feedback", icon: MessageSquareText },
];

export function DashboardSidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    return (
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-slate-200 bg-white/95 px-5 py-6 backdrop-blur md:flex md:flex-col">
            <Link href="/" className="flex items-center gap-3 px-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#003366] text-sm font-black tracking-widest text-white">
                    SG
                </div>
                <div>
                    <p className="text-lg font-black uppercase tracking-[0.18em] text-slate-900">SATGO.UZ</p>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Student Dashboard</p>
                </div>
            </Link>

            <div className="mt-8 rounded-[1.75rem] border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-2xl bg-white p-2 text-blue-600 shadow-sm">
                        <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                        <p className="text-sm font-black uppercase tracking-widest text-slate-900">{user?.name || "Student"}</p>
                        <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">{user?.status || "basic"} plan</p>
                        <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
                            Focus on your next module and keep your momentum strong.
                        </p>
                    </div>
                </div>
            </div>

            <nav className="mt-8 flex flex-1 flex-col gap-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-all",
                                isActive
                                    ? "bg-[#003366] text-white shadow-lg shadow-blue-900/15"
                                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <button
                onClick={() => void logout()}
                className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
                <LogOut className="h-4 w-4" />
                Log Out
            </button>
        </aside>
    );
}
