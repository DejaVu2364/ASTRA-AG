"use client";

import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { useEffect } from "react";

/**
 * Global Error Boundary — HARDENED
 *
 * Catches unhandled errors in any route segment.
 * Shows diagnostic info and retry/home actions.
 */
export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("[Astra Error Boundary]", error);
    }, [error]);

    return (
        <div className="min-h-[60vh] flex items-center justify-center p-8">
            <div className="glass-card p-8 max-w-lg text-center space-y-6">
                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-accent-rose/10 flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-8 h-8 text-accent-rose" />
                </div>

                {/* Title */}
                <div>
                    <h2 className="text-2xl font-bold mb-2">Something Went Wrong</h2>
                    <p className="text-text-muted text-sm">
                        An unexpected error occurred in the intelligence dashboard.
                    </p>
                </div>

                {/* Error details (dev mode) */}
                {process.env.NODE_ENV === "development" && (
                    <div className="text-left bg-bg-elevated rounded-xl p-4 overflow-auto max-h-40">
                        <p className="text-xs font-mono text-accent-rose break-all">
                            {error.message}
                        </p>
                        {error.digest && (
                            <p className="text-xs font-mono text-text-dim mt-2">
                                Digest: {error.digest}
                            </p>
                        )}
                    </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-center gap-3">
                    <button
                        onClick={reset}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-indigo text-white text-sm font-medium hover:bg-accent-indigo/90 transition-colors"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Try Again
                    </button>
                    <a
                        href="/"
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-bg-elevated border border-border-subtle text-sm text-text-secondary hover:border-border-medium transition-colors"
                    >
                        <Home className="w-4 h-4" />
                        Dashboard
                    </a>
                </div>
            </div>
        </div>
    );
}
