"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Activity, Info } from "lucide-react";
import { fetchWaveform, type WaveformDay } from "@/lib/api";
import { useAstra } from "@/lib/store";

/**
 * Sentiment Waveform — No competitor has this.
 * A full-width audio-waveform-style visualization showing sentiment oscillation
 * over 30 days. Color encodes sentiment. Click a spike to reveal details.
 */

function WaveformBar({
    day,
    maxHeight,
    isSelected,
    onClick,
}: {
    day: WaveformDay;
    maxHeight: number;
    isSelected: boolean;
    onClick: () => void;
}) {
    const barHeight = Math.max(8, Math.abs(day.avgSentiment) * maxHeight);
    const isPositive = day.avgSentiment >= 0;
    const volatilityOpacity = Math.min(1, day.volatility * 2);

    const emotionColors = {
        positive: { bar: "#10b981", glow: "rgba(16, 185, 129, 0.3)" },
        negative: { bar: "#ef4444", glow: "rgba(239, 68, 68, 0.3)" },
        neutral: { bar: "#f59e0b", glow: "rgba(245, 158, 11, 0.3)" },
    };

    const colors = emotionColors[day.dominantEmotion];

    return (
        <button
            onClick={onClick}
            className={`group relative flex flex-col items-center transition-all duration-300 ${isSelected ? "scale-110 z-10" : "hover:scale-105"
                }`}
            style={{ flex: 1, minWidth: 0 }}
        >
            {/* Upper bar (positive space) */}
            <div
                className="w-full rounded-t-sm transition-all duration-500"
                style={{
                    height: isPositive ? barHeight : 4,
                    background: isPositive
                        ? `linear-gradient(to top, ${colors.bar}88, ${colors.bar})`
                        : "rgba(255,255,255,0.05)",
                    boxShadow: isSelected && isPositive ? `0 0 12px ${colors.glow}` : "none",
                }}
            />

            {/* Center line */}
            <div
                className={`w-full h-[2px] transition-colors ${isSelected ? "bg-white/30" : "bg-white/10"
                    }`}
            />

            {/* Lower bar (negative space) */}
            <div
                className="w-full rounded-b-sm transition-all duration-500"
                style={{
                    height: !isPositive ? barHeight : 4,
                    background: !isPositive
                        ? `linear-gradient(to bottom, ${colors.bar}88, ${colors.bar})`
                        : "rgba(255,255,255,0.05)",
                    boxShadow: isSelected && !isPositive ? `0 0 12px ${colors.glow}` : "none",
                }}
            />

            {/* Volatility indicator */}
            {day.volatility > 0.5 && (
                <div
                    className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full animate-pulse"
                    style={{ background: colors.bar, opacity: volatilityOpacity }}
                />
            )}

            {/* Day label */}
            <span className={`text-[9px] mt-1 transition-colors ${isSelected ? "text-text-primary" : "text-text-dim"
                }`}>
                {day.day}
            </span>
        </button>
    );
}

function DayDetailPanel({ day }: { day: WaveformDay | null }) {
    if (!day) return null;

    const emotionIcons = {
        positive: "🟢",
        negative: "🔴",
        neutral: "🟡",
    };

    return (
        <div className="glass-card p-5 animate-scale-in">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">{emotionIcons[day.dominantEmotion]}</span>
                    <div>
                        <h3 className="font-semibold">Day {day.day}</h3>
                        <p className="text-xs text-text-muted">{day.date}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className={`text-2xl font-bold font-mono ${day.avgSentiment >= 0 ? "text-accent-emerald" : "text-accent-rose"
                        }`}>
                        {day.avgSentiment >= 0 ? "+" : ""}{day.avgSentiment.toFixed(3)}
                    </p>
                    <p className="text-xs text-text-muted">Avg Sentiment</p>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
                <div className="bg-bg-elevated rounded-xl p-3 text-center">
                    <p className="text-lg font-bold font-mono">{day.commentCount}</p>
                    <p className="text-[10px] text-text-dim uppercase">Comments</p>
                </div>
                <div className="bg-bg-elevated rounded-xl p-3 text-center">
                    <p className="text-lg font-bold font-mono">{day.volatility.toFixed(2)}</p>
                    <p className="text-[10px] text-text-dim uppercase">Volatility</p>
                </div>
                <div className="bg-bg-elevated rounded-xl p-3 text-center">
                    <p className="text-sm font-semibold truncate">{day.topTopic}</p>
                    <p className="text-[10px] text-text-dim uppercase">Top Topic</p>
                </div>
            </div>
        </div>
    );
}

export default function SentimentWaveform() {
    const { selectedMonth } = useAstra();
    const [selectedDay, setSelectedDay] = useState<WaveformDay | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ["waveform", selectedMonth],
        queryFn: () => fetchWaveform(selectedMonth),
    });

    const days = data?.days || [];

    // Stats
    const peakPositive = days.length > 0 ? days.reduce((a, b) => a.avgSentiment > b.avgSentiment ? a : b) : null;
    const peakNegative = days.length > 0 ? days.reduce((a, b) => a.avgSentiment < b.avgSentiment ? a : b) : null;
    const avgVolatility = days.length > 0 ? days.reduce((a, b) => a + b.volatility, 0) / days.length : 0;

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-4xl font-bold tracking-tight">
                    Sentiment <span className="text-gradient">Waveform</span>
                </h1>
                <p className="text-text-muted mt-1">
                    30-day sentiment oscillation · {selectedMonth} · Click any bar for details
                </p>
            </header>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-accent-emerald/10 flex items-center justify-center">
                        <span className="text-lg">📈</span>
                    </div>
                    <div>
                        <p className="text-xs text-text-muted">Peak Positive</p>
                        <p className="text-lg font-bold font-mono text-accent-emerald">
                            {isLoading ? "..." : peakPositive ? `Day ${peakPositive.day} (+${peakPositive.avgSentiment.toFixed(2)})` : "N/A"}
                        </p>
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-accent-rose/10 flex items-center justify-center">
                        <span className="text-lg">📉</span>
                    </div>
                    <div>
                        <p className="text-xs text-text-muted">Peak Negative</p>
                        <p className="text-lg font-bold font-mono text-accent-rose">
                            {isLoading ? "..." : peakNegative ? `Day ${peakNegative.day} (${peakNegative.avgSentiment.toFixed(2)})` : "N/A"}
                        </p>
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-accent-amber/10 flex items-center justify-center">
                        <Activity className="w-5 h-5 text-accent-amber" />
                    </div>
                    <div>
                        <p className="text-xs text-text-muted">Avg Volatility</p>
                        <p className="text-lg font-bold font-mono">
                            {isLoading ? "..." : avgVolatility.toFixed(3)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Waveform Visualization */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-accent-indigo" />
                        <h3 className="font-semibold">Sentiment Oscillation</h3>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-text-muted">
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-accent-emerald" /> Positive
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-accent-amber" /> Neutral
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-accent-rose" /> Negative
                        </span>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex items-center gap-1 h-48 animate-pulse">
                        {Array.from({ length: 30 }).map((_, i) => (
                            <div
                                key={i}
                                className="flex-1 bg-bg-elevated rounded"
                                style={{ height: `${20 + Math.random() * 60}%` }}
                            />
                        ))}
                    </div>
                ) : days.length === 0 ? (
                    <div className="h-48 flex items-center justify-center text-text-muted">
                        <Info className="w-5 h-5 mr-2" /> No waveform data available
                    </div>
                ) : (
                    <div className="flex items-center gap-[2px] px-2" style={{ height: 200 }}>
                        {days.map((day) => (
                            <WaveformBar
                                key={day.day}
                                day={day}
                                maxHeight={80}
                                isSelected={selectedDay?.day === day.day}
                                onClick={() => setSelectedDay(selectedDay?.day === day.day ? null : day)}
                            />
                        ))}
                    </div>
                )}

                {/* Axis labels */}
                <div className="flex justify-between mt-2 px-2 text-[10px] text-text-dim">
                    <span>Day 1</span>
                    <span>Day 15</span>
                    <span>Day 30</span>
                </div>
            </div>

            {/* Selected Day Detail */}
            {selectedDay && <DayDetailPanel day={selectedDay} />}
        </div>
    );
}
