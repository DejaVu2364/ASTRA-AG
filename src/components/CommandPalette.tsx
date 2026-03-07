"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Zap, BarChart3, Target, FileText, TrendingUp, Activity, Orbit, Network } from "lucide-react";

const commands = [
    { id: "cockpit", label: "Command Cockpit", href: "/", icon: Zap, group: "Dashboard" },
    { id: "narrative", label: "Narrative Stream", href: "/narrative", icon: BarChart3, group: "Dashboard" },
    { id: "threats", label: "Threat Theater", href: "/threats", icon: Target, group: "Dashboard" },
    { id: "briefing", label: "AI Briefing", href: "/briefing", icon: FileText, group: "Dashboard" },
    { id: "reach", label: "Reach Analyzer", href: "/reach", icon: TrendingUp, group: "Dashboard" },
    { id: "waveform", label: "Sentiment Waveform", href: "/waveform", icon: Activity, group: "Intelligence Lab" },
    { id: "galaxy", label: "Narrative Galaxy", href: "/galaxy", icon: Orbit, group: "Intelligence Lab" },
    { id: "network", label: "Influence Network", href: "/network", icon: Network, group: "Intelligence Lab" },
];

export function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    const filtered = query
        ? commands.filter((c) =>
            c.label.toLowerCase().includes(query.toLowerCase())
        )
        : commands;

    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            // Cmd+K / Ctrl+K to toggle
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                setOpen((prev) => {
                    if (!prev) {
                        setQuery("");
                        setSelectedIndex(0);
                    }
                    return !prev;
                });
            }
            if (e.key === "Escape") setOpen(false);
        },
        []
    );

    useEffect(() => {
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [handleKeyDown]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    const handleInputKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((i) => Math.max(i - 1, 0));
        } else if (e.key === "Enter" && filtered[selectedIndex]) {
            router.push(filtered[selectedIndex].href);
            setOpen(false);
        }
    };

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh]"
            onClick={() => setOpen(false)}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-bg-void/80 backdrop-blur-sm" />

            {/* Palette */}
            <div
                className="relative w-full max-w-lg bg-bg-obsidian border border-border-subtle rounded-2xl shadow-2xl animate-scale-in overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Search Input */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-border-subtle">
                    <Search className="w-5 h-5 text-text-dim shrink-0" />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                        onKeyDown={handleInputKeyDown}
                        placeholder="Search views..."
                        className="flex-1 bg-transparent text-text-primary placeholder:text-text-dim outline-none text-sm"
                    />
                    <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 bg-bg-elevated rounded text-[10px] text-text-dim font-mono border border-border-subtle">
                        ESC
                    </kbd>
                </div>

                {/* Results */}
                <div className="max-h-72 overflow-y-auto py-2">
                    {filtered.length === 0 ? (
                        <p className="px-5 py-4 text-center text-sm text-text-dim">No results</p>
                    ) : (
                        <>
                            {["Dashboard", "Intelligence Lab"].map((group) => {
                                const items = filtered.filter((c) => c.group === group);
                                if (items.length === 0) return null;
                                return (
                                    <div key={group}>
                                        <p className="text-[10px] uppercase tracking-wider text-text-dim px-5 py-2">{group}</p>
                                        {items.map((cmd) => {
                                            const globalIndex = filtered.indexOf(cmd);
                                            const Icon = cmd.icon;
                                            return (
                                                <button
                                                    key={cmd.id}
                                                    onClick={() => { router.push(cmd.href); setOpen(false); }}
                                                    onMouseEnter={() => setSelectedIndex(globalIndex)}
                                                    className={`w-full flex items-center gap-3 px-5 py-2.5 text-left text-sm transition-colors ${globalIndex === selectedIndex
                                                            ? "bg-accent-indigo/10 text-accent-indigo"
                                                            : "text-text-secondary hover:bg-bg-elevated"
                                                        }`}
                                                >
                                                    <Icon className="w-4 h-4 shrink-0" />
                                                    <span>{cmd.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </>
                    )}
                </div>

                {/* Footer hint */}
                <div className="px-5 py-2.5 border-t border-border-subtle flex items-center gap-4 text-[10px] text-text-dim">
                    <span className="flex items-center gap-1">
                        <kbd className="px-1 py-0.5 bg-bg-elevated rounded border border-border-subtle font-mono">↑↓</kbd> Navigate
                    </span>
                    <span className="flex items-center gap-1">
                        <kbd className="px-1 py-0.5 bg-bg-elevated rounded border border-border-subtle font-mono">↵</kbd> Open
                    </span>
                </div>
            </div>
        </div>
    );
}
