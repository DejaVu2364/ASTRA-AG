import { NextResponse } from "next/server";
import { supabase, getLatestMonth } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        let month = searchParams.get("month") || await getLatestMonth();
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");
        const sentimentFilter = searchParams.get("sentiment");
        const topicFilter = searchParams.get("topic");

        if (!month) {
            return NextResponse.json({ error: "No data available." }, { status: 404 });
        }

        let query = supabase
            .from("comments")
            .select("*", { count: "exact" })
            .eq("month", month)
            .order("id", { ascending: false });

        if (sentimentFilter) {
            if (sentimentFilter === "positive") query = query.gt("sentiment_score", 0.1);
            else if (sentimentFilter === "negative") query = query.lt("sentiment_score", -0.1);
            else if (sentimentFilter === "neutral") query = query.gte("sentiment_score", -0.1).lte("sentiment_score", 0.1);
        }

        if (topicFilter) {
            query = query.eq("topic", topicFilter);
        }

        // Paginate
        const start = (page - 1) * limit;
        query = query.range(start, start + limit - 1);

        const { data: comments, count: total, error } = await query;

        if (error) throw error;

        const totalPages = total ? Math.ceil(total / limit) : 0;

        return NextResponse.json({
            comments: (comments || []).map((c: any) => ({
                id: c.id,
                text: c.translated_text || c.text_for_analysis || c.comment_text || c.original_comment,
                original_text: c.comment_text || c.original_comment,
                original_language: c.original_language || "en",
                sentiment: c.sentiment_score,
                sentiment_label: c.sentiment_label,
                topic: c.topic,
                post_id: c.post_id,
                post_url: c.post_url || null,
                author: c.author || null,
                likes: c.comment_likes || 0,
                shares: c.num_shares || 0,
                source: c.source || "facebook",
                entities: {
                    people: c.entities_people || [],
                    places: c.entities_places || [],
                    orgs: c.entities_orgs || []
                },
            })),
            total: total || 0,
            page,
            totalPages,
        });
    } catch (error) {
        console.error("Comments API error:", error);
        return NextResponse.json({ error: "Failed to process comments data" }, { status: 500 });
    }
}
