import { NextResponse } from "next/server";
import { supabase, getLatestMonth } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/**
 * GET /api/summary
 * Returns aggregated metrics for a month from Supabase.
 */
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const month = searchParams.get("month") || await getLatestMonth();

        if (!month) {
            return NextResponse.json({ error: "No data available." }, { status: 404 });
        }

        const { data: posts, error } = await supabase
            .from("post_summaries")
            .select("*")
            .eq("month", month);

        if (error) throw error;
        if (!posts || posts.length === 0) {
            return NextResponse.json({ error: `No summary data for ${month}.` }, { status: 404 });
        }

        // Compute aggregated metrics
        const totalPosts = posts.length;
        const totalComments = posts.reduce((s: number, p: any) => s + (p.comment_count || 0), 0);
        const avgSentiment = posts.reduce((s: number, p: any) => s + (p.avg_sentiment_score || 0), 0) / totalPosts;
        const engagementRate = posts.reduce((s: number, p: any) => s + (p.weighted_engagement_rate || 0), 0) / totalPosts;

        // Topic aggregation
        const topicMap = new Map<string, { count: number; sentimentSum: number; deltaSum: number }>();
        posts.forEach((p: any) => {
            const topic = p.main_topic || "Other";
            const existing = topicMap.get(topic) || { count: 0, sentimentSum: 0, deltaSum: 0 };
            existing.count++;
            existing.sentimentSum += (p.avg_sentiment_score || 0);
            existing.deltaSum += (p.sentiment_delta || 0);
            topicMap.set(topic, existing);
        });

        const topTopics = Array.from(topicMap.entries())
            .map(([topic, data]) => ({
                topic,
                count: data.count,
                sentiment: parseFloat((data.sentimentSum / data.count).toFixed(3)),
                delta: parseFloat((data.deltaSum / data.count).toFixed(3)),
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 8);

        // Sentiment distribution
        const positive = posts.filter((p: any) => (p.avg_sentiment_score || 0) > 0.1).length / totalPosts;
        const negative = posts.filter((p: any) => (p.avg_sentiment_score || 0) < -0.1).length / totalPosts;
        const neutral = 1 - positive - negative;

        // Threat summary
        const threatSummary = {
            critical: posts.filter((p: any) => p.threat_level === "CRITICAL").length,
            high: posts.filter((p: any) => p.threat_level === "HIGH").length,
            medium: posts.filter((p: any) => p.threat_level === "MEDIUM").length,
            low: posts.filter((p: any) => p.threat_level === "LOW").length,
        };

        return NextResponse.json({
            month,
            totalPosts,
            avgSentiment: parseFloat(avgSentiment.toFixed(3)),
            engagementRate: parseFloat(engagementRate.toFixed(4)),
            totalComments,
            topTopics,
            sentimentDistribution: {
                positive: parseFloat(positive.toFixed(2)),
                neutral: parseFloat(neutral.toFixed(2)),
                negative: parseFloat(negative.toFixed(2)),
            },
            threatSummary,
        });
    } catch (error) {
        console.error("Summary API error:", error);
        return NextResponse.json({ error: "Failed to process summary data" }, { status: 500 });
    }
}
