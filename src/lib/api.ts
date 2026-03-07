/**
 * Astra Intelligence — Typed API Fetch Helpers
 * Centralized data fetching layer for all dashboard views.
 */

// ── Types ──────────────────────────────────────────────────

export interface TopicData {
    topic: string;
    count: number;
    sentiment: number;
    delta: number;
}

export interface ThreatSummary {
    critical: number;
    high: number;
    medium: number;
    low: number;
}

export interface SummaryResponse {
    month: string;
    totalPosts: number;
    avgSentiment: number;
    engagementRate: number;
    totalComments: number;
    topTopics: TopicData[];
    sentimentDistribution: {
        positive: number;
        neutral: number;
        negative: number;
    };
    threatSummary: ThreatSummary;
}

export interface ThreatData {
    post_id: string;
    caption: string;
    topic: string;
    urgency: number;
    severity: string;
    negativity: number;
    velocity: number;
    reach: number;
    virality: number;
    most_negative_comment: string;
    sentiment_delta: number;
}

export interface ThreatsResponse {
    threats: ThreatData[];
    total: number;
}

export interface CommentData {
    id: string;
    text: string;
    original_text: string;
    original_language: string;
    sentiment: number;
    sentiment_label: string;
    topic: string;
    post_id: string;
    post_url: string | null;
    author: string | null;
    likes: number;
    shares: number;
    source: string;
    entities: {
        people: string[];
        places: string[];
        orgs: string[];
    };
}

export interface CommentsResponse {
    comments: CommentData[];
    total: number;
    page: number;
    totalPages: number;
}

export interface ReportResponse {
    month: string;
    content: string;
    available: boolean;
    availableMonths?: string[];
}

// ── Month Discovery ───────────────────────────────────────

export interface MonthMeta {
    month: string;
    hasEnrichedData: boolean;
    hasPostSummary: boolean;
    hasReport: boolean;
    commentCount: number;
}

export interface MonthsResponse {
    months: MonthMeta[];
    latest: string | null;
    total: number;
}

// ── Pipeline ──────────────────────────────────────────────

export interface PipelineStatus {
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

// ── Waveform ──────────────────────────────────────────────

export interface WaveformDay {
    day: number;
    date: string;
    avgSentiment: number;
    commentCount: number;
    topTopic: string;
    dominantEmotion: "positive" | "negative" | "neutral";
    volatility: number;
    entityDensity: number;
    sentimentBreakdown: {
        positive: number;
        neutral: number;
        negative: number;
    };
}

export interface WaveformResponse {
    days: WaveformDay[];
    month: string;
    availableMonths?: string[];
    totalComments: number;
    daysInMonth: number;
    dataIntegrity: {
        method: string;
        note: string;
        confidence: string;
    };
}

// ── Fetchers ───────────────────────────────────────────────

const BASE = "/api";

async function fetchJSON<T>(url: string): Promise<T> {
    const res = await fetch(url);
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `API error: ${res.status}`);
    }
    return res.json();
}

// Month Discovery
export function fetchMonths(): Promise<MonthsResponse> {
    return fetchJSON<MonthsResponse>(`${BASE}/months`);
}

// Summary
export function fetchSummary(month?: string): Promise<SummaryResponse> {
    const params = month ? `?month=${month}` : "";
    return fetchJSON<SummaryResponse>(`${BASE}/summary${params}`);
}

// Threats
export function fetchThreats(month?: string, severity?: string): Promise<ThreatsResponse> {
    const params = new URLSearchParams();
    if (month) params.set("month", month);
    if (severity) params.set("severity", severity);
    const qs = params.toString();
    return fetchJSON<ThreatsResponse>(`${BASE}/threats${qs ? `?${qs}` : ""}`);
}

// Comments
export function fetchComments(opts?: {
    month?: string;
    page?: number;
    limit?: number;
    sentiment?: string;
    topic?: string;
}): Promise<CommentsResponse> {
    const params = new URLSearchParams();
    if (opts?.month) params.set("month", opts.month);
    if (opts?.page) params.set("page", String(opts.page));
    if (opts?.limit) params.set("limit", String(opts.limit));
    if (opts?.sentiment) params.set("sentiment", opts.sentiment);
    if (opts?.topic) params.set("topic", opts.topic);
    const qs = params.toString();
    return fetchJSON<CommentsResponse>(`${BASE}/comments${qs ? `?${qs}` : ""}`);
}

// Reports
export function fetchReport(month?: string): Promise<ReportResponse> {
    const params = month ? `?month=${month}` : "";
    return fetchJSON<ReportResponse>(`${BASE}/reports${params}`);
}

// Waveform
export function fetchWaveform(month?: string): Promise<WaveformResponse> {
    const params = month ? `?month=${month}` : "";
    return fetchJSON<WaveformResponse>(`${BASE}/waveform${params}`);
}

// Pipeline
export function fetchPipelineStatus(): Promise<PipelineStatus> {
    return fetchJSON<PipelineStatus>(`${BASE}/pipeline`);
}

export async function triggerPipeline(opts?: {
    months?: string[];
    force?: boolean;
    generateReports?: boolean;
    apiKey?: string;
}): Promise<{ message: string; status: PipelineStatus }> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (opts?.apiKey) headers["x-pipeline-key"] = opts.apiKey;
    const { apiKey, ...body } = opts || {} as Record<string, unknown>;
    const res = await fetch(`${BASE}/pipeline`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
    });
    if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Pipeline trigger failed: ${res.status}`);
    }
    return res.json();
}

// Health Check
export interface HealthResponse {
    status: string;
    uptime: number;
    timestamp: string;
    database: { status: string; availableMonths: number; latestMonth: string | null };
    pipeline: { state: string; lastRun: string | null };
}

export function fetchHealth(): Promise<HealthResponse> {
    return fetchJSON<HealthResponse>(`${BASE}/health`);
}
