"use client";

import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  GitBranch,
  Globe,
  Gauge,
  Image as ImageIcon,
  Info,
  Layers,
  Link2,
  Loader2,
  LockKeyhole,
  RefreshCw,
  Search,
  Server,
  Shield,
  Sparkles,
  Target,
  Terminal,
  Zap,
} from "lucide-react";

import { analyzeWebsite, getAIInsights } from "@/lib/api";
import type {
  AIInsightsResponse,
  AuditResult,
  RankedRecommendation,
  RecommendationPriority,
} from "@/lib/types";

type PriorityFilter = "all" | RecommendationPriority;

// --- Animations ---
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

function scoreLabel(score: number) {
  if (score >= 90) return "OPTIMAL";
  if (score >= 80) return "STABLE";
  if (score >= 60) return "WARNING";
  return "CRITICAL";
}

// --- Terminal Components ---
function DataCard({
  title,
  value,
  icon: Icon,
  subtext,
  delay = 0,
}: {
  title: string;
  value: string | number;
  icon: any;
  subtext?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay }}
      className="terminal-box glitch-hover p-4 transition-all"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-[#00FF41] uppercase tracking-wider flex items-center gap-1">
          <Icon size={12} /> {title}
        </span>
        <span className="text-xs text-gray-500">[{subtext || "DATA"}]</span>
      </div>
      <div className="text-3xl font-bold text-white font-mono">
        {value}
        <span className="text-sm text-[#00FF41] ml-1">%</span>
      </div>
    </motion.div>
  );
}

function Section({ title, icon: Icon, children, delay = 0 }: { title: string; icon: any; children: React.ReactNode; delay?: number }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay }}
      className="terminal-box p-5"
    >
      <div className="mb-4 flex items-center justify-between border-b border-[#1a3323] pb-2">
        <h2 className="text-sm font-bold text-[#00FF41] uppercase tracking-wider flex items-center gap-2">
          <Icon size={14} /> {title}
        </h2>
        <span className="text-xs text-gray-600">SYS.NODE.01</span>
      </div>
      {children}
    </motion.section>
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [ai, setAi] = useState<AIInsightsResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [bootText, setBootText] = useState("");

  // Boot sequence effect
  useEffect(() => {
    const text = "INITIALIZING WEBAUDIT_AI... CONNECTING TO SATELLITE... READY.";
    let i = 0;
    const interval = setInterval(() => {
      setBootText(text.slice(0, i));
      i++;
      if (i > text.length) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, []);

  const rankedRecommendations: RankedRecommendation[] = useMemo(() => {
    if (Array.isArray(result?.ranked_recommendations) && result.ranked_recommendations.length > 0) {
      return result.ranked_recommendations;
    }
    return Array.from(new Set(result?.recommendations || [])).map((message, idx) => ({
      priority: "medium" as const,
      rank: idx + 1,
      message,
    }));
  }, [result]);

  const priorityCounts = useMemo(() => {
    const tally = { all: rankedRecommendations.length, high: 0, medium: 0, low: 0 };
    for (const item of rankedRecommendations) {
      if (item.priority === "high") tally.high += 1;
      else if (item.priority === "medium") tally.medium += 1;
      else tally.low += 1;
    }
    return tally;
  }, [rankedRecommendations]);

  const filteredRecommendations = useMemo(() => {
    if (priorityFilter === "all") return rankedRecommendations;
    return rankedRecommendations.filter((item) => item.priority === priorityFilter);
  }, [rankedRecommendations, priorityFilter]);

  const crawledPages = useMemo(() => {
    if (Array.isArray(result?.crawled_pages)) return result.crawled_pages;
    return result?.dsa_metrics?.bfs_crawl?.pages || [];
  }, [result]);

  const routePrefixes = useMemo(() => result?.dsa_metrics?.route_prefixes || [], [result]);
  const domTree = result?.dsa_metrics?.dom_tree;

  const audit = async (bypassCache = false) => {
    if (!url.trim()) {
      setError("> ERROR: INPUT_REQUIRED. Please enter a valid URL.");
      return;
    }
    setLoading(true);
    setError("");
    setAi(null);
    setPriorityFilter("all");

    try {
      const auditResult = await analyzeWebsite(url, bypassCache);
      setResult(auditResult);
      window.setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (e: any) {
      setError(e?.message || "> SYSTEM_FAILURE: Unable to complete audit.");
    } finally {
      setLoading(false);
    }
  };

  const runAI = async () => {
    if (!result) {
      setAi({ status: "unavailable", message: "> ERROR: NO_DATA. Run an audit first." });
      return;
    }
    setAiLoading(true);
    setError("");
    setAi(null);

    try {
      const data = await getAIInsights(result);
      setAi(data);
    } catch (e: any) {
      setAi({
        status: "unavailable",
        message: e?.message || "> AI_MODULE_OFFLINE.",
        details: e?.details || undefined,
      });
    } finally {
      setAiLoading(false);
    }
  };

  const copyReport = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("> COPY_FAILED.");
    }
  };

  const filterTabs: { key: PriorityFilter; label: string; count: number }[] = [
    { key: "all", label: "ALL", count: priorityCounts.all },
    { key: "high", label: "CRIT", count: priorityCounts.high },
    { key: "medium", label: "WARN", count: priorityCounts.medium },
    { key: "low", label: "INFO", count: priorityCounts.low },
  ];

  return (
    <main className="min-h-screen font-mono relative z-10 pb-20">
      {/* Top Terminal Header */}
      <header className="border-b border-[#1a3323] bg-[#050505]/90 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-5 py-3 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            <Terminal size={18} className="text-[#00FF41]" />
            <span className="font-bold text-[#00FF41] tracking-widest">WEBAUDIT_OS v4.2.0</span>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-gray-400">
            <span>CPU: <span className="text-[#00FF41]">12%</span></span>
            <span>MEM: <span className="text-[#00FF41]">48%</span></span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 bg-[#00FF41] animate-pulse" /> ONLINE
            </span>
          </div>
        </div>
      </header>

      {/* Hero Terminal */}
      <section className="mx-auto max-w-7xl px-5 pt-16 pb-10 lg:px-8">
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="max-w-3xl">
          <motion.div variants={fadeInUp} className="mb-4 text-[#00FF41] text-sm">
            {bootText}<span className="cursor"></span>
          </motion.div>

          <motion.h1 variants={fadeInUp} className="text-4xl sm:text-6xl font-black text-white tracking-tighter mb-4">
            SYSTEM<span className="text-[#00FF41]">_</span>ANALYSIS
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-gray-400 text-sm sm:text-base max-w-xl leading-relaxed mb-8 border-l-2 border-[#00FF41] pl-4">
            [SYS.LOG] Ready to scan target. Input URL below to initiate full-spectrum SEO, security, and performance diagnostics.
          </motion.p>

          <motion.div variants={fadeInUp}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                audit(false);
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1 terminal-box p-1 flex items-center">
                <span className="text-[#00FF41] pl-3 pr-2">{">"}</span>
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  type="url"
                  required
                  placeholder="https://target-system.com"
                  className="h-10 w-full bg-transparent text-white placeholder-gray-600 outline-none text-sm font-mono"
                />
              </div>
              <button
                disabled={loading}
                className="flex h-12 items-center justify-center gap-2 border border-[#00FF41] bg-[#00FF41]/10 px-6 text-sm font-bold text-[#00FF41] transition hover:bg-[#00FF41] hover:text-black disabled:opacity-50"
              >
                {loading ? (
                  <><Loader2 className="animate-spin" size={16} /> EXECUTING...</>
                ) : (
                  <>RUN_DIAGNOSTICS <ArrowRight size={14} /></>
                )}
              </button>
            </form>
            {error && (
              <div className="mt-4 border border-red-500/50 bg-red-500/10 p-3 text-xs text-red-400">
                {error}
              </div>
            )}
          </motion.div>
        </motion.div>
      </section>

      {/* Loading State */}
      <AnimatePresence>
        {loading && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-auto max-w-7xl px-5 pb-8 lg:px-8"
          >
            <div className="terminal-box p-6 flex flex-col items-center justify-center text-center">
              <div className="mb-4 h-12 w-12 animate-spin rounded-full border-2 border-[#1a3323] border-t-[#00FF41]" />
              <h3 className="text-[#00FF41] font-bold tracking-widest mb-2">SCANNING_TARGET...</h3>
              <p className="text-xs text-gray-500">BFS Crawler active. Analyzing DOM depth. Extracting telemetry.</p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Results Dashboard */}
      <AnimatePresence>
        {result && !loading && (
          <motion.section
            id="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-auto max-w-7xl scroll-mt-24 px-5 lg:px-8"
          >
            {/* Top KPI Row */}
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <DataCard title="OVERALL" value={result.overall_score} icon={Activity} subtext={scoreLabel(result.overall_score)} delay={0.1} />
              <DataCard title="PERFORMANCE" value={result.performance_score} icon={Gauge} subtext={scoreLabel(result.performance_score)} delay={0.2} />
              <DataCard title="SEO" value={result.seo_score} icon={Search} subtext={scoreLabel(result.seo_score)} delay={0.3} />
              <DataCard title="SECURITY" value={result.security_score} icon={Shield} subtext={scoreLabel(result.security_score)} delay={0.4} />
            </div>

            {/* Main Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Left Column (2/3) */}
              <div className="space-y-6 lg:col-span-2">
                {/* Score Breakdown */}
                <Section title="DIAGNOSTIC_TELEMETRY" icon={BarChart3}>
                  <div className="space-y-4">
                    {[
                      ["SEO", result.seo_score],
                      ["TECHNICAL", result.technical_seo_score],
                      ["ACCESSIBILITY", result.accessibility_score],
                      ["PERFORMANCE", result.performance_score],
                      ["SECURITY", result.security_score],
                    ].map(([name, value]: any) => (
                      <div key={name}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-bold text-gray-300">{name}</span>
                          <span className="font-bold text-[#00FF41]">{Math.round(value)}%</span>
                        </div>
                        <div className="h-2 w-full bg-[#1a3323]">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${Math.max(0, Math.min(100, value))}%` }}
                            transition={{ duration: 1, delay: 0.1 }}
                            className={`h-full ${value >= 80 ? 'bg-[#00FF41]' : value >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Section>

                {/* AI Insights */}
                <Section title="AI_ANALYSIS_MODULE" icon={Sparkles}>
                  <div className="mb-4 flex items-center justify-between border border-[#1a3323] bg-[#0a0a0a] p-3">
                    <div>
                      <p className="text-xs font-bold text-white">GENERATE_ACTION_PLAN</p>
                      <p className="text-[10px] text-gray-500">Powered by Groq Node</p>
                    </div>
                    <button onClick={runAI} disabled={aiLoading} className="flex items-center gap-2 border border-[#00FF41] px-3 py-1.5 text-xs font-bold text-[#00FF41] hover:bg-[#00FF41] hover:text-black">
                      {aiLoading ? <><Loader2 className="animate-spin" size={12} /> THINKING...</> : <><Sparkles size={12} /> EXECUTE</>}
                    </button>
                  </div>
                  <AnimatePresence>
                    {ai && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                        {ai.status === "unavailable" ? (
                          <div className="border border-amber-500/50 bg-amber-500/10 p-3 text-xs text-amber-500">
                            {ai.message}
                          </div>
                        ) : ai.insights ? (
                          <>
                            <div className="border border-[#1a3323] p-3 text-xs leading-relaxed text-gray-300">
                              {ai.insights.summary}
                            </div>
                            <div className="space-y-2">
                              {ai.insights.priority_actions?.map((action: any, i: number) => (
                                <div key={i} className="border border-[#1a3323] bg-[#0a0a0a] p-3">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className={`px-1.5 py-0.5 text-[9px] font-bold uppercase ${action.priority === 'high' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : action.priority === 'medium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-[#00FF41]/20 text-[#00FF41] border border-[#00FF41]/30'}`}>
                                      {action.priority}
                                    </span>
                                    <h4 className="text-xs font-bold text-white">{action.issue}</h4>
                                  </div>
                                  <p className="text-[11px] text-gray-400">{action.action}</p>
                                </div>
                              ))}
                            </div>
                          </>
                        ) : null}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Section>
              </div>

              {/* Right Column (1/3) */}
              <div className="space-y-6 lg:col-span-1">
                {/* Actionable Fixes */}
                <Section title="SYSTEM_LOGS" icon={AlertTriangle}>
                  <div className="mb-3 flex flex-wrap gap-1">
                    {filterTabs.map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setPriorityFilter(tab.key)}
                        className={`border px-2 py-1 text-[10px] font-bold transition-colors ${priorityFilter === tab.key ? 'border-[#00FF41] bg-[#00FF41]/10 text-[#00FF41]' : 'border-[#1a3323] text-gray-500 hover:text-gray-300'}`}
                      >
                        {tab.label} [{tab.count}]
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {filteredRecommendations.length > 0 ? (
                      filteredRecommendations.map((item, i) => (
                        <div key={i} className="flex gap-2 border border-[#1a3323] bg-[#0a0a0a] p-2 text-[11px] text-gray-300">
                          <span className={`mt-0.5 h-1.5 w-1.5 shrink-0 ${item.priority === 'high' ? 'bg-red-500' : item.priority === 'medium' ? 'bg-amber-500' : 'bg-[#00FF41]'}`} />
                          {item.message}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-500">No logs found.</p>
                    )}
                  </div>
                </Section>

                {/* Crawler Analytics */}
                <Section title="DSA_METRICS" icon={GitBranch}>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between border-b border-[#1a3323] pb-1">
                      <span className="text-gray-500">PAGES_CRAWLED</span>
                      <span className="font-bold text-[#00FF41]">{crawledPages.length}</span>
                    </div>
                    <div className="flex justify-between border-b border-[#1a3323] pb-1">
                      <span className="text-gray-500">MAX_DOM_DEPTH</span>
                      <span className="font-bold text-[#00FF41]">{domTree?.max_dom_depth || '0'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">TRIE_ROUTES</span>
                      <span className="font-bold text-[#00FF41]">{routePrefixes.length}</span>
                    </div>
                  </div>
                </Section>

                {/* System Actions */}
                <div className="flex gap-2">
                  <button onClick={copyReport} className="flex-1 border border-[#1a3323] bg-[#0a0a0a] py-2 text-xs font-bold text-gray-400 hover:text-white hover:border-gray-600">
                    <Copy size={12} className="inline mr-1" /> COPY_JSON
                  </button>
                  <button onClick={() => audit(true)} className="flex-1 border border-[#1a3323] bg-[#0a0a0a] py-2 text-xs font-bold text-gray-400 hover:text-white hover:border-gray-600">
                    <RefreshCw size={12} className="inline mr-1" /> RE-SCAN
                  </button>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}