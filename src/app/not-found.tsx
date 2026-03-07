import { Compass } from "lucide-react";
import Link from "next/link";

/**
 * Branded 404 — HARDEN
 */
export default function NotFound() {
    return (
        <div className="min-h-[60vh] flex items-center justify-center p-8">
            <div className="glass-card p-8 max-w-lg text-center space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-accent-amber/10 flex items-center justify-center mx-auto">
                    <Compass className="w-8 h-8 text-accent-amber" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold mb-2">Page Not Found</h2>
                    <p className="text-text-muted text-sm">
                        This sector of the intelligence grid doesn&apos;t exist.
                    </p>
                </div>
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-indigo text-white text-sm font-medium hover:bg-accent-indigo/90 transition-colors"
                >
                    Return to Command Center
                </Link>
            </div>
        </div>
    );
}
