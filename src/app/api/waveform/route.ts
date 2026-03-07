import { NextResponse } from "next/server";
import { supabase, getLatestMonth, getAvailableMonths } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const month = searchParams.get("month") || await getLatestMonth();

        if (!month) {
            return NextResponse.json({ error: "No data available." }, { status: 404 });
        }

        const availableMonths = await getAvailableMonths();

        // Call the RPC function (which aggregates by scraped_at day)
        const { data: days, error } = await supabase.rpc("get_waveform_data", { target_month: month });

        if (error) throw error;

        if (!days || days.length === 0) {
            return NextResponse.json({ error: `No waveform data for ${month}.` }, { status: 404 });
        }

        // Format and enrich for the frontend components
        const formattedDays = days.map((d: any) => ({
            day: d.day,
            date: `${month}-${String(d.day).padStart(2, "0")}`,
            avgSentiment: parseFloat((d.avg_sentiment || 0).toFixed(3)),
            commentCount: d.comment_count,
            dominantEmotion: d.dominant_emotion?.toLowerCase() || "neutral",
            sentimentBreakdown: {
                positive: d.positive_count || 0,
                neutral: d.neutral_count || 0,
                negative: d.negative_count || 0,
            },
            // TODO: topTopic is hardcoded — needs RPC function update to return per-day dominant topic
            topTopic: "General",
            volatility: 0.5,
            entityDensity: 1.0
        }));

        const totalComments = formattedDays.reduce((sum: number, d: any) => sum + d.commentCount, 0);

        return NextResponse.json({
            days: formattedDays,
            month,
            availableMonths,
            totalComments,
            daysInMonth: formattedDays.length,
            dataIntegrity: {
                method: "rpc_scraped_at",
                note: "Aggregated by scraped_at day via Supabase RPC.",
                confidence: "high",
            },
        });
    } catch (error) {
        console.error("Waveform API error:", error);
        return NextResponse.json({ error: "Failed to process waveform data" }, { status: 500 });
    }
}
