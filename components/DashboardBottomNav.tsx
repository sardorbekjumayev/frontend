"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpenCheck, Home, MessageSquareText, Sigma } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/dashboard/reading-writing", label: "R&W", icon: BookOpenCheck },
    { href: "/dashboard/math", label: "Math", icon: Sigma },
    { href: "/dashboard/analytics", label: "Stats", icon: BarChart3 },
    { href: "/dashboard/feedback", label: "Feedback", icon: MessageSquareText },
];

export function DashboardBottomNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur md:hidden">
            <div className="grid grid-cols-5 gap-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-black uppercase tracking-wider transition-all",
                                isActive ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-100"
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
