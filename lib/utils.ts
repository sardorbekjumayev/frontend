import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
    return clsx(inputs);
}

export function formatDuration(totalSeconds: number) {
    const safeSeconds = Math.max(0, totalSeconds);
    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);
    const seconds = safeSeconds % 60;

    if (hours > 0) {
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatRelativeTime(dateString: string) {
    const diffMs = new Date(dateString).getTime() - Date.now();
    const minutes = Math.round(diffMs / (1000 * 60));
    const hours = Math.round(diffMs / (1000 * 60 * 60));
    const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
    const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

    if (Math.abs(minutes) < 60) {
        return formatter.format(minutes, "minute");
    }

    if (Math.abs(hours) < 24) {
        return formatter.format(hours, "hour");
    }

    return formatter.format(days, "day");
}

export function formatScore(score: number, maxScore = 1600) {
    return `${score}/${maxScore}`;
}

export function getInitials(name?: string) {
    return (name?.trim()?.charAt(0) || "S").toUpperCase();
}
