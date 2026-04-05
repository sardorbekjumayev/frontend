import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LayoutWrapper } from "@/components/LayoutWrapper";

export const metadata: Metadata = {
    title: "SATGO.UZ",
    description: "Digital SAT practice platform with adaptive section drills, full mock exams, analytics, and review.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: ReactNode;
}>) {
    return (
        <html lang="en">
            <body>
                <AuthProvider>
                    <LayoutWrapper>{children}</LayoutWrapper>
                </AuthProvider>
            </body>
        </html>
    );
}
