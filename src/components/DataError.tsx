"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

interface DataErrorProps {
    message?: string;
    description?: string;
    onRetry?: () => void;
}

export function DataError({
    message = "Failed to load data",
    description = "There was an error communicating with the database. Please try again later.",
    onRetry
}: DataErrorProps) {
    return (
        <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-900 border border-gray-800 rounded-lg shadow-sm">
            <div className="w-12 h-12 rounded-full bg-red-900/20 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-200 mb-2">{message}</h3>
            <p className="text-sm text-gray-400 max-w-sm mb-6">
                {description}
            </p>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-medium rounded-md transition-colors border border-gray-700"
                >
                    <RefreshCw className="w-4 h-4" />
                    Retry
                </button>
            )}
        </div>
    );
}
