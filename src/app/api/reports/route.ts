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

        // Get the report content
        const { data: report, error } = await supabase
            .from("reports")
            .select("content")
            .eq("month", month)
            .single();

        const availableMonths = await getAvailableMonths();

        if (error || !report) {
            return NextResponse.json({
                month,
                content: `# Intelligence Report — ${month}\n\n> No AI report available for this month yet.`,
                available: false,
                availableMonths,
            });
        }

        return NextResponse.json({
            month,
            content: report.content,
            available: true,
            availableMonths,
        });

    } catch (error) {
        console.error("Reports API error:", error);
        return NextResponse.json(
            { error: "Failed to fetch report data" },
            { status: 500 }
        );
    }
}
