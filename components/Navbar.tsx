"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const publicLinks = [
    { href: "/#features", label: "Features" },
    { href: "/#how-it-works", label: "How It Works" },
    { href: "/#testimonials", label: "Testimonials" },
];

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const { user } = useAuth();

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-8">
                <Link href="/" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#003366] text-sm font-black tracking-widest text-white">
                        SG
                    </div>
                    <div>
                        <p className="text-base font-black uppercase tracking-[0.2em] text-slate-900">SATGO.UZ</p>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Digital SAT Platform</p>
                    </div>
                </Link>

                <nav className="hidden items-center gap-8 md:flex">
                    {publicLinks.map((link) => (
                        <Link key={link.href} href={link.href} className="text-sm font-bold text-slate-600 transition-colors hover:text-slate-900">
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-3 md:flex">
                    {user ? (
                        <Link href="/dashboard">
                            <Button className="rounded-full bg-[#003366] px-6 hover:bg-[#002244]">Open Dashboard</Button>
                        </Link>
                    ) : (
                        <>
                            <Link href="/auth/login">
                                <Button variant="ghost" className="rounded-full px-5 text-slate-600 hover:bg-slate-100">Log In</Button>
                            </Link>
                            <Link href="/auth/register">
                                <Button className="rounded-full bg-[#003366] px-6 hover:bg-[#002244]">Start Free</Button>
                            </Link>
                        </>
                    )}
                </div>

                <button
                    onClick={() => setIsOpen((prev) => !prev)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 md:hidden"
                    aria-label="Toggle navigation"
                >
                    {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            <div className={cn("border-t border-slate-200 bg-white px-4 py-4 md:hidden", isOpen ? "block" : "hidden")}>
                <div className="flex flex-col gap-3">
                    {publicLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="rounded-2xl px-3 py-3 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
                            onClick={() => setIsOpen(false)}
                        >
                            {link.label}
                        </Link>
                    ))}
                    <div className="mt-2 flex flex-col gap-3">
                        {user ? (
                            <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                                <Button className="w-full rounded-full bg-[#003366] hover:bg-[#002244]">Open Dashboard</Button>
                            </Link>
                        ) : (
                            <>
                                <Link href="/auth/login" onClick={() => setIsOpen(false)}>
                                    <Button variant="outline" className="w-full rounded-full">Log In</Button>
                                </Link>
                                <Link href="/auth/register" onClick={() => setIsOpen(false)}>
                                    <Button className="w-full rounded-full bg-[#003366] hover:bg-[#002244]">Start Free</Button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
