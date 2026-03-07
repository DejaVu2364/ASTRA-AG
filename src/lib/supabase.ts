import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

/** Returns the most recent month string (e.g. "2025-04") or null. */
export async function getLatestMonth(): Promise<string | null> {
    const { data, error } = await supabase
        .from("reports")
        .select("month")
        .order("month", { ascending: false })
        .limit(1);
    if (error || !data || data.length === 0) return null;
    return data[0].month;
}

/** Returns all available months sorted descending. */
export async function getAvailableMonths(): Promise<string[]> {
    const { data, error } = await supabase
        .from("reports")
        .select("month")
        .order("month", { ascending: false });
    if (error || !data) return [];
    return data.map((r: any) => r.month);
}
