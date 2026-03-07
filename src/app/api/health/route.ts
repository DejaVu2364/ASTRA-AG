import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const IS_VERCEL = !!process.env.VERCEL;
const startTime = Date.now();

export async function GET() {
    let pipelineState = "unknown";
    let lastRun: string | null = null;

    if (IS_VERCEL) {
        // On Vercel: read from pipeline_runs table
        const { data } = await supabase
            .from("pipeline_runs")
            .select("status, started_at, completed_at")
            .order("started_at", { ascending: false })
            .limit(1);
        const run = data?.[0];
        pipelineState = run?.status || "never_run";
        lastRun = run?.completed_at || run?.started_at || null;
    } else {
        const PIPELINE_ROOT = path.join(process.cwd(), "..");
        const STATUS_FILE = path.join(PIPELINE_ROOT, ".pipeline_status.json");
        try {
            if (fs.existsSync(STATUS_FILE)) {
                const status = JSON.parse(fs.readFileSync(STATUS_FILE, "utf-8"));
                pipelineState = status.state || "unknown";
                lastRun = status.completedAt || status.startedAt || null;
            } else {
                pipelineState = "never_run";
            }
        } catch (_e) {
            pipelineState = "error_reading";
        }
    }

    // Supabase health check
    let supabaseStatus = "down";
    let latestMonth = null;
    let availableMonths = 0;

    try {
        const { data, count, error } = await supabase
            .from("reports")
            .select("month", { count: "exact" })
            .order("month", { ascending: false })
            .limit(1);

        if (!error) {
            supabaseStatus = "up";
            availableMonths = count || 0;
            latestMonth = data && data.length > 0 ? data[0].month : null;
        }
    } catch (e) {
        console.error("Supabase health check failed:", e);
    }

    return NextResponse.json({
        status: "healthy",
        uptime: Math.floor((Date.now() - startTime) / 1000),
        timestamp: new Date().toISOString(),
        database: {
            status: supabaseStatus,
            availableMonths,
            latestMonth,
        },
        pipeline: {
            state: pipelineState,
            lastRun,
        },
    });
}
