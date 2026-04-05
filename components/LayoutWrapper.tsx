"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export function LayoutWrapper({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const hideChrome = pathname?.startsWith("/dashboard") || pathname?.startsWith("/auth");

    if (hideChrome) {
        return <>{children}</>;
    }

    return (
        <>
            <Navbar />
            <div className="min-h-[calc(100vh-4.5rem)]">{children}</div>
            <Footer />
        </>
    );
}
