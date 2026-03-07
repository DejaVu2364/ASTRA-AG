"use client";
import { formatSentiment, getSentimentColor, timeAgo, formatNumber } from "@/lib/utils";
import { MessageSquare, Heart, Share2, TrendingUp, Globe } from "lucide-react";

interface NarrativeCardProps {
    id: string;
    text: string;
    author: string;
    platform: string;
    sentiment: number;
    topic: string;
    likes: number;
    shares: number;
    timestamp: string;
    viralityScore: number;
    originalLanguage?: string;
}

const LANG_NAMES: Record<string, string> = { kn: "Kannada", hi: "Hindi", ta: "Tamil", te: "Telugu", mr: "Marathi", en: "English" };

export default function NarrativeCard({
    text,
    author,
    platform,
    sentiment,
    topic,
    likes,
    shares,
    timestamp,
    viralityScore,
    originalLanguage,
}: NarrativeCardProps) {
    const isTranslated = originalLanguage && originalLanguage !== "en";
    const sentimentColor = getSentimentColor(sentiment);

    return (
        <div className="glass-card p-5 hover:border-border-medium transition-all duration-300 group">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-indigo/20 to-accent-violet/10 flex items-center justify-center text-sm font-bold text-accent-indigo">
                        {author.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <p className="font-medium text-text-primary">{author}</p>
                        <p className="text-xs text-text-muted">{platform} · {timeAgo(timestamp)}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        className="px-2 py-1 rounded-full text-xs font-medium border"
                        style={{
                            color: sentimentColor,
                            borderColor: `${sentimentColor}33`,
                            backgroundColor: `${sentimentColor}15`,
                        }}
                    >
                        {formatSentiment(sentiment)}
                    </span>
                </div>
            </div>

            {/* Content */}
            <p className="text-text-secondary mb-4 leading-relaxed">{text}</p>

            {/* Tags */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-full text-xs bg-slate-elevated border border-border-subtle text-text-muted">
                    {topic}
                </span>
                {isTranslated && (
                    <span className="px-2.5 py-1 rounded-full text-xs bg-accent-indigo/10 border border-accent-indigo/20 text-accent-indigo flex items-center gap-1">
                        <Globe className="w-3 h-3" /> {LANG_NAMES[originalLanguage] || originalLanguage}
                    </span>
                )}
                {viralityScore > 50 && (
                    <span className="px-3 py-1 rounded-full text-xs bg-accent-rose/10 border border-accent-rose/20 text-accent-rose flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> Viral
                    </span>
                )}
            </div>

            {/* Footer */}
            <div className="flex items-center gap-6 text-text-muted text-sm">
                <span className="flex items-center gap-1.5 group-hover:text-accent-rose transition-colors">
                    <Heart className="w-4 h-4" /> {formatNumber(likes)}
                </span>
                <span className="flex items-center gap-1.5 group-hover:text-accent-cyan transition-colors">
                    <Share2 className="w-4 h-4" /> {formatNumber(shares)}
                </span>
                <span className="flex items-center gap-1.5 group-hover:text-accent-amber transition-colors">
                    <MessageSquare className="w-4 h-4" /> Reply
                </span>
            </div>

            {/* Sentiment bar */}
            <div className="mt-4 h-1 w-full bg-slate-elevated rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                        width: `${((sentiment + 1) / 2) * 100}%`,
                        background: `linear-gradient(90deg, #ef4444, #f59e0b, #10b981)`,
                    }}
                />
            </div>
        </div>
    );
}
