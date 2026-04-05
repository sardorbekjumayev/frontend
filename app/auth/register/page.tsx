"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, LockKeyhole, Mail, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
    const router = useRouter();
    const { user, loading, register } = useAuth();
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!loading && user) {
            router.replace("/dashboard");
        }
    }, [loading, user, router]);

    const handleChange = (field: keyof typeof form, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");

        if (form.password !== form.password_confirmation) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            await register(form);
            router.replace("/dashboard");
        } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : "Registration failed.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.10),_transparent_35%),linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] px-4 py-10">
            <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <section className="rounded-[2rem] border border-slate-200 bg-white/80 p-8 shadow-sm backdrop-blur md:p-10">
                    <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-slate-900">
                        <ArrowLeft className="h-4 w-4" />
                        Back to home
                    </Link>

                    <div className="mt-12 max-w-xl">
                        <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700">
                            New Account
                        </span>
                        <h1 className="mt-5 text-4xl font-black uppercase tracking-tight text-slate-900 md:text-5xl">
                            Build your SAT prep system in minutes
                        </h1>
                        <p className="mt-4 text-base font-medium leading-7 text-slate-600">
                            Create your account to access adaptive section drills, full mock tests, analytics, and review.
                        </p>
                    </div>
                </section>

                <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60 md:p-10">
                    <div>
                        <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">Start Free</p>
                        <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Create Account</h2>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <div className="relative">
                                <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    id="name"
                                    value={form.name}
                                    onChange={(event) => handleChange("name", event.target.value)}
                                    placeholder="John Doe"
                                    className="pl-11"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    id="email"
                                    type="email"
                                    value={form.email}
                                    onChange={(event) => handleChange("email", event.target.value)}
                                    placeholder="you@example.com"
                                    className="pl-11"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    id="password"
                                    type="password"
                                    value={form.password}
                                    onChange={(event) => handleChange("password", event.target.value)}
                                    placeholder="At least 8 characters"
                                    className="pl-11"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password_confirmation">Confirm Password</Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                value={form.password_confirmation}
                                onChange={(event) => handleChange("password_confirmation", event.target.value)}
                                placeholder="Repeat your password"
                                required
                            />
                        </div>

                        {error ? (
                            <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600">
                                {error}
                            </p>
                        ) : null}

                        <Button
                            type="submit"
                            disabled={submitting}
                            className="h-12 w-full rounded-2xl bg-[#003366] text-sm font-black uppercase tracking-[0.18em] hover:bg-[#002244]"
                        >
                            {submitting ? "Creating..." : "Create Account"}
                        </Button>
                    </form>

                    <p className="mt-6 text-sm font-medium text-slate-500">
                        Already registered?{" "}
                        <Link href="/auth/login" className="font-black text-blue-700 hover:text-blue-800">
                            Log in
                        </Link>
                    </p>
                </section>
            </div>
        </main>
    );
}
