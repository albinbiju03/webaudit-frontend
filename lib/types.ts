export type ScoreGrade = {
  grade: string;
  label: string;
};

export type Recommendation = string;

export interface AuditResult {
  audit_id?: number;
  status: string;
  message?: string;
  scan_id?: string;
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

  category_scores?: Record<string, {
    score: number;
    status: string;
    weight: number;
  }>;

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