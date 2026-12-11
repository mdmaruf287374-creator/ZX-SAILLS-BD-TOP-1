"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CandlestickChart,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  GraduationCap,
  Layers,
  LayoutGrid,
  PlayCircle,
  Rocket,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Wrench,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { CategoryIcon } from "@/components/CategoryIcon";
import { LessonCard, type LessonSummary } from "@/components/LessonCard";
import type { SkillToolItem } from "@/components/ToolsHubView";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { RiskCalculatorModal } from "@/components/RiskCalculatorModal";
import { CandleDiagramSvg } from "@/components/CandleDiagramSvg";
import { CANDLESTICK_PATTERNS } from "@/lib/candlesticks-data";
import { accentClasses, buildWhatsAppUrl, formatNum } from "@/lib/format";
import { SKILL_GROUPS, getCategoryText, tr } from "@/lib/i18n";
import { useTranslateMap } from "@/lib/useTranslate";

interface CategoryItem {
  id: number;
  slug: string;
  skillGroup?: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  iconName: string;
  accentColor: string;
  coverImage: string;
  mediaFormat: string;
  isFeatured: boolean;
  lessonCount: number;
  toolCount: number;
  completedCount: number;
}

const PREVIEW_CANDLE_IDS = [
  "hammer",
  "bullish-engulfing",
  "morning-star",
  "order-block",
];

export default function HomePage() {
  const { user, stats, settings, lang } = useApp();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [activeGroup, setActiveGroup] = useState<string>("ALL");
  const [featuredCharts, setFeaturedCharts] = useState<LessonSummary[]>([]);
  const [skillHighlights, setSkillHighlights] = useState<LessonSummary[]>([]);
  const [topTools, setTopTools] = useState<SkillToolItem[]>([]);
  const [totalCharts, setTotalCharts] = useState<number>(150);
  const [totalTools, setTotalTools] = useState<number>(99);
  const [loading, setLoading] = useState(true);
  const [calcOpen, setCalcOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/categories", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/lessons?categorySlug=trading-charts&limit=6", {
        cache: "no-store",
      }).then((r) => r.json()),
      fetch("/api/lessons?categorySlug=video-editing&limit=1", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/lessons?categorySlug=excel-data&limit=1", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/lessons?categorySlug=ui-ux-design&limit=1", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/lessons?categorySlug=python-coding&limit=1", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/lessons?categorySlug=ai-tools&limit=1", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/lessons?categorySlug=cybersecurity&limit=1", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/tools?essential=true", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([catRes, chartRes, vidRes, xlsRes, uiRes, pyRes, aiRes, secRes, toolsRes]) => {
        if (!active) return;
        setCategories(catRes.categories ?? []);
        if (catRes.totalTools) setTotalTools(catRes.totalTools);
        setFeaturedCharts(chartRes.lessons ?? []);
        if (chartRes.pagination?.total) setTotalCharts(chartRes.pagination.total);
        setSkillHighlights([
          ...(vidRes.lessons ?? []).slice(0, 1),
          ...(xlsRes.lessons ?? []).slice(0, 1),
          ...(uiRes.lessons ?? []).slice(0, 1),
          ...(pyRes.lessons ?? []).slice(0, 1),
          ...(aiRes.lessons ?? []).slice(0, 1),
          ...(secRes.lessons ?? []).slice(0, 1),
        ]);
        const seen = new Set<string>();
        const picked: SkillToolItem[] = [];
        for (const t of (toolsRes.tools ?? []) as SkillToolItem[]) {
          if (!seen.has(t.categorySlug)) {
            seen.add(t.categorySlug);
            picked.push(t);
          }
          if (picked.length >= 6) break;
        }
        setTopTools(picked);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const { tx: txTool } = useTranslateMap(
    topTools.flatMap((t) => [t.taglineBn, ...(t.capabilitiesJson ?? []).slice(0, 2)]),
    lang
  );

  const coreSkills = useMemo(
    () => categories.filter((c) => c.slug !== "tools-and-apps"),
    [categories]
  );

  const visibleSkills = useMemo(() => {
    if (activeGroup === "ALL") return coreSkills;
    return coreSkills.filter((c) => c.skillGroup === activeGroup);
  }, [coreSkills, activeGroup]);

  const totalSkillsCount = coreSkills.length || 20;
  const totalLessonsCount =
    coreSkills.reduce((a, b) => a + b.lessonCount, 0) || 340;
  const progressPct =
    stats.totalLessons > 0
      ? Math.min(100, Math.round((stats.completedLessons / stats.totalLessons) * 100))
      : 0;

  const waNumber = settings.supportWhatsapp || "01609217774";
  const waHref = buildWhatsAppUrl(
    waNumber,
    lang === "en"
      ? "Hello! I am from ZX SKILLS BD. I would like guidance to start learning."
      : "আসসালামু আলাইকুম! আমি ZX SKILLS BD থেকে যোগাযোগ করছি। শেখার বিষয়ে একটু গাইডলাইন ও সহায়তা চাই।"
  );

  const previewCandles = PREVIEW_CANDLE_IDS.map((id) =>
    CANDLESTICK_PATTERNS.find((p) => p.id === id)
  ).filter((x): x is NonNullable<typeof x> => Boolean(x));

  const candleGroupCards = [
    {
      group: "SINGLE",
      count: 12,
      bn: "সিঙ্গেল ক্যান্ডেল",
      en: "Single Candle",
      subBn: "হ্যামার, ডোজি, শুটিং স্টার, মারুবোজু",
      subEn: "Hammer, Doji, Shooting Star",
      badge: "1",
      grad: "from-emerald-500 to-teal-600",
    },
    {
      group: "DOUBLE",
      count: 8,
      bn: "ডাবল ক্যান্ডেল",
      en: "Double Candle",
      subBn: "এনগালফিং, হারামি, টুইজার, পিয়ার্সিং",
      subEn: "Engulfing, Harami, Tweezer",
      badge: "2",
      grad: "from-sky-500 to-indigo-600",
    },
    {
      group: "TRIPLE",
      count: 6,
      bn: "ট্রিপল ক্যান্ডেল",
      en: "Triple Candle",
      subBn: "মর্নিং/ইভনিং স্টার, ৩ সোলজার্স",
      subEn: "Morning/Evening Star, 3 Soldiers",
      badge: "3",
      grad: "from-amber-500 to-orange-600",
    },
    {
      group: "MULTI",
      count: 6,
      bn: "মাল্টি ও SMC",
      en: "Multi & SMC",
      subBn: "ডাবল বটম/টপ, OB, FVG, সুইপ",
      subEn: "W/M Pattern, OB, FVG, Sweep",
      badge: "4+",
      grad: "from-violet-500 to-purple-700",
    },
  ];

  return (
    <div className="space-y-7">
      {/* 1. PREMIUM HERO SHOWCASE (FIRST IMPRESSION) */}
      <section
        aria-label="Hero Banner"
        className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#051017] via-[#063B32] to-[#081220] text-white shadow-2xl shadow-emerald-950/20 border border-emerald-400/20"
      >
        <div className="absolute -top-28 -left-20 w-80 h-80 rounded-full bg-emerald-500/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-28 right-8 w-96 h-96 rounded-full bg-teal-400/20 blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-1/3 w-52 h-52 rounded-full bg-amber-400/12 blur-3xl pointer-events-none" />
        <div className="absolute inset-0 hero-grid-pattern opacity-45 pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-6 p-5 sm:p-8 lg:p-10">
          <div className="md:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-emerald-200 text-[11.5px] font-bold backdrop-blur">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                {tr(
                  lang,
                  "২০টি আধুনিক স্কিল • ১০০% ফ্রি একাডেমি",
                  "20 Modern Skills • 100% Free Academy"
                )}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-[11px] font-bold">
                {tr(lang, "প্রতি ক্লাসে ৩টি ভিডিও", "3 Videos / Lesson")}
              </span>
            </div>

            <h1 className="text-[26px] sm:text-4xl lg:text-[40px] font-bold leading-[1.2] tracking-tight">
              {user ? (
                lang === "en" ? (
                  <>
                    Welcome, {user.name.split(" ")[0]}! Master{" "}
                    <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                      20 In-Demand Skills
                    </span>{" "}
                    &amp; Real Charts
                  </>
                ) : (
                  <>
                    স্বাগতম, {user.name.split(" ")[0]}! শিখুন{" "}
                    <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                      ২০টি আধুনিক স্কিল
                    </span>{" "}
                    ও রিয়েল চার্ট
                  </>
                )
              ) : lang === "en" ? (
                <>
                  Learn{" "}
                  <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                    20 Future-Ready Skills
                  </span>{" "}
                  &amp; Real Trading Charts — Free
                </>
              ) : (
                <>
                  আধুনিক যুগের{" "}
                  <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                    ২০টি সেরা স্কিল
                  </span>{" "}
                  ও রিয়েল ট্রেডিং চার্ট শিখুন ফ্রিতে
                </>
              )}
            </h1>

            <p className="text-sm sm:text-[15px] text-slate-200/90 leading-relaxed max-w-xl">
              {tr(
                lang,
                "ট্রেডিং চার্ট, ক্যান্ডেল গাইড, ডিজাইন, ভিডিও এডিটিং, AI, এক্সেল, UI/UX, SEO, পাইথন, মোশন গ্রাফিক্স, ফটোগ্রাফি, সাইবার সিকিউরিটি ও ফাইন্যান্স — প্রতিটি ক্লাসে ৩টি করে পরিষ্কার ভিডিও, ভয়েস গাইড এবং ৯৯টি দরকারি অ্যাপ ও ওয়েবসাইট!",
                "Trading charts, candlestick guide, design, video editing, AI, Excel, UI/UX, SEO, Python, motion graphics, photography, cybersecurity & finance — with 3 curated videos per lesson, voice guides & 99 essential apps!"
              )}
            </p>

            {user && stats.completedLessons > 0 && (
              <div className="bg-white/8 border border-white/15 rounded-2xl p-3.5 max-w-md backdrop-blur-xs">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-emerald-100">
                    {tr(lang, "আপনার শেখার অগ্রগতি", "Your Learning Progress")}
                  </span>
                  <span className="font-bold text-amber-300">
                    {formatNum(stats.completedLessons, lang)} /{" "}
                    {formatNum(stats.totalLessons || totalLessonsCount, lang)} (
                    {formatNum(progressPct, lang)}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all duration-500"
                    style={{ width: `${Math.max(4, progressPct)}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/skills"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-300 hover:to-amber-200 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 transition active:scale-[0.98]"
              >
                <GraduationCap className="w-4 h-4" />
                <span>{tr(lang, "২০টি স্কিল দেখুন", "Explore 20 Skills")}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/charts"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-100 font-bold text-sm backdrop-blur transition"
              >
                <CandlestickChart className="w-4 h-4 text-emerald-300" />
                <span>{tr(lang, "১৫০টি রিয়েল চার্ট", "150 Real Charts")}</span>
              </Link>

              {!user && (
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-sm backdrop-blur transition"
                >
                  <UserPlus className="w-4 h-4 text-amber-300" />
                  <span>{tr(lang, "ফ্রি একাউন্ট", "Join Free")}</span>
                </Link>
              )}
            </div>

            {/* 4 Live Glass Metrics */}
            <div className="grid grid-cols-4 gap-2 pt-2 max-w-lg">
              {[
                { val: `${formatNum(totalSkillsCount, lang)}`, lbl: tr(lang, "আধুনিক স্কিল", "Skills") },
                { val: `${formatNum(totalLessonsCount, lang)}+`, lbl: tr(lang, "ভিডিও ক্লাস", "Lessons") },
                { val: `${formatNum(totalCharts, lang)}`, lbl: tr(lang, "রিয়েল চার্ট", "Charts") },
                { val: `${formatNum(totalTools, lang)}`, lbl: tr(lang, "অ্যাপ ও সাইট", "Tools") },
              ].map((s, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-white/[0.07] border border-white/12 px-2 py-2.5 text-center backdrop-blur-xs"
                >
                  <p className="text-sm sm:text-lg font-brand font-extrabold text-white leading-tight">
                    {s.val}
                  </p>
                  <p className="text-[10px] text-emerald-200/85 font-medium mt-0.5 truncate">
                    {s.lbl}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Framed Premium Visual */}
          <figure className="md:col-span-5">
            <div className="relative rounded-3xl p-2 bg-gradient-to-br from-emerald-400/35 via-white/10 to-amber-300/25 shadow-2xl">
              <div className="relative rounded-2xl overflow-hidden bg-[#0A1420] aspect-[16/11]">
                <img
                  src="/images/hero-trading.png"
                  alt="ZX SKILLS BD Premium Learning Platform"
                  className="w-full h-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-transparent p-4 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-brand font-extrabold text-emerald-300 tracking-wide">
                      ZX SKILLS BD
                    </p>
                    <p className="text-xs font-semibold text-white">
                      {tr(
                        lang,
                        "১,০২০+ ভিডিও • বাংলা ও ইংরেজি",
                        "1,020+ Videos • Bangla & English"
                      )}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950 text-[10.5px] font-extrabold shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    FREE
                  </span>
                </figcaption>
              </div>
            </div>
          </figure>
        </div>
      </section>

      {/* 2. QUICK-LAUNCH SUPER-APP DOCK */}
      <nav
        aria-label="Quick Actions"
        className="grid grid-cols-3 sm:grid-cols-6 gap-2.5"
      >
        <Link
          href="/skills"
          className="app-card app-card-hover p-3 flex flex-col items-center text-center gap-1.5"
        >
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center shadow-sm">
            <LayoutGrid className="w-5 h-5" />
          </span>
          <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
            {tr(lang, "২০টি স্কিল", "20 Skills")}
          </span>
        </Link>

        <Link
          href="/charts"
          className="app-card app-card-hover p-3 flex flex-col items-center text-center gap-1.5"
        >
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
            <CandlestickChart className="w-5 h-5" />
          </span>
          <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
            {tr(lang, "রিয়েল চার্ট", "Real Charts")}
          </span>
        </Link>

        <Link
          href="/candlesticks"
          className="app-card app-card-hover p-3 flex flex-col items-center text-center gap-1.5"
        >
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-sm">
            <Layers className="w-5 h-5" />
          </span>
          <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
            {tr(lang, "ক্যান্ডেল গাইড", "Candles")}
          </span>
        </Link>

        <Link
          href="/tools"
          className="app-card app-card-hover p-3 flex flex-col items-center text-center gap-1.5"
        >
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 text-white flex items-center justify-center shadow-sm">
            <Wrench className="w-5 h-5" />
          </span>
          <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
            {tr(lang, "৯৯টি অ্যাপ/সাইট", "99 Tools")}
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setCalcOpen(true)}
          className="app-card app-card-hover p-3 flex flex-col items-center text-center gap-1.5"
        >
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-sm">
            <Calculator className="w-5 h-5" />
          </span>
          <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
            {tr(lang, "রিস্ক টুল", "Risk Calc")}
          </span>
        </button>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="app-card app-card-hover p-3 flex flex-col items-center text-center gap-1.5"
        >
          <span className="w-11 h-11 rounded-2xl bg-[#25D366] text-white flex items-center justify-center shadow-sm">
            <WhatsAppIcon className="w-5 h-5" />
          </span>
          <span className="text-[11.5px] font-bold text-slate-800 leading-tight">
            {tr(lang, "হেল্প সাপোর্ট", "Live Help")}
          </span>
        </a>
      </nav>

      {/* 3. ALL 20 MODERN SKILLS ACADEMY (WITH CLEAN CATEGORY FILTER TABS!) */}
      <section className="app-card p-4 sm:p-6 space-y-4 bg-gradient-to-br from-white via-white to-emerald-50/25">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
              <Rocket className="w-3 h-3" />
              {tr(
                lang,
                `মোট ${formatNum(totalSkillsCount, lang)}টি আধুনিক ও কাজের স্কিল`,
                `${totalSkillsCount} High-Demand Modern Skills`
              )}
            </span>
            <h2 className="text-lg sm:text-2xl font-bold text-slate-900 mt-1.5">
              {tr(
                lang,
                "পছন্দের স্কিল বেছে নিয়ে আজই শেখা শুরু করুন",
                "Choose Any Skill & Start Learning Free"
              )}
            </h2>
            <p className="text-xs text-slate-500">
              {tr(
                lang,
                "প্রতিটি স্কিলে রয়েছে ১০+ ক্লাস, প্রতি ক্লাসে ৩টি করে ভিডিও, রোডম্যাপ ও প্রয়োজনীয় অ্যাপ/ওয়েবসাইট",
                "Every skill includes 10+ lessons, 3 videos per lesson, full roadmap & essential apps/websites"
              )}
            </p>
          </div>
          <Link
            href="/skills"
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap transition self-start sm:self-auto"
          >
            <span>{tr(lang, "বিস্তারিত সব স্কিল", "Full Directory")}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Clean Filter Tabs so 20 Skills Stay Super Organized */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {SKILL_GROUPS.map((g) => {
            const cnt =
              g.key === "ALL"
                ? coreSkills.length || 20
                : coreSkills.filter((c) => c.skillGroup === g.key).length;
            return (
              <button
                key={g.key}
                type="button"
                onClick={() => setActiveGroup(g.key)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                  activeGroup === g.key
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {lang === "en" ? g.en : g.bn}
                {g.key !== "ALL" && cnt > 0 ? ` (${formatNum(cnt, lang)})` : ""}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="h-40 rounded-2xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {visibleSkills.map((cat) => {
              const ac = accentClasses(cat.accentColor);
              const cText = getCategoryText(cat, lang);
              const num = coreSkills.findIndex((x) => x.id === cat.id) + 1;
              const targetHref =
                cat.slug === "trading-charts"
                  ? "/charts"
                  : `/skills/${cat.slug}`;
              return (
                <article key={cat.id}>
                  <Link
                    href={targetHref}
                    className={`bg-white border border-slate-200/90 rounded-2xl app-card-hover overflow-hidden flex flex-col h-full group ${
                      cat.isFeatured ? "ring-2 ring-emerald-500/70" : ""
                    }`}
                  >
                    <div className="relative h-22 bg-slate-900 overflow-hidden">
                      <img
                        src={cat.coverImage}
                        alt={cText.title}
                        loading="lazy"
                        className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-slate-950/80 text-emerald-300 text-[9.5px] font-brand font-extrabold backdrop-blur">
                        #{formatNum(num, lang)}
                      </span>
                      <div
                        className={`absolute bottom-2 left-2.5 w-8 h-8 rounded-xl bg-gradient-to-br ${ac.gradient} text-white flex items-center justify-center shadow-md ring-2 ring-white/25`}
                      >
                        <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="p-3 flex-1 flex flex-col justify-between gap-1.5">
                      <span className="self-start inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[9px] font-extrabold uppercase tracking-wide">
                        {tr(lang, "শুরু করুন", "Start Here")}
                      </span>
                      <h3 className="text-[12.5px] sm:text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
                        {cText.title}
                      </h3>
                      <p className="text-[10.5px] font-semibold text-slate-500 truncate">
                        {cat.isFeatured
                          ? tr(
                              lang,
                              `${formatNum(cat.lessonCount, lang)}টি রিয়েল চার্ট`,
                              `${cat.lessonCount} Real Charts`
                            )
                          : tr(
                              lang,
                              `${formatNum(cat.lessonCount, lang)} ক্লাস • ${formatNum(cat.lessonCount * 3, lang)} ভিডিও`,
                              `${cat.lessonCount} Lessons • ${cat.lessonCount * 3} Videos`
                            )}
                      </p>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        {/* Special Apps & Websites Hub Banner */}
        <Link
          href="/tools"
          className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#06131B] via-[#064E3B] to-teal-900 text-white shadow-md hover:shadow-lg transition group"
        >
          <div className="absolute inset-0 hero-grid-pattern opacity-35 pointer-events-none" />
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-400 text-slate-950 flex items-center justify-center shrink-0 shadow-md">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">
                  {tr(lang, "স্পেশাল টুলবক্স", "COMPLETE TOOLBOX")}
                </span>
                <span className="text-xs text-emerald-300 font-semibold">
                  {tr(
                    lang,
                    `${formatNum(totalTools, lang)}টি অ্যাপ ও ওয়েবসাইট (সব ২০টি স্কিলের জন্য)`,
                    `${totalTools} Apps & Websites (For All 20 Skills)`
                  )}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold mt-0.5">
                {tr(
                  lang,
                  "প্রয়োজনীয় অ্যাপ ও ওয়েবসাইট হাব — পূর্ণ পরিচয় ও ডাউনলোড",
                  "Essential Apps & Websites Hub — Full Identity & Downloads"
                )}
              </h3>
            </div>
          </div>
          <span className="relative z-10 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold shrink-0 self-start sm:self-auto group-hover:bg-emerald-50">
            {tr(
              lang,
              `সব ${formatNum(totalTools, lang)}টি দেখুন`,
              `View All ${totalTools}`
            )}
            <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </section>

      {/* 4. CANDLESTICK PATTERN ENCYCLOPEDIA (Single / Double / Triple / Multi) */}
      <section className="app-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold">
              <BookOpen className="w-3 h-3" />
              {tr(lang, "৩২টি ক্যান্ডেলস্টিক এনসাইক্লোপিডিয়া", "32-Pattern Candlestick Guide")}
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1.5">
              {tr(
                lang,
                "সিঙ্গেল, ডাবল ও ট্রিপল ক্যান্ডেল — কোনটি দিয়ে কী হয়?",
                "Single, Double & Triple Candles — What Each One Means"
              )}
            </h2>
          </div>
          <Link
            href="/candlesticks"
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold whitespace-nowrap transition self-start sm:self-auto"
          >
            <span>{tr(lang, "সব ৩২টি ক্যান্ডেল", "All 32 Patterns")}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {candleGroupCards.map((c) => (
            <Link
              key={c.group}
              href={`/candlesticks?group=${c.group}`}
              className="group p-3.5 rounded-2xl bg-slate-50 hover:bg-white border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition flex items-start gap-3"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.grad} text-white font-brand font-extrabold text-sm flex items-center justify-center shrink-0`}
              >
                {c.badge}
              </div>
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate group-hover:text-emerald-700">
                  {lang === "en" ? c.en : c.bn}
                </h3>
                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                  {lang === "en" ? c.subEn : c.subBn}
                </p>
                <span className="inline-block text-[10px] font-bold text-emerald-700 mt-1">
                  {formatNum(c.count, lang)} {tr(lang, "টি প্যাটার্ন →", "patterns →")}
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {previewCandles.map((pat) => (
            <Link
              key={pat.id}
              href={`/candlesticks?group=${pat.group}`}
              className="rounded-2xl overflow-hidden border border-slate-200/90 bg-white hover:border-emerald-400 transition group"
            >
              <div className="aspect-[16/9] bg-[#0B1220]">
                <CandleDiagramSvg pattern={pat} lang={lang} />
              </div>
              <div className="p-2.5">
                <p className="text-xs font-bold text-slate-900 truncate group-hover:text-emerald-700">
                  {lang === "en" ? pat.nameEn : pat.nameBn}
                </p>
                <p className="text-[10.5px] text-slate-500 line-clamp-1 mt-0.5">
                  {lang === "en" ? pat.whatItDoesEn : pat.whatItDoesBn}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. POPULAR MULTI-VIDEO SKILL CLASSES (6 Cards) */}
      {skillHighlights.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-xs">
                <PlayCircle className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  {tr(
                    lang,
                    "জনপ্রিয় মাল্টি-ভিডিও ক্লাস (প্রতিটিতে ৩টি ভিডিও)",
                    "Featured Multi-Video Classes (3 Videos Each)"
                  )}
                </h2>
                <p className="text-xs text-slate-500">
                  {tr(
                    lang,
                    "সহজে বোঝার জন্য প্রতিটি ক্লাসেই রয়েছে ৩টি বাছাইকৃত ভিডিও + ভয়েস স্লাইড",
                    "Every lesson includes 3 curated video tutorials + narrated visual slides"
                  )}
                </p>
              </div>
            </div>
            <Link
              href="/skills"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 whitespace-nowrap"
            >
              <span>{tr(lang, "সব স্কিল", "All Skills")}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {skillHighlights.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))}
          </div>
        </section>
      )}

      {/* 6. FLAGSHIP REAL MARKET TRADING CHARTS */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <CandlestickChart className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {tr(
                  lang,
                  "রিয়েল মার্কেট ট্রেডিং চার্ট এনালাইসিস",
                  "Real Market Trading Chart Analysis"
                )}
              </h2>
              <p className="text-xs text-slate-500">
                {tr(
                  lang,
                  "BTC, গোল্ড (XAU), ফরেক্স ও ইনডেক্সের আসল চার্ট + প্র্যাকটিস মোড + ৩টি ভিডিও",
                  "BTC, Gold (XAU), Forex & Index real charts + practice mode + 3 videos"
                )}
              </p>
            </div>
          </div>
          <Link
            href="/charts"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold whitespace-nowrap transition"
          >
            <span>
              {tr(lang, `সব ${formatNum(totalCharts, lang)}টি`, `All ${totalCharts}`)}
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {featuredCharts.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </div>
      </section>

      {/* 7. ESSENTIAL APPS & WEBSITES PREVIEW */}
      {topTools.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {tr(
                  lang,
                  "সবচেয়ে জরুরি অ্যাপ ও ওয়েবসাইট (পরিচয়সহ)",
                  "Top Essential Apps & Websites (With Details)"
                )}
              </h2>
              <p className="text-xs text-slate-500">
                {tr(
                  lang,
                  "প্রতিটি টুলের কাজ কী এবং কী কী করানো যায় তা দেখে সরাসরি ডাউনলোড করুন",
                  "See what each app/website does and download or visit directly"
                )}
              </p>
            </div>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 whitespace-nowrap"
            >
              <span>
                {tr(lang, `সব ${formatNum(totalTools, lang)}টি`, `All ${totalTools}`)}
              </span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {topTools.map((tool) => {
              const ac = accentClasses(tool.iconColor);
              const caps = (tool.capabilitiesJson ?? []).slice(0, 2);
              return (
                <article
                  key={tool.id}
                  className="app-card app-card-hover p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${ac.gradient} text-white font-brand font-extrabold text-xs flex items-center justify-center shrink-0`}
                      >
                        {tool.name
                          .replace(/[^A-Za-z0-9]/g, "")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-brand font-extrabold text-sm text-slate-900 truncate">
                          {tool.name}
                        </h3>
                        <p className="text-[11px] font-semibold text-emerald-700 truncate">
                          {txTool(tool.taglineBn)}
                        </p>
                      </div>
                    </div>

                    {caps.length > 0 && (
                      <ul className="space-y-1 pt-1">
                        {caps.map((c, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-1.5 text-[11.5px] text-slate-600 leading-snug"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{txTool(c)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    {tool.appDownloadUrl && (
                      <a
                        href={tool.appDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11.5px] font-bold transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {tr(lang, "ডাউনলোড", "Download")}
                      </a>
                    )}
                    {tool.websiteUrl && (
                      <a
                        href={tool.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11.5px] font-bold transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {tr(lang, "ওয়েবসাইট", "Website")}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 8. STEP-BY-STEP LEARNING JOURNEY (unique journey map) */}
      <section
        aria-label={tr(lang, "কীভাবে শেখা শুরু করবেন", "How to Start Learning")}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-[#0B2D27] to-emerald-950 text-white p-4 sm:p-6 border border-emerald-400/20 shadow-lg"
      >
        <div className="absolute inset-0 hero-grid-pattern opacity-35 pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold text-emerald-300 tracking-wide uppercase">
                {tr(lang, "ধাপে ধাপে যাত্রা", "Step-by-Step Journey")}
              </p>
              <h2 className="text-lg sm:text-xl font-bold leading-tight mt-0.5">
                {tr(
                  lang,
                  "একদম শুরু থেকে কীভাবে শেখবেন? — ৪টি সহজ ধাপে",
                  "How to Start from Zero — 4 Simple Steps"
                )}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-[11px] font-bold">
              {tr(lang, "১০ মিনিটের প্ল্যান", "10-Min Plan")}
            </span>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
            {[
              {
                step: "1",
                icon: LayoutGrid,
                bnTitle: "স্কিল বেছে নিন",
                enTitle: "Pick Your Skill",
                bnDesc: "২০টি modern স্কিলের মধ্যে আপনার লক্ষ্যের স্কিলটি বেছে নিন।",
                enDesc: "Choose the skill that matches your goal from 20 modern skills.",
                href: "/skills",
                ctaBn: "সব স্কিল দেখুন",
                ctaEn: "Browse All Skills",
              },
              {
                step: "2",
                icon: PlayCircle,
                bnTitle: "প্রথম ভিডিও দিয়ে শুরু করুন",
                enTitle: "Start with the First Video",
                bnDesc: "প্রতি স্কিলের শীর্ষে পাওয়া শুরু ভিডিওটি একদম শুরু ধারণা শেখায়।",
                enDesc: "The first video on each skill teaches the full roadmap from zero.",
                href: "/skills",
                ctaBn: "শুরু ভিডিও দেখুন",
                ctaEn: "Watch Start Video",
              },
              {
                step: "3",
                icon: Wrench,
                bnTitle: "টুল ও একাউন্ট তৈরি করুন",
                enTitle: "Install Tools & Accounts",
                bnDesc: "প্রয়োজনীয় অ্যাপ Play Store থেকে ডাউনলোড করুন এবং ৬৯+ ফ্রি একাউন্ট খুলুন।",
                enDesc: "Download required apps from Play Store and open free accounts.",
                href: "/tools",
                ctaBn: "অ্যাপ ও সাইট হাব",
                ctaEn: "Apps & Websites Hub",
              },
              {
                step: "4",
                icon: CheckCircle2,
                bnTitle: "প্র্যাকটিস ও নোট সেভ",
                enTitle: "Practice & Save Notes",
                bnDesc: "প্রথম ৩টি ক্লাস দেখুন, প্র্যাকটিস করুন এবং নোট ও অগ্রগতি সেভ করুন।",
                enDesc: "Watch first 3 lessons, practice, and save your notes & progress.",
                href: "/saved",
                ctaBn: "আমার অগ্রগতি",
                ctaEn: "My Progress",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.step}
                  className="relative flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-xs"
                >
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-sm shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-amber-300/90 tracking-wider uppercase">
                      {tr(lang, `ধাপ ${formatNum(item.step, lang)}`, `STEP ${Number(item.step)}`)}
                    </p>
                    <h3 className="text-sm font-bold text-white leading-tight mt-0.5">
                      {lang === "en" ? item.enTitle : item.bnTitle}
                    </h3>
                    <p className="text-[11.5px] text-slate-300/85 leading-relaxed mt-0.5">
                      {lang === "en" ? item.enDesc : item.bnDesc}
                    </p>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1 mt-2 text-[11.5px] font-bold text-emerald-300 hover:text-emerald-200 transition"
                    >
                      <span>{lang === "en" ? item.ctaEn : item.ctaBn}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 9. DIRECT SUPPORT OWNER WHATSAPP CARD */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#075E54] via-[#064E3B] to-[#06131B] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div className="absolute inset-0 hero-grid-pattern opacity-30 pointer-events-none" />
        <div className="relative z-10 flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-md">
            <WhatsAppIcon className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-emerald-200 font-semibold">
              {tr(lang, "সরাসরি সাপোর্ট ও গাইডলাইন", "Direct Support & Guidance")} •{" "}
              <strong className="font-brand text-white">{waNumber}</strong>
            </p>
            <h2 className="text-base sm:text-lg font-bold leading-snug">
              {tr(
                lang,
                "সাপোর্ট ওনারের সাথে কথা বলে আপনার শেখার যাত্রা শুরু করুন",
                "Connect with the Support Owner for Any Help or Guidance"
              )}
            </h2>
            <p className="text-xs text-emerald-100/90 max-w-xl">
              {tr(
                lang,
                "যেকোনো প্রশ্ন, চার্ট বুঝতে সমস্যা বা নতুন স্কিল শুরুর পরামর্শের জন্য সরাসরি WhatsApp-এ মেসেজ করুন।",
                "Have any question about charts, skills, or apps? Message the owner directly on WhatsApp anytime."
              )}
            </p>
          </div>
        </div>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs sm:text-sm shrink-0 shadow-md transition"
        >
          <WhatsAppIcon className="w-4 h-4" />
          <span>{tr(lang, "WhatsApp-এ কথা বলুন", "Message on WhatsApp")}</span>
        </a>
      </section>

      {/* 10. CLEAN SEMANTIC HTML5 FOOTER */}
      <footer className="pt-4 pb-2 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <p className="font-brand font-bold text-slate-700">
          © 2026 ZX SKILLS <span className="text-emerald-600">BD</span>{" "}
          <span className="font-sans font-normal text-slate-400">
            • {tr(lang, "১০০% ফ্রি স্কিল লার্নিং প্ল্যাটফর্ম", "100% Free Learning Platform")}
          </span>
        </p>
        <nav className="flex flex-wrap items-center justify-center gap-4 font-semibold" aria-label="Footer Links">
          <Link href="/skills" className="hover:text-emerald-700">
            {tr(lang, "২০টি স্কিল", "20 Skills")}
          </Link>
          <Link href="/charts" className="hover:text-emerald-700">
            {tr(lang, "রিয়েল চার্ট", "Real Charts")}
          </Link>
          <Link href="/candlesticks" className="hover:text-emerald-700">
            {tr(lang, "ক্যান্ডেল গাইড", "Candles")}
          </Link>
          <Link href="/tools" className="hover:text-emerald-700">
            {tr(lang, "অ্যাপ ও সাইট", "Apps & Sites")}
          </Link>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 hover:underline"
          >
            WhatsApp: {waNumber}
          </a>
        </nav>
      </footer>

      <RiskCalculatorModal open={calcOpen} onClose={() => setCalcOpen(false)} />
    </div>
  );
}
