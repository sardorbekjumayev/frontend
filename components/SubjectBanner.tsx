import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SubjectBannerProps {
    eyebrow: string;
    title: string;
    description: string;
    accent?: "blue" | "emerald" | "amber";
    metrics?: Array<{
        label: string;
        value: string;
    }>;
    action?: ReactNode;
}

const accentStyles = {
    blue: {
        shell: "border-blue-100 bg-[linear-gradient(135deg,rgba(219,234,254,0.9),rgba(255,255,255,1))]",
        eyebrow: "bg-blue-50 text-blue-700 border-blue-200",
        metric: "bg-white/85 border-blue-100",
    },
    emerald: {
        shell: "border-emerald-100 bg-[linear-gradient(135deg,rgba(209,250,229,0.9),rgba(255,255,255,1))]",
        eyebrow: "bg-emerald-50 text-emerald-700 border-emerald-200",
        metric: "bg-white/85 border-emerald-100",
    },
    amber: {
        shell: "border-amber-100 bg-[linear-gradient(135deg,rgba(254,243,199,0.9),rgba(255,255,255,1))]",
        eyebrow: "bg-amber-50 text-amber-700 border-amber-200",
        metric: "bg-white/85 border-amber-100",
    },
};

export function SubjectBanner({
    eyebrow,
    title,
    description,
    accent = "blue",
    metrics = [],
    action,
}: SubjectBannerProps) {
    const styles = accentStyles[accent];

    return (
        <section className={cn("overflow-hidden rounded-[2rem] border p-6 shadow-sm md:p-8", styles.shell)}>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                    <span className={cn("inline-flex rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em]", styles.eyebrow)}>
                        {eyebrow}
                    </span>
                    <h1 className="mt-4 text-3xl font-black uppercase tracking-tight text-slate-900 md:text-4xl">
                        {title}
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm font-medium leading-7 text-slate-600 md:text-base">
                        {description}
                    </p>
                </div>

                {action ? <div className="shrink-0">{action}</div> : null}
            </div>

            {metrics.length > 0 ? (
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {metrics.map((metric) => (
                        <div key={metric.label} className={cn("rounded-2xl border px-4 py-4", styles.metric)}>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{metric.label}</p>
                            <p className="mt-2 text-2xl font-black tracking-tight text-slate-900">{metric.value}</p>
                        </div>
                    ))}
                </div>
            ) : null}
        </section>
    );
}
