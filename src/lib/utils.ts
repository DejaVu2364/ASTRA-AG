import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatSentiment(value: number): string {
    return value >= 0 ? `+${value.toFixed(2)}` : value.toFixed(2);
}

export function formatPercent(value: number): string {
    return `${(value * 100).toFixed(1)}%`;
}

export function formatNumber(value: number): string {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toLocaleString();
}

export function getSentimentColor(value: number): string {
    if (value > 0.3) return "#10b981";
    if (value < -0.3) return "#ef4444";
    return "#f59e0b";
}

export function getSentimentLabel(value: number): string {
    if (value > 0.5) return "Very Positive";
    if (value > 0.2) return "Positive";
    if (value > -0.2) return "Neutral";
    if (value > -0.5) return "Negative";
    return "Very Negative";
}

export function getSeverityColor(severity: string): string {
    switch (severity) {
        case "high": return "#ef4444";
        case "medium": return "#f59e0b";
        case "low": return "#10b981";
        default: return "#64748b";
    }
}

export function timeAgo(date: string | Date): string {
    const now = new Date();
    const then = new Date(date);
    const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return then.toLocaleDateString();
}
