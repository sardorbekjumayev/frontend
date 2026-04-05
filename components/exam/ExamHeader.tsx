"use client";

import type { ReactNode } from "react";
import { ChevronDown, Clock3, Eye, EyeOff, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExamHeaderProps {
    sectionLabel: string;
    timerLabel: string;
    progressPercent: number;
    directions: string;
    directionsOpen: boolean;
    onToggleDirections: () => void;
    showPassageToggle: boolean;
    isPassageVisible: boolean;
    onTogglePassage: () => void;
    fullscreenSupported: boolean;
    isFullscreen: boolean;
    onToggleFullscreen: () => void;
}

export function ExamHeader({
    sectionLabel,
    timerLabel,
    progressPercent,
    directions,
    directionsOpen,
    onToggleDirections,
    showPassageToggle,
    isPassageVisible,
    onTogglePassage,
    fullscreenSupported,
    isFullscreen,
    onToggleFullscreen,
}: ExamHeaderProps) {
    return (
        <header className="sticky top-0 z-40 border-b border-[#DADCE0] bg-white/95 backdrop-blur">
            <div className="mx-auto max-w-[1800px] px-4 py-3 sm:px-6 lg:px-8">
                <div className="grid gap-3 xl:grid-cols-[1fr_auto_1fr] xl:items-center">
                    <div className="flex flex-wrap items-center gap-2 xl:justify-self-start">
                        <ToolbarButton onClick={onToggleDirections} active={directionsOpen}>
                            Directions
                            <ChevronDown className={cn("h-4 w-4 transition-transform", directionsOpen ? "rotate-180" : "")} />
                        </ToolbarButton>

                        {showPassageToggle ? (
                            <ToolbarButton onClick={onTogglePassage}>
                                {isPassageVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                {isPassageVisible ? "Hide Passage" : "Show Passage"}
                            </ToolbarButton>
                        ) : null}

                        {fullscreenSupported ? (
                            <ToolbarButton onClick={onToggleFullscreen} active={isFullscreen}>
                                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                                {isFullscreen ? "Exit Full Screen" : "Full Screen"}
                            </ToolbarButton>
                        ) : null}
                    </div>

                    <div className="flex justify-center xl:justify-self-center">
                        <div className="inline-flex min-w-[116px] items-center justify-center gap-2 rounded-lg border border-[#E3E4E7] bg-[#F7F8FA] px-4 py-2 text-sm font-semibold text-[#1A1A1A]">
                            <Clock3 className="h-4 w-4 text-[#3366FF]" />
                            {timerLabel}
                        </div>
                    </div>

                    <div className="min-w-0 xl:justify-self-end">
                        <p className="truncate text-sm font-semibold text-[#1A1A1A] sm:text-base xl:text-right">{sectionLabel}</p>
                    </div>
                </div>

                {directionsOpen ? (
                    <div className="mt-3 rounded-[10px] border border-[#E3E4E7] bg-[#F7F8FA] px-4 py-3 text-sm leading-6 text-slate-700">
                        {directions}
                    </div>
                ) : null}
            </div>

            <div className="h-1 bg-[#E3E4E7]">
                <div
                    className="h-full bg-[#3366FF] transition-all duration-300"
                    style={{ width: `${Math.max(0, Math.min(progressPercent, 100))}%` }}
                />
            </div>
        </header>
    );
}

function ToolbarButton({
    children,
    onClick,
    active = false,
}: {
    children: ReactNode;
    onClick?: () => void;
    active?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold text-[#1A1A1A] transition-colors",
                active
                    ? "border-[#AFC4FF] bg-[#EEF3FF]"
                    : "border-[#E3E4E7] bg-white hover:bg-[#F7F8FA]"
            )}
        >
            {children}
        </button>
    );
}
