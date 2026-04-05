import Link from "next/link";
import { ArrowLeft, Compass, Home } from "lucide-react";

export default function NotFound() {
    return (
        <main className="min-h-[calc(100vh-8rem)] bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.12),_transparent_35%),linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)]">
            <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-6 py-20 text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">
                    <Compass className="h-3.5 w-3.5" />
                    Page Not Found
                </div>

                <div className="mt-8 space-y-5">
                    <p className="text-7xl font-black tracking-tighter text-slate-900 md:text-8xl">404</p>
                    <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 md:text-5xl">
                        This Page Took A Wrong Turn
                    </h1>
                    <p className="mx-auto max-w-2xl text-base font-medium leading-7 text-slate-500 md:text-lg">
                        The page you&apos;re looking for does not exist, may have moved, or is no longer available on SATGO.UZ.
                    </p>
                </div>

                <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#003366] px-6 py-3 text-sm font-black uppercase tracking-widest text-white shadow-lg transition-all hover:bg-[#002244]"
                    >
                        <Home className="h-4 w-4" />
                        Go Home
                    </Link>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-black uppercase tracking-widest text-slate-700 transition-all hover:bg-slate-50"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Open Dashboard
                    </Link>
                </div>

                <div className="mt-14 grid w-full max-w-3xl grid-cols-1 gap-4 md:grid-cols-3">
                    {[
                        {
                            title: "Practice Tests",
                            text: "Jump back into full-length mock exams and timed practice.",
                            href: "/dashboard/practice-tests",
                        },
                        {
                            title: "Reading & Writing",
                            text: "Review targeted reading and writing practice sets.",
                            href: "/dashboard/reading-writing",
                        },
                        {
                            title: "Math",
                            text: "Continue with section drills and adaptive math modules.",
                            href: "/dashboard/math",
                        },
                    ].map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            className="rounded-[1.5rem] border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                        >
                            <p className="text-sm font-black uppercase tracking-widest text-slate-900">{item.title}</p>
                            <p className="mt-2 text-sm font-medium leading-6 text-slate-500">{item.text}</p>
                        </Link>
                    ))}
                </div>
            </div>
        </main>
    );
}
