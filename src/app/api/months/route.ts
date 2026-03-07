import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/**
 * GET /api/months
 * Returns all months with data available in Supabase.
 */
export async function GET() {
    try {
        const { data: reportData, error: reportError } = await supabase
            .from("reports")
            .select("month")
            .order("month", { ascending: false });

        if (reportError) throw reportError;

        // Fetch comment counts per month from post_summaries
        const { data: summaryData } = await supabase
            .from("post_summaries")
            .select("month, comment_count");

        const commentCountMap = new Map<string, number>();
        (summaryData || []).forEach((s: any) => {
            const prev = commentCountMap.get(s.month) || 0;
            commentCountMap.set(s.month, prev + (s.comment_count || 0));
        });

        const months = (reportData || []).map(r => ({
            month: r.month,
            hasEnrichedData: true,
            hasPostSummary: true,
            hasReport: true,
            commentCount: commentCountMap.get(r.month) || 0,
        }));

        const latest = months.length > 0 ? months[0].month : null;

        return NextResponse.json({
            months,
            latest,
            total: months.length,
        });
    } catch (error) {
        console.error("Months API error:", error);
        return NextResponse.json(
            { error: "Failed to discover available months" },
            { status: 500 }
        );
    }
}
