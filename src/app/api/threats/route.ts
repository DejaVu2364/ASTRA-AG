import { NextResponse } from "next/server";
import { supabase, getLatestMonth } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const month = searchParams.get("month") || await getLatestMonth();
        const severity = searchParams.get("severity");

        if (!month) {
            return NextResponse.json({ error: "No data available." }, { status: 404 });
        }

        let query = supabase
            .from("post_summaries")
            .select("*")
            .eq("month", month)
            .or("urgency_score.gt.0,negative_comment_ratio.gt.0.3")
            .order("urgency_score", { ascending: false });

        if (severity) {
            query = query.eq("threat_level", severity.toUpperCase());
        }

        const { data: threats, error } = await query;

        if (error) throw error;

        return NextResponse.json({
            threats: (threats || []).map((p: any) => ({
                post_id: p.post_id,
                caption: p.post_caption,
                topic: p.main_topic,
                urgency: parseFloat((p.urgency_score || 0).toFixed(2)),
                severity: p.threat_level,
                negativity: parseFloat((p.negative_comment_ratio || 0).toFixed(3)),
                velocity: parseFloat((p.engagement_velocity || 0).toFixed(1)),
                reach: (p.total_likes || 0) + (p.num_shares || 0),
                virality: parseFloat((p.virality_score || 0).toFixed(2)),
                most_negative_comment: p.most_negative_comment,
                sentiment_delta: parseFloat((p.sentiment_delta || 0).toFixed(3)),
            })),
            total: threats?.length || 0,
        });
    } catch (error) {
        console.error("Threats API error:", error);
        return NextResponse.json({ error: "Failed to process threat data" }, { status: 500 });
    }
}
