"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  ExternalLink,
  Globe,
  Gauge,
  Image as ImageIcon,
  Info,
  Link2,
  Loader2,
  LockKeyhole,
  Menu,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";

import { analyzeWebsite } from "@/lib/api"; // Removed getAIInsights so we can pass the audit_id directly below
import type { AuditResult } from "@/lib/types";

function scoreTone(score: number) {
  if (score >= 90) return "emerald";
  if (score >= 80) return "cyan";
  if (score >= 60) return "amber";
  return "rose";
}

function scoreLabel(score: number) {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Good";
  if (score >= 60) return "Needs work";
  return "Critical";
}

function ScoreRing({
  score,
  title,
  icon: Icon,
  large = false,
}: any) {
  const tone = scoreTone(score);

  const stroke =
    tone === "emerald"
      ? "#34d399"
      : tone === "cyan"
        ? "#22d3ee"
        : tone === "amber"
          ? "#fbbf24"
          : "#fb7185";

  const radius = large ? 72 : 45;
  const size = large ? 190 : 126;
  const center = size / 2;

  const circumference = 2 * Math.PI * radius;

  const offset =
    circumference -
    (Math.max(0, Math.min(100, score)) / 100) *
      circumference;

  return (
    <div
      className={`relative rounded-3xl border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl ${
        large ? "min-h-[320px]" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-cyan-300">
            <Icon size={19} />
          </span>

          <div>
            <p className="text-sm font-semibold text-white">
              {title}
            </p>

            <p className="text-xs text-slate-500">
              {scoreLabel(score)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-center">
        <div className="relative">
          <svg
            width={size}
            height={size}
            className="-rotate-90"
          >
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,.07)"
              strokeWidth={large ? 12 : 9}
            />

            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={stroke}
              strokeWidth={large ? 12 : 9}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>

          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <div className="text-4xl font-black tracking-tight text-white">
                {Math.round(score)}
              </div>

              <div className="text-[11px] uppercase tracking-[.2em] text-slate-500">
                / 100
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
}: any) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>

        <Icon
          size={17}
          className="text-cyan-300"
        />
      </div>

      <div className="mt-3 text-2xl font-bold text-white">
        {value}
      </div>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: any) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 backdrop-blur-xl">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300">
          <Icon size={19} />
        </span>

        <h2 className="text-lg font-bold text-white">
          {title}
        </h2>
      </div>

      {children}
    </section>
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const [result, setResult] =
    useState<AuditResult | null>(null);

  const [error, setError] = useState("");

  const [aiLoading, setAiLoading] =
    useState(false);

  const [ai, setAi] = useState<any>(null);

  const [copied, setCopied] = useState(false);

  const recommendations = useMemo(
    () =>
      Array.from(
        new Set(result?.recommendations || [])
      ),
    [result]
  );

  // ============================================================
  // WEBSITE AUDIT
  // ============================================================

  const audit = async () => {
    if (!url.trim()) {
      setError("Enter a website URL first.");
      return;
    }

    setLoading(true);
    setError("");
    setAi(null);

    try {
      const auditResult =
        await analyzeWebsite(url);

      setResult(auditResult);

      window.setTimeout(() => {
        document
          .getElementById("results")
          ?.scrollIntoView({
            behavior: "smooth",
          });
      }, 100);
    } catch (e: any) {
      setError(
        e?.message ||
          "The audit could not be completed."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // AI INSIGHTS
  // ============================================================

  const runAI = async () => {
    if (!result) {
      setAi({
        status: "unavailable",
        message:
          "Please run a website audit before generating AI insights.",
      });
      return;
    }

    setAiLoading(true);
    setError("");
    setAi(null);

    try {
      // 1. Send the audit data AND the audit_id back to Django
      const res = await fetch("http://127.0.0.1:8000/api/ai-insights/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audit: result,
          audit_id: (result as any).audit_id, // Extract the ID returned from the first API call
        }),
      });

      const data = await res.json();

      // 2. Handle HTTP errors gracefully
      if (!res.ok) {
        throw data;
      }

      // 3. Set the AI state successfully
      setAi(data);

    } catch (e: any) {
      console.error("AI insights error:", e);

      setAi({
        status: "unavailable",
        message:
          e?.message ||
          "Unable to generate AI insights.",
        details:
          e?.details ||
          e?.response?.data?.details ||
          e?.response?.data?.message ||
          null,
      });
    } finally {
      setAiLoading(false);
    }
  };

  // ============================================================
  // COPY REPORT
  // ============================================================

  const copyReport = async () => {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(result, null, 2)
      );

      setCopied(true);

      window.setTimeout(
        () => setCopied(false),
        1600
      );
    } catch {
      setError(
        "Unable to copy the report to your clipboard."
      );
    }
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050812] text-white">

      {/* ======================================================
          BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-[-260px] h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[140px]" />

        <div className="absolute right-[-220px] top-[30%] h-[480px] w-[480px] rounded-full bg-blue-600/10 blur-[130px]" />
      </div>

      {/* ======================================================
          HEADER
      ====================================================== */}

      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#050812]/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

          <a
            href="#"
            className="flex items-center gap-3"
          >
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Globe size={20} />
            </div>

            <div>
              <div className="text-lg font-black tracking-tight">
                WebAudit
                <span className="text-cyan-300">
                  AI
                </span>
              </div>

              <div className="hidden text-[9px] font-semibold uppercase tracking-[.22em] text-slate-500 sm:block">
                Website intelligence
              </div>
            </div>
          </a>

          <nav className="hidden items-center gap-7 text-sm text-slate-400 md:flex">
            <a
              href="#results"
              className="hover:text-white"
            >
              Audit
            </a>

            <a
              href="#capabilities"
              className="hover:text-white"
            >
              Capabilities
            </a>

            <a
              href="#architecture"
              className="hover:text-white"
            >
              Architecture
            </a>
          </nav>

          <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
            Engine online
          </div>
        </div>
      </header>

      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="mx-auto max-w-7xl px-5 pb-16 pt-20 text-center lg:px-8 lg:pt-28">
        <div className="mx-auto max-w-4xl">

          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-xs font-bold text-cyan-300">
            <Sparkles size={14} />
            AI-ready website intelligence platform
          </div>

          <h1 className="text-5xl font-black leading-[1.02] tracking-[-.04em] sm:text-7xl">
            Find what is holding your
            <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
              website back.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
            Scan SEO, technical health,
            accessibility, security and
            performance in one audit. Then
            turn the findings into a prioritized
            improvement plan.
          </p>

          <div className="mx-auto mt-9 max-w-3xl">

            <form
              onSubmit={(e) => {
                e.preventDefault();
                audit();
              }}
              className="rounded-3xl border border-white/10 bg-white/[0.045] p-2 shadow-2xl shadow-cyan-950/30 backdrop-blur-2xl"
            >
              <div className="flex flex-col gap-2 sm:flex-row">

                <div className="relative flex-1">
                  <Globe
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    size={20}
                  />

                  <input
                    value={url}
                    onChange={(e) =>
                      setUrl(e.target.value)
                    }
                    type="url"
                    required
                    placeholder="https://example.com"
                    className="h-14 w-full rounded-2xl bg-black/20 pl-12 pr-4 text-white outline-none ring-0 placeholder:text-slate-600 focus:bg-black/30"
                  />
                </div>

                <button
                  disabled={loading}
                  className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-600 px-7 font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2
                        className="animate-spin"
                        size={19}
                      />
                      Scanning…
                    </>
                  ) : (
                    <>
                      Run full audit
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-3 flex flex-wrap justify-center gap-3 text-[11px] text-slate-500">
              <span>✓ SEO</span>
              <span>✓ Security</span>
              <span>✓ Accessibility</span>
              <span>✓ Performance</span>
              <span>✓ Technical SEO</span>
            </div>

            {error && (
              <div className="mx-auto mt-4 flex max-w-2xl items-center gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/5 p-4 text-left text-sm text-rose-200">
                <AlertCircle size={18} />
                {error}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ======================================================
          LOADING
      ====================================================== */}

      {loading && (
        <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
          <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-8 text-center">

            <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-300">
              <Loader2
                className="animate-spin"
                size={28}
              />
            </div>

            <h2 className="text-xl font-bold">
              Scanning website intelligence…
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Fetching the page, parsing metadata,
              links, headers and technical signals.
            </p>

            <div className="mx-auto mt-6 h-1.5 max-w-xl overflow-hidden rounded-full bg-white/5">
              <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" />
            </div>
          </div>
        </section>
      )}

      {/* ======================================================
          RESULTS
      ====================================================== */}

      {result && (
        <section
          id="results"
          className="mx-auto max-w-7xl scroll-mt-24 space-y-7 px-5 pb-20 lg:px-8"
        >

          {/* Audit header */}

          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:flex-row sm:items-center">

            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-300">
                <Target size={14} />
                Audit complete
              </div>

              <h2 className="mt-2 break-all text-xl font-bold">
                {result.final_url ||
                  result.website}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {result.analyzed_at
                  ? new Date(
                      result.analyzed_at
                    ).toLocaleString()
                  : "Live audit"}{" "}
                · HTTP {result.http_status}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">

              <button
                onClick={copyReport}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold hover:bg-white/10"
              >
                <Copy size={15} />

                {copied
                  ? "Copied"
                  : "Copy JSON"}
              </button>

              <button
                onClick={() =>
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold hover:bg-white/10"
              >
                <RefreshCw size={15} />
                New audit
              </button>
            </div>
          </div>

          {/* Score rings */}

          <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">

            <ScoreRing
              score={result.overall_score}
              title="Overall health"
              icon={Activity}
              large
            />

            <ScoreRing
              score={result.seo_score}
              title="SEO"
              icon={Search}
            />

            <ScoreRing
              score={result.performance_score}
              title="Performance"
              icon={Gauge}
            />

            <ScoreRing
              score={result.security_score}
              title="Security"
              icon={LockKeyhole}
            />
          </div>

          {/* Stats */}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <Stat
              label="Accessibility"
              value={`${Math.round(
                result.accessibility_score
              )}/100`}
              icon={ShieldCheck}
            />

            <Stat
              label="Technical SEO"
              value={`${Math.round(
                result.technical_seo_score
              )}/100`}
              icon={Server}
            />

            <Stat
              label="Images without ALT"
              value={result.images_without_alt}
              icon={ImageIcon}
            />

            <Stat
              label="Total links"
              value={result.link_count}
              icon={Link2}
            />
          </div>

          {/* Snapshot */}

          <div className="grid gap-7 lg:grid-cols-2">

            <Section
              title="Audit snapshot"
              icon={BarChart3}
            >
              <div className="space-y-4">

                {[
                  ["SEO", result.seo_score],
                  [
                    "Technical SEO",
                    result.technical_seo_score,
                  ],
                  [
                    "Accessibility",
                    result.accessibility_score,
                  ],
                  [
                    "Performance",
                    result.performance_score,
                  ],
                  [
                    "Security",
                    result.security_score,
                  ],
                ].map(
                  ([name, value]: any) => (
                    <div key={name}>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-slate-400">
                          {name}
                        </span>

                        <span className="font-bold">
                          {Math.round(value)}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                          style={{
                            width: `${Math.max(
                              0,
                              Math.min(
                                100,
                                value
                              )
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )
                )}
              </div>
            </Section>

            <Section
              title="Page intelligence"
              icon={Info}
            >
              <div className="grid gap-3 sm:grid-cols-2">

                <Stat
                  label="Title length"
                  value={
                    result.advanced_seo
                      ?.title_length ?? "—"
                  }
                  icon={Search}
                />

                <Stat
                  label="Description length"
                  value={
                    result.advanced_seo
                      ?.description_length ??
                    "—"
                  }
                  icon={Info}
                />

                <Stat
                  label="H1 count"
                  value={result.h1_count}
                  icon={Target}
                />

                <Stat
                  label="Headings"
                  value={result.heading_count}
                  icon={Menu}
                />
              </div>
            </Section>
          </div>

          {/* Recommendations */}

          <Section
            title="Priority recommendations"
            icon={AlertCircle}
          >
            {recommendations.length ? (
              <div className="grid gap-3 md:grid-cols-2">

                {recommendations.map(
                  (item, i) => (
                    <div
                      key={`${item}-${i}`}
                      className="flex gap-3 rounded-2xl border border-white/8 bg-black/15 p-4"
                    >
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber-400/10 text-amber-300 text-xs font-bold">
                        {i + 1}
                      </span>

                      <p className="text-sm leading-6 text-slate-300">
                        {item}
                      </p>
                    </div>
                  )
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-5 text-emerald-200">
                <CheckCircle2 />
                No recommendations were generated.
              </div>
            )}
          </Section>

          {/* ==================================================
              AI IMPROVEMENT PLAN
          ================================================== */}

          <Section
            title="AI improvement plan"
            icon={Sparkles}
          >

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.035] p-5 sm:flex-row sm:items-center">

              <div>
                <p className="font-semibold text-white">
                  Turn audit findings into an implementation plan
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Uses your local Ollama model when configured.
                </p>
              </div>

              <button
                onClick={runAI}
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 disabled:opacity-60"
              >
                {aiLoading ? (
                  <>
                    <Loader2
                      className="animate-spin"
                      size={16}
                    />
                    Thinking…
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    Generate AI plan
                  </>
                )}
              </button>
            </div>

            {/* AI response */}

            {ai && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-5">

                {/* AI UNAVAILABLE */}

                {ai.status === "unavailable" ? (
                  <div className="flex gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">

                    <AlertCircle
                      className="mt-0.5 shrink-0 text-amber-300"
                      size={18}
                    />

                    <div className="min-w-0">

                      <p className="font-semibold text-amber-200">
                        AI insights unavailable
                      </p>

                      <p className="mt-1 text-sm leading-6 text-amber-100/70">
                        {ai.message}
                      </p>

                      {ai.details && (
                        <details className="mt-3">
                          <summary className="cursor-pointer text-xs text-amber-200/70">
                            Show technical details
                          </summary>

                          <pre className="mt-2 max-h-[300px] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-black/30 p-3 text-xs leading-5 text-slate-500">
                            {typeof ai.details ===
                            "string"
                              ? ai.details
                              : JSON.stringify(
                                  ai.details,
                                  null,
                                  2
                                )}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>

                ) : ai.status === "success" &&
                  ai.insights ? (

                  /* ==================================================
                      AI SUCCESS
                  ================================================== */

                  <div className="space-y-6">

                    {/* AI metadata */}

                    <div className="flex flex-wrap items-center gap-2">

                      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 size={14} />
                        AI analysis complete
                      </span>

                      {ai.provider && (
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-400">
                          Provider: {ai.provider}
                        </span>
                      )}

                      {ai.model && (
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-400">
                          Model: {ai.model}
                        </span>
                      )}
                    </div>

                    {/* Summary */}

                    <div className="rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.035] p-5">

                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300">
                          <Sparkles size={17} />
                        </span>

                        <h3 className="font-bold text-white">
                          Executive summary
                        </h3>
                      </div>

                      <p className="mt-4 text-sm leading-7 text-slate-300">
                        {ai.insights.summary ||
                          "No summary was provided."}
                      </p>
                    </div>

                    {/* Priority actions */}

                    {Array.isArray(
                      ai.insights.priority_actions
                    ) &&
                      ai.insights.priority_actions.length >
                        0 && (
                        <div>

                          <h3 className="mb-4 flex items-center gap-2 font-bold text-white">
                            <Target
                              size={18}
                              className="text-cyan-300"
                            />
                            Priority actions
                          </h3>

                          <div className="grid gap-4">

                            {ai.insights.priority_actions.map(
                              (
                                action: any,
                                index: number
                              ) => {

                                const priority =
                                  String(
                                    action.priority ||
                                      "medium"
                                  ).toLowerCase();

                                const priorityClass =
                                  priority ===
                                  "high"
                                    ? "border-rose-400/20 bg-rose-400/5"
                                    : priority ===
                                        "medium"
                                      ? "border-amber-400/20 bg-amber-400/5"
                                      : "border-cyan-400/20 bg-cyan-400/5";

                                const badgeClass =
                                  priority ===
                                  "high"
                                    ? "bg-rose-400/10 text-rose-300"
                                    : priority ===
                                        "medium"
                                      ? "bg-amber-400/10 text-amber-300"
                                      : "bg-cyan-400/10 text-cyan-300";

                                return (
                                  <div
                                    key={`${action.issue}-${index}`}
                                    className={`rounded-2xl border p-5 ${priorityClass}`}
                                  >

                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">

                                      <div className="flex items-center gap-3">

                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/5 text-sm font-bold text-white">
                                          {index + 1}
                                        </span>

                                        <span
                                          className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${badgeClass}`}
                                        >
                                          {priority}
                                        </span>
                                      </div>

                                      <div className="flex-1">

                                        <h4 className="font-bold text-white">
                                          {action.issue ||
                                            "Website issue"}
                                        </h4>

                                        {action.why_it_matters && (
                                          <div className="mt-3">
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                              Why it matters
                                            </p>

                                            <p className="mt-1 text-sm leading-6 text-slate-300">
                                              {
                                                action.why_it_matters
                                              }
                                            </p>
                                          </div>
                                        )}

                                        {action.action && (
                                          <div className="mt-3">
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                              Recommended action
                                            </p>

                                            <p className="mt-1 text-sm leading-6 text-slate-300">
                                              {action.action}
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              }
                            )}
                          </div>
                        </div>
                      )}

                    {/* Explanations */}

                    <div className="grid gap-4 md:grid-cols-2">

                      {[
                        [
                          "SEO explanation",
                          ai.insights.seo_explanation,
                          Search,
                        ],
                        [
                          "Technical SEO",
                          ai.insights.technical_explanation,
                          Server,
                        ],
                        [
                          "Performance",
                          ai.insights.performance_explanation,
                          Gauge,
                        ],
                        [
                          "Accessibility",
                          ai.insights.accessibility_explanation,
                          ShieldCheck,
                        ],
                        [
                          "Security",
                          ai.insights.security_explanation,
                          LockKeyhole,
                        ],
                      ].map(
                        ([
                          title,
                          text,
                          Icon,
                        ]: any) => (
                          <div
                            key={title}
                            className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"
                          >

                            <div className="flex items-center gap-3">

                              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 text-cyan-300">
                                <Icon size={17} />
                              </span>

                              <h3 className="font-bold text-white">
                                {title}
                              </h3>
                            </div>

                            <p className="mt-4 text-sm leading-7 text-slate-400">
                              {text ||
                                "No additional explanation was provided."}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                ) : (

                  /* ==================================================
                      UNKNOWN AI RESPONSE
                  ================================================== */

                  <div>
                    <p className="text-sm text-slate-300">
                      AI returned an unexpected response.
                    </p>

                    <pre className="mt-4 max-h-[400px] overflow-auto whitespace-pre-wrap text-xs leading-6 text-slate-500">
                      {JSON.stringify(
                        ai,
                        null,
                        2
                      )}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </Section>

          {/* ==================================================
              CRAWL & INDEXING
          ================================================== */}

          <div className="grid gap-7 lg:grid-cols-2">

            <Section
              title="Crawl & indexing"
              icon={Globe}
            >
              <div className="space-y-3">

                {[
                  [
                    "Robots.txt",
                    result.robots_txt?.exists
                      ? "Found"
                      : "Missing",
                  ],
                  [
                    "Sitemap",
                    result.sitemap?.exists
                      ? "Found"
                      : "Missing",
                  ],
                  [
                    "Favicon",
                    result.favicon?.exists
                      ? "Found"
                      : "Missing",
                  ],
                  [
                    "Canonical",
                    result.advanced_seo
                      ?.canonical_url
                      ? "Present"
                      : "Missing",
                  ],
                  [
                    "Viewport",
                    result.advanced_seo
                      ?.viewport
                      ? "Present"
                      : "Missing",
                  ],
                ].map(([a, b]) => (
                  <div
                    key={a}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4"
                  >
                    <span className="text-sm text-slate-400">
                      {a}
                    </span>

                    <span className="text-sm font-semibold">
                      {b}
                    </span>
                  </div>
                ))}
              </div>
            </Section>

            <Section
              title="Social & structured data"
              icon={ExternalLink}
            >
              <div className="space-y-3">

                {[
                  [
                    "Open Graph title",
                    result.advanced_seo
                      ?.open_graph?.title
                      ? "Present"
                      : "Missing",
                  ],
                  [
                    "Open Graph description",
                    result.advanced_seo
                      ?.open_graph?.description
                      ? "Present"
                      : "Missing",
                  ],
                  [
                    "Open Graph image",
                    result.advanced_seo
                      ?.open_graph?.image
                      ? "Present"
                      : "Missing",
                  ],
                  [
                    "Structured data",
                    result.structured_data
                      ?.exists
                      ? "Detected"
                      : "Not detected",
                  ],
                  [
                    "Language",
                    result.language
                      ?.language ||
                      result.language?.value ||
                      "Unknown",
                  ],
                ].map(([a, b]) => (
                  <div
                    key={a}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4"
                  >
                    <span className="text-sm text-slate-400">
                      {a}
                    </span>

                    <span className="text-sm font-semibold">
                      {b}
                    </span>
                  </div>
                ))}
              </div>
            </Section>
          </div>

          {/* ==================================================
              TECHNICAL DATA
          ================================================== */}

          <Section
            title="Detailed technical data"
            icon={Cpu}
          >
            <details className="group">

              <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4 text-sm font-semibold">
                <span>
                  Show raw audit modules
                </span>

                <ChevronDown className="transition group-open:rotate-180" />
              </summary>

              <pre className="mt-4 max-h-[520px] overflow-auto rounded-2xl bg-black/30 p-5 text-xs leading-6 text-slate-400">
                {JSON.stringify(
                  {
                    advanced_seo:
                      result.advanced_seo,

                    robots_meta:
                      result.robots_meta,

                    link_analysis:
                      result.link_analysis,

                    broken_links:
                      result.broken_links,

                    nofollow_links:
                      result.nofollow_links,

                    mobile_readiness:
                      result.mobile_readiness,

                    structured_data:
                      result.structured_data,

                    security_headers:
                      result.security_headers,

                    performance_details:
                      result.performance_details,
                  },
                  null,
                  2
                )}
              </pre>
            </details>
          </Section>
        </section>
      )}

      {/* ======================================================
          CAPABILITIES
      ====================================================== */}

      <section
        id="capabilities"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-8"
      >
        <div className="max-w-2xl">

          <p className="text-xs font-bold uppercase tracking-[.22em] text-cyan-300">
            Built for depth
          </p>

          <h2 className="mt-3 text-4xl font-black tracking-tight">
            One scanner. Multiple disciplines.
          </h2>

          <p className="mt-4 leading-7 text-slate-500">
            A deterministic audit engine gives you
            repeatable measurements; the optional
            AI layer turns those measurements into
            understandable action plans.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">

          {[
            [
              "SEO intelligence",
              Search,
              "Titles, descriptions, headings, canonicals, Open Graph, robots and sitemap signals.",
            ],
            [
              "Performance",
              Zap,
              "Response and page-size signals plus content and implementation recommendations.",
            ],
            [
              "Accessibility",
              ShieldCheck,
              "Image alternative text and structural accessibility signals.",
            ],
            [
              "Security",
              LockKeyhole,
              "HTTPS and security response headers with prioritized findings.",
            ],
            [
              "Technical health",
              Server,
              "Favicon, language, structured data, mobile readiness and crawlability.",
            ],
            [
              "AI recommendations",
              Sparkles,
              "Optional local Ollama analysis grounded in the actual audit output.",
            ],
          ].map(
            ([title, Icon, desc]: any) => (
              <div
                key={title}
                className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 transition hover:-translate-y-1 hover:border-cyan-400/20"
              >
                <Icon
                  className="text-cyan-300"
                  size={22}
                />

                <h3 className="mt-5 font-bold">
                  {title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {desc}
                </p>
              </div>
            )
          )}
        </div>
      </section>

      {/* ======================================================
          ARCHITECTURE
      ====================================================== */}

      <section
        id="architecture"
        className="border-y border-white/5 bg-white/[0.015]"
      >
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">

          <div className="text-center">

            <p className="text-xs font-bold uppercase tracking-[.22em] text-cyan-300">
              Architecture
            </p>

            <h2 className="mt-3 text-4xl font-black">
              Deterministic core + local AI
            </h2>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-3">

            {[
              [
                "01",
                "Next.js",
                "Fast responsive interface and visual reporting.",
              ],
              [
                "02",
                "Django",
                "Fetches pages and executes repeatable audit rules.",
              ],
              [
                "03",
                "Ollama",
                "Optional local model for explanations and action plans.",
              ],
            ].map(([n, t, d]) => (
              <div
                key={n}
                className="rounded-3xl border border-white/10 bg-black/20 p-7"
              >
                <div className="text-xs font-mono text-cyan-300">
                  {n}
                </div>

                <h3 className="mt-4 text-xl font-bold">
                  {t}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================
          FOOTER
      ====================================================== */}

      <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-10 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <span>
          WebAuditAI · Website Intelligence Platform
        </span>

        <span>
          Local-first AI architecture
        </span>
      </footer>
    </main>
  );
}