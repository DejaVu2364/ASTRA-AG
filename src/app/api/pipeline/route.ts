import { NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";
const IS_VERCEL = !!process.env.VERCEL;

/**
 * Pipeline orchestration API — HARDENED
 *
 * Security: API key auth via X-Pipeline-Key header
 * Race condition fix: in-memory status during run, file only for persistence
 * Rate limiting: rejects if pipeline ran < 60s ago
 *
 * POST /api/pipeline — Trigger a pipeline run
 * GET  /api/pipeline — Get pipeline status (no auth required)
 */

const PIPELINE_ROOT = path.join(process.cwd(), "..");
const STATUS_FILE = path.join(PIPELINE_ROOT, ".pipeline_status.json");

// ── In-Memory Status (fixes race condition) ──────────────
let liveStatus: PipelineStatus = {
    state: "idle",
    processedMonths: [],
    failedMonths: [],
    totalMonths: 0,
    output: [],
};
let statusLoaded = false;

interface PipelineStatus {
    state: "idle" | "running" | "complete" | "error";
    startedAt?: string;
    completedAt?: string;
    currentMonth?: string;
    processedMonths: string[];
    failedMonths: string[];
    totalMonths: number;
    output: string[];
    error?: string;
}

function loadStatus(): PipelineStatus {
    if (!statusLoaded) {
        try {
            if (fs.existsSync(STATUS_FILE)) {
                liveStatus = JSON.parse(fs.readFileSync(STATUS_FILE, "utf-8"));
            }
        } catch (_e) { /* use default */ }
        statusLoaded = true;
    }
    return liveStatus;
}

function persistStatus(): void {
    try {
        fs.writeFileSync(STATUS_FILE, JSON.stringify(liveStatus, null, 2), "utf-8");
    } catch (_e) { /* ignore write errors */ }
}

// ── Auth Helper ──────────────────────────────────────────
function isAuthorized(request: Request): boolean {
    const key = process.env.PIPELINE_API_KEY;
    if (!key) return true; // No key configured = open (dev mode)
    const provided = request.headers.get("x-pipeline-key");
    return provided === key;
}

/**
 * GET /api/pipeline — No auth required, returns status
 */
export async function GET() {
    if (IS_VERCEL) {
        // On Vercel: read from pipeline_runs table
        const { data, error } = await supabase
            .from("pipeline_runs")
            .select("*")
            .order("started_at", { ascending: false })
            .limit(1);
        const run = data?.[0];
        return NextResponse.json({
            state: run?.status || "unknown",
            startedAt: run?.started_at || null,
            completedAt: run?.completed_at || null,
            processedMonths: [],
            failedMonths: [],
            totalMonths: 0,
            output: run?.log || [],
            error: run?.error_message || undefined,
        });
    }
    const status = loadStatus();
    return NextResponse.json(status);
}

/**
 * POST /api/pipeline — Auth required, triggers run
 */
export async function POST(request: Request) {
    if (IS_VERCEL) {
        return NextResponse.json(
            { error: "Pipeline execution is not available in serverless mode. Use GitHub Actions or run locally." },
            { status: 501 }
        );
    }
    try {
        // Auth check
        if (!isAuthorized(request)) {
            return NextResponse.json(
                { error: "Unauthorized. Provide X-Pipeline-Key header." },
                { status: 401 }
            );
        }

        const current = loadStatus();

        // Prevent concurrent runs
        if (current.state === "running") {
            return NextResponse.json(
                { error: "Pipeline is already running", status: current },
                { status: 409 }
            );
        }

        // Rate limit: reject if completed < 60s ago
        if (current.completedAt) {
            const elapsed = Date.now() - new Date(current.completedAt).getTime();
            if (elapsed < 60_000) {
                return NextResponse.json(
                    { error: `Rate limited. Wait ${Math.ceil((60_000 - elapsed) / 1000)}s before re-running.` },
                    { status: 429 }
                );
            }
        }

        // Parse body
        let body: { months?: string[]; force?: boolean; generateReports?: boolean } = {};
        try {
            body = await request.json();
        } catch (_e) { /* empty body is fine */ }

        // Validate months format
        if (body.months) {
            const monthRegex = /^\d{4}-\d{2}$/;
            const invalid = body.months.filter(m => !monthRegex.test(m));
            if (invalid.length > 0) {
                return NextResponse.json(
                    { error: `Invalid month format: ${invalid.join(", ")}. Use YYYY-MM.` },
                    { status: 400 }
                );
            }
        }

        // Build command args
        const args = ["run_pipeline.py"];
        if (body.months && body.months.length > 0) {
            args.push("--months", ...body.months);
        }
        if (body.force) args.push("--force");
        if (body.generateReports) args.push("--generate-reports");

        // Initialize in-memory status (no file race)
        liveStatus = {
            state: "running",
            startedAt: new Date().toISOString(),
            processedMonths: [],
            failedMonths: [],
            totalMonths: body.months?.length || 0,
            output: [`Pipeline triggered at ${new Date().toISOString()}`],
        };
        persistStatus();

        // Spawn Python process
        const proc = spawn("python", args, {
            cwd: PIPELINE_ROOT,
            stdio: ["ignore", "pipe", "pipe"],
            env: { ...process.env },
        });

        // Stream stdout — writes to in-memory object (no race)
        proc.stdout.on("data", (data: Buffer) => {
            const lines = data.toString("utf-8").split("\n").filter(Boolean);
            liveStatus.output.push(...lines);

            for (const line of lines) {
                const monthMatch = line.match(/PROCESSING:\s+(\d{4}-\d{2})/);
                if (monthMatch) liveStatus.currentMonth = monthMatch[1];

                const successMatch = line.match(/\[OK\]\s+(\d{4}-\d{2})/);
                if (successMatch && !liveStatus.processedMonths.includes(successMatch[1])) {
                    liveStatus.processedMonths.push(successMatch[1]);
                }

                const skipMatch = line.match(/\[SKIP\]\s+(\d{4}-\d{2})/);
                if (skipMatch && !liveStatus.processedMonths.includes(skipMatch[1])) {
                    liveStatus.processedMonths.push(skipMatch[1]);
                }

                const failMatch = line.match(/\[FAIL\]\s+(\d{4}-\d{2})/);
                if (failMatch && !liveStatus.failedMonths.includes(failMatch[1])) {
                    liveStatus.failedMonths.push(failMatch[1]);
                }
            }

            // Keep last 200 lines
            if (liveStatus.output.length > 200) {
                liveStatus.output = liveStatus.output.slice(-200);
            }
            persistStatus();
        });

        proc.stderr.on("data", (data: Buffer) => {
            liveStatus.output.push(`[STDERR] ${data.toString("utf-8").trim()}`);
            if (liveStatus.output.length > 200) {
                liveStatus.output = liveStatus.output.slice(-200);
            }
            persistStatus();
        });

        proc.on("close", (code: number | null) => {
            liveStatus.state = code === 0 ? "complete" : "error";
            liveStatus.completedAt = new Date().toISOString();
            liveStatus.currentMonth = undefined;
            if (code !== 0) liveStatus.error = `Pipeline exited with code ${code}`;
            liveStatus.output.push(`Pipeline finished with exit code ${code}`);
            persistStatus();
        });

        proc.on("error", (err: Error) => {
            liveStatus.state = "error";
            liveStatus.completedAt = new Date().toISOString();
            liveStatus.error = err.message;
            liveStatus.output.push(`Pipeline error: ${err.message}`);
            persistStatus();
        });

        return NextResponse.json({ message: "Pipeline started", status: liveStatus });
    } catch (error) {
        console.error("Pipeline trigger error:", error);
        return NextResponse.json(
            { error: "Failed to trigger pipeline" },
            { status: 500 }
        );
    }
}
