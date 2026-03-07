"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Filter, Search, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import NarrativeCard from "@/components/NarrativeCard";
import { fetchComments, fetchSummary } from "@/lib/api";
import { useAstra } from "@/lib/store";

const SENTIMENTS = ["All", "positive", "neutral", "negative"];

export default function NarrativeStream() {
    const { selectedMonth } = useAstra();
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedTopic, setSelectedTopic] = useState("All");
    const [selectedSentiment, setSelectedSentiment] = useState("All");

    // Dynamic topics from summary API
    const { data: summaryData } = useQuery({
        queryKey: ["summary-topics", selectedMonth],
        queryFn: () => fetchSummary(selectedMonth),
    });
    const TOPICS = ["All", ...(summaryData?.topTopics?.map(t => t.topic) || [])];

    const { data, isLoading } = useQuery({
        queryKey: ["comments", selectedMonth, page, selectedTopic, selectedSentiment],
        queryFn: () =>
            fetchComments({
                month: selectedMonth,
                page,
                limit: 12,
                sentiment: selectedSentiment === "All" ? undefined : selectedSentiment,
                topic: selectedTopic === "All" ? undefined : selectedTopic,
            }),
    });

    const comments = data?.comments || [];
    const totalPages = data?.totalPages || 1;
    const total = data?.total || 0;

    // Client-side search filter
    const filtered = searchTerm
        ? comments.filter((c) => c.text.toLowerCase().includes(searchTerm.toLowerCase()))
        : comments;

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-4xl font-bold tracking-tight">
                    Narrative <span className="text-gradient">Stream</span>
                </h1>
                <p className="text-text-muted mt-1">
                    {isLoading ? "Loading..." : `${total.toLocaleString()} posts analyzed`} · {selectedMonth}
                </p>
            </header>

            {/* Filters */}
            <div className="glass-card p-4 flex flex-wrap gap-3 items-center">
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 text-text-muted" />
                    <input
                        type="text"
                        placeholder="Search narratives..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent text-sm w-full outline-none placeholder:text-text-dim"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-text-muted" />
                    <select
                        value={selectedTopic}
                        onChange={(e) => { setSelectedTopic(e.target.value); setPage(1); }}
                        className="bg-bg-elevated text-sm rounded-lg px-3 py-1.5 border border-border-subtle outline-none"
                    >
                        {TOPICS.map((t) => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-2">
                    <ArrowUpDown className="w-4 h-4 text-text-muted" />
                    <select
                        value={selectedSentiment}
                        onChange={(e) => { setSelectedSentiment(e.target.value); setPage(1); }}
                        className="bg-bg-elevated text-sm rounded-lg px-3 py-1.5 border border-border-subtle outline-none"
                    >
                        {SENTIMENTS.map((s) => (
                            <option key={s} value={s}>{s === "All" ? "All Sentiment" : s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Cards Grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="glass-card p-5 h-48 animate-pulse">
                            <div className="h-3 w-20 bg-bg-elevated rounded mb-3" />
                            <div className="h-4 w-full bg-bg-elevated rounded mb-2" />
                            <div className="h-4 w-3/4 bg-bg-elevated rounded" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((comment) => (
                        <NarrativeCard
                            key={comment.id}
                            id={comment.id}
                            text={comment.text}
                            author={comment.author || comment.entities?.people?.[0] || "Anonymous"}
                            platform={comment.source === "facebook" ? "Facebook" : comment.source || "Facebook"}
                            sentiment={comment.sentiment}
                            topic={comment.topic}
                            likes={comment.likes || 0}
                            shares={comment.shares || 0}
                            timestamp={new Date().toISOString()}
                            viralityScore={0}
                            originalLanguage={comment.original_language}
                        />
                    ))}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 pt-4">
                    <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="flex items-center gap-1 px-4 py-2 rounded-lg bg-bg-elevated border border-border-subtle text-sm disabled:opacity-30 hover:bg-bg-hover transition-colors"
                    >
                        <ChevronLeft className="w-4 h-4" /> Previous
                    </button>
                    <span className="text-sm text-text-muted font-mono">
                        {page} / {totalPages}
                    </span>
                    <button
                        onClick={() => setPage(Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        className="flex items-center gap-1 px-4 py-2 rounded-lg bg-bg-elevated border border-border-subtle text-sm disabled:opacity-30 hover:bg-bg-hover transition-colors"
                    >
                        Next <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
