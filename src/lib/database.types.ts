/**
 * Supabase schema types — kept as documentation.
 * NOTE: Not used as createClient<Database> generic due to supabase-js v2.98
 * requiring a `Relationships` key on every table definition. Remove this
 * comment and re-enable the generic when upgrading supabase-js.
 */
export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            comments: {
                Row: {
                    id: number
                    source: string
                    post_id: string
                    post_caption: string | null
                    content_type: string | null
                    total_likes: number | null
                    num_shares: number | null
                    comment_text: string | null
                    comment_likes: number | null
                    author: string | null
                    post_url: string | null
                    original_language: string | null
                    original_comment: string | null
                    translated_text: string | null
                    text_for_analysis: string | null
                    sentiment_label: string | null
                    sentiment_score: number | null
                    topic: string | null
                    entities_people: Json | null
                    entities_places: Json | null
                    entities_orgs: Json | null
                    month: string
                    scraped_at: string | null
                    created_at: string | null
                }
                Insert: {
                    id?: never
                    source?: string
                    post_id: string
                    post_caption?: string | null
                    content_type?: string | null
                    total_likes?: number | null
                    num_shares?: number | null
                    comment_text?: string | null
                    comment_likes?: number | null
                    author?: string | null
                    post_url?: string | null
                    original_language?: string | null
                    original_comment?: string | null
                    translated_text?: string | null
                    text_for_analysis?: string | null
                    sentiment_label?: string | null
                    sentiment_score?: number | null
                    topic?: string | null
                    entities_people?: Json | null
                    entities_places?: Json | null
                    entities_orgs?: Json | null
                    month: string
                    scraped_at?: string | null
                    created_at?: string | null
                }
                Update: {
                    source?: string
                    post_id?: string
                    post_caption?: string | null
                    content_type?: string | null
                    total_likes?: number | null
                    num_shares?: number | null
                    comment_text?: string | null
                    comment_likes?: number | null
                    author?: string | null
                    post_url?: string | null
                    original_language?: string | null
                    original_comment?: string | null
                    translated_text?: string | null
                    text_for_analysis?: string | null
                    sentiment_label?: string | null
                    sentiment_score?: number | null
                    topic?: string | null
                    entities_people?: Json | null
                    entities_places?: Json | null
                    entities_orgs?: Json | null
                    month?: string
                    scraped_at?: string | null
                    created_at?: string | null
                }
            }
            post_summaries: {
                Row: {
                    id: number
                    month: string
                    post_id: string
                    post_caption: string | null
                    content_type: string | null
                    total_likes: number | null
                    num_shares: number | null
                    comment_count: number | null
                    avg_sentiment_score: number | null
                    sentiment_variance: number | null
                    negative_comment_ratio: number | null
                    main_topic: string | null
                    most_positive_comment: string | null
                    original_positive_context: string | null
                    most_negative_comment: string | null
                    original_negative_context: string | null
                    weighted_engagement_rate: number | null
                    engagement_velocity: number | null
                    virality_score: number | null
                    controversy_index: number | null
                    reach_tier: string | null
                    urgency_score: number | null
                    threat_level: string | null
                    sentiment_delta: number | null
                    created_at: string | null
                }
                Insert: {
                    id?: never
                    month: string
                    post_id: string
                    post_caption?: string | null
                    content_type?: string | null
                    total_likes?: number | null
                    num_shares?: number | null
                    comment_count?: number | null
                    avg_sentiment_score?: number | null
                    sentiment_variance?: number | null
                    negative_comment_ratio?: number | null
                    main_topic?: string | null
                    most_positive_comment?: string | null
                    original_positive_context?: string | null
                    most_negative_comment?: string | null
                    original_negative_context?: string | null
                    weighted_engagement_rate?: number | null
                    engagement_velocity?: number | null
                    virality_score?: number | null
                    controversy_index?: number | null
                    reach_tier?: string | null
                    urgency_score?: number | null
                    threat_level?: string | null
                    sentiment_delta?: number | null
                    created_at?: string | null
                }
                Update: {
                    month?: string
                    post_id?: string
                    post_caption?: string | null
                    content_type?: string | null
                    total_likes?: number | null
                    num_shares?: number | null
                    comment_count?: number | null
                    avg_sentiment_score?: number | null
                    sentiment_variance?: number | null
                    negative_comment_ratio?: number | null
                    main_topic?: string | null
                    most_positive_comment?: string | null
                    original_positive_context?: string | null
                    most_negative_comment?: string | null
                    original_negative_context?: string | null
                    weighted_engagement_rate?: number | null
                    engagement_velocity?: number | null
                    virality_score?: number | null
                    controversy_index?: number | null
                    reach_tier?: string | null
                    urgency_score?: number | null
                    threat_level?: string | null
                    sentiment_delta?: number | null
                    created_at?: string | null
                }
            }
            reports: {
                Row: {
                    id: number
                    month: string
                    content: string
                    created_at: string | null
                }
                Insert: {
                    id?: never
                    month: string
                    content: string
                    created_at?: string | null
                }
                Update: {
                    month?: string
                    content?: string
                    created_at?: string | null
                }
            }
            pipeline_runs: {
                Row: {
                    id: number
                    month: string
                    source: string
                    status: string
                    started_at: string | null
                    completed_at: string | null
                    comments_count: number | null
                    error_message: string | null
                    checkpoints: Json | null
                    log: string[] | null
                }
                Insert: {
                    id?: never
                    month: string
                    source?: string
                    status?: string
                    started_at?: string | null
                    completed_at?: string | null
                    comments_count?: number | null
                    error_message?: string | null
                    checkpoints?: Json | null
                    log?: string[] | null
                }
                Update: {
                    month?: string
                    source?: string
                    status?: string
                    started_at?: string | null
                    completed_at?: string | null
                    comments_count?: number | null
                    error_message?: string | null
                    checkpoints?: Json | null
                    log?: string[] | null
                }
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            get_waveform_data: {
                Args: { target_month: string }
                Returns: {
                    day: number
                    avg_sentiment: number
                    comment_count: number
                    positive_count: number
                    negative_count: number
                    neutral_count: number
                    dominant_emotion: string
                }[]
            }
        }
        Enums: {
            [_ in never]: never
        }
    }
}
