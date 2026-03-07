/**
 * Astra Intelligence — Global State (HARDENED)
 *
 * Features:
 *   - Smart month default from /api/months (latest with data)
 *   - Error state for failed API calls (visible to user)
 *   - Loading state for coordinated skeleton rendering
 *   - Available months for selectors
 *   - Comparison month for delta analysis (Phase 2)
 */
"use client";

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import React from "react";

interface AstraState {
    selectedMonth: string;
    setMonth: (m: string) => void;
    comparisonMonth: string | null;
    setComparisonMonth: (m: string | null) => void;
    isComparing: boolean;
    sentimentFilter: string | null;
    setSentimentFilter: (f: string | null) => void;
    topicFilter: string | null;
    setTopicFilter: (f: string | null) => void;
    availableMonths: string[];
    isLoading: boolean;
    error: string | null;
    clearError: () => void;
}

const AstraContext = createContext<AstraState | null>(null);

export function AstraProvider({ children }: { children: ReactNode }) {
    const [selectedMonth, setSelectedMonth] = useState("");
    const [comparisonMonth, setComparisonMonth] = useState<string | null>(null);
    const [sentimentFilter, setSentimentFilter] = useState<string | null>(null);
    const [topicFilter, setTopicFilter] = useState<string | null>(null);
    const [availableMonths, setAvailableMonths] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const setMonth = useCallback((m: string) => {
        setSelectedMonth(m);
        setError(null);
    }, []);

    const clearError = useCallback(() => setError(null), []);

    // Fetch available months on mount, default to latest
    useEffect(() => {
        let cancelled = false;

        fetch("/api/months")
            .then(res => {
                if (!res.ok) throw new Error(`API returned ${res.status}`);
                return res.json();
            })
            .then(data => {
                if (cancelled) return;
                if (data.months && data.months.length > 0) {
                    const monthStrings = data.months.map((m: { month: string }) => m.month);
                    setAvailableMonths(monthStrings);
                    if (data.latest) {
                        setSelectedMonth(data.latest);
                    }
                } else {
                    setError("No processed data found. Run the pipeline first: python run_pipeline.py");
                    const now = new Date();
                    setSelectedMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
                }
            })
            .catch((err) => {
                if (cancelled) return;
                setError(`Failed to load months: ${err.message}`);
                const now = new Date();
                setSelectedMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => { cancelled = true; };
    }, []);

    return React.createElement(
        AstraContext.Provider,
        {
            value: {
                selectedMonth,
                setMonth,
                comparisonMonth,
                setComparisonMonth,
                isComparing: comparisonMonth !== null,
                sentimentFilter,
                setSentimentFilter,
                topicFilter,
                setTopicFilter,
                availableMonths,
                isLoading,
                error,
                clearError,
            },
        },
        children
    );
}

export function useAstra(): AstraState {
    const ctx = useContext(AstraContext);
    if (!ctx) throw new Error("useAstra must be used within AstraProvider");
    return ctx;
}
