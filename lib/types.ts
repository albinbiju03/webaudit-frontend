export type ScoreGrade = {
  grade: string;
  label: string;
};

export type Recommendation = string;

export type RecommendationPriority = "high" | "medium" | "low";

export interface RankedRecommendation {
  priority: RecommendationPriority;
  rank?: number;
  message: string;
}

export interface CrawledPage {
  url: string;
  depth: number;
  status_code: number;
  title: string;
  h1_count: number;
  outgoing_internal_links?: number;
}

export interface RoutePrefixGroup {
  prefix: string;
  page_count: number;
  sample_urls: string[];
}

export interface DOMTreeReport {
  total_elements: number;
  max_dom_depth: number;
  deep_dom_warning: boolean;
  h1_count: number;
  heading_count: number;
  skipped_levels: { from: string; to: string; heading?: string }[];
}

export interface DSAMetrics {
  bfs_crawl?: {
    start_url?: string;
    pages_crawled?: number;
    max_depth_reached?: number;
    pages?: CrawledPage[];
  };
  route_prefixes?: RoutePrefixGroup[];
  dom_tree?: DOMTreeReport;
}

export interface CacheStats {
  size: number;
  max_size: number;
  ttl_seconds: number;
}

export interface AuditResult {
  audit_id?: number;
  status: string;
  message?: string;
  scan_id?: string;
  cache_hit?: boolean;
  cache_stats?: CacheStats;
  analyzed_at?: string;
  website: string;
  final_url?: string;
  http_status: number;
  page_title: string;
  meta_description: string;
  heading_count: number;
  h1_count: number;
  image_count: number;
  images_without_alt: number;
  link_count: number;

  seo_score: number;
  technical_seo_score: number;
  accessibility_score: number;
  security_score: number;
  performance_score: number;
  overall_score: number;
  score_grade?: ScoreGrade;
  overall_status?: string;

  category_scores?: Record<
    string,
    {
      score: number;
      status: string;
      weight: number;
    }
  >;

  audit_summary?: {
    strongest_category?: { name: string; score: number };
    weakest_category?: { name: string; score: number };
    recommendation_count?: number;
    priority?: string;
  };

  score_weights?: Record<string, number>;

  advanced_seo?: Record<string, any>;
  robots_meta?: Record<string, any>;
  link_analysis?: Record<string, any>;
  broken_links?: Record<string, any>;
  nofollow_links?: Record<string, any>;
  crawled_pages?: CrawledPage[];
  dsa_metrics?: DSAMetrics;
  robots_txt?: Record<string, any>;
  sitemap?: Record<string, any>;
  favicon?: Record<string, any>;
  language?: Record<string, any>;
  structured_data?: Record<string, any>;
  mobile_readiness?: Record<string, any>;
  page_size?: Record<string, any>;
  text_ratio?: Record<string, any>;
  heading_structure?: Record<string, any>;
  image_analysis?: Record<string, any>;
  security_headers?: Record<string, any>;
  performance_details?: Record<string, any>;

  recommendations: string[];
  ranked_recommendations?: RankedRecommendation[];
}

export interface AIInsightAction {
  priority: "high" | "medium" | "low";
  issue: string;
  why_it_matters: string;
  action: string;
}

export interface AIInsights {
  summary: string;
  priority_actions: AIInsightAction[];
  seo_explanation: string;
  technical_explanation: string;
  performance_explanation: string;
  accessibility_explanation: string;
  security_explanation: string;
}

export interface AIInsightsResponse {
  status: "success" | "error" | "unavailable";
  provider?: string;
  model?: string;
  insights?: AIInsights;
  message?: string;
  details?: string;
  raw_response?: string;
}