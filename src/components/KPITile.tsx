"use client";
import { useEffect, useState } from "react";

interface KPITileProps {
    title: string;
    value: number;
    format: "number" | "percent" | "sentiment";
    delta?: number;
    icon: string;
    variant?: "default" | "danger";
}

export default function KPITile({ title, value, format, delta, icon, variant = "default" }: KPITileProps) {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        const duration = 1000;
        const steps = 30;
        const increment = value / steps;
        let current = 0;
        const timer = setInterval(() => {
            current += increment;
            if (current >= value) {
                setDisplayValue(value);
                clearInterval(timer);
            } else {
                setDisplayValue(current);
            }
        }, duration / steps);
        return () => clearInterval(timer);
    }, [value]);

    const formatValue = (v: number) => {
        if (format === "percent") return `${(v * 100).toFixed(1)}%`;
        if (format === "sentiment") return v >= 0 ? `+${v.toFixed(2)}` : v.toFixed(2);
        return Math.round(v).toLocaleString();
    };

    const getSentimentColor = () => {
        if (format === "sentiment") {
            if (displayValue > 0.3) return "text-sentiment-positive";
            if (displayValue < -0.3) return "text-sentiment-negative";
            return "text-sentiment-neutral";
        }
        return variant === "danger" ? "text-sentiment-negative" : "text-white";
    };

    return (
        <div className={`glass-card p-6 hover:scale-[1.02] transition-transform duration-300 ${variant === "danger" ? "border-sentiment-negative/30" : ""}`}>
            <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{icon}</span>
                {delta !== undefined && (
                    <span className={`text-sm font-medium ${delta >= 0 ? "text-sentiment-positive" : "text-sentiment-negative"}`}>
                        {delta >= 0 ? "↑" : "↓"} {Math.abs(delta * 100).toFixed(1)}%
                    </span>
                )}
            </div>
            <p className="text-slate-400 text-sm mb-1">{title}</p>
            <p className={`text-3xl font-outfit font-bold ${getSentimentColor()}`}>
                {formatValue(displayValue)}
            </p>
        </div>
    );
}
