import Link from "next/link";

const footerLinks = [
    { href: "/#features", label: "Features" },
    { href: "/#how-it-works", label: "How It Works" },
    { href: "/#testimonials", label: "Testimonials" },
    { href: "/dashboard", label: "Dashboard" },
];

export function Footer() {
    return (
        <footer className="border-t border-slate-200 bg-slate-50">
            <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-12 lg:flex-row lg:items-start lg:justify-between lg:px-8">
                <div className="max-w-md space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#003366] text-sm font-black tracking-widest text-white">
                            SG
                        </div>
                        <div>
                            <p className="text-base font-black uppercase tracking-[0.2em] text-slate-900">SATGO.UZ</p>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Practice smarter. Score higher.</p>
                        </div>
                    </div>
                    <p className="text-sm font-medium leading-7 text-slate-500">
                        SATGO.UZ helps students prepare for the digital SAT with adaptive section practice, full mock exams, analytics, and detailed review.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {footerLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-700"
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            </div>
            <div className="border-t border-slate-200 px-4 py-4 text-center text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                © 2026 SATGO.UZ. All rights reserved.
            </div>
        </footer>
    );
}
