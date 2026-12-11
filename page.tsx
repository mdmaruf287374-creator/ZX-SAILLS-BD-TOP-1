"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  BookOpen,
  CandlestickChart,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutGrid,
  Lock,
  LogIn,
  Mail,
  Plus,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import type { SkillToolItem } from "@/components/ToolsHubView";
import {
  buildWhatsAppUrl,
  difficultyLabel,
  formatDate,
  formatNum,
} from "@/lib/format";
import { getCategoryText, tr } from "@/lib/i18n";

interface AdminStats {
  totalUsers: number;
  pendingWhatsApp: number;
  totalLessons: number;
  totalCharts: number;
  totalCategories: number;
  totalTools: number;
  totalViews: number;
}

interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  whatsappConnected: boolean;
  whatsappClickedAt?: string | null;
  whatsappConfirmedAt?: string | null;
  completedCount: number;
  createdAt: string;
}

interface AdminLesson {
  id: number;
  categoryId: number;
  slug: string;
  lessonNumber: number;
  titleBn: string;
  subtitleBn?: string | null;
  mediaType: "CHART" | "IMAGE" | "VIDEO" | "IMAGE_VIDEO";
  imageUrl?: string | null;
  videoUrl?: string | null;
  marketPair?: string | null;
  timeframe?: string | null;
  signalDirection?: "BULLISH" | "BEARISH" | "NEUTRAL" | null;
  patternTag?: string | null;
  entryPrice?: string | null;
  stopLoss?: string | null;
  takeProfit?: string | null;
  riskReward?: string | null;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  durationLabel: string;
  analysisMethod: string;
  whyItHappened: string;
  commonMistake?: string | null;
  viewCount: number;
  categoryTitleBn: string;
}

interface AdminCategory {
  id: number;
  slug: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  descriptionBn: string;
  coverImage: string;
  featuredVideoUrl?: string | null;
  mediaFormat: string;
}

interface AdminNotif {
  id: number;
  titleBn: string;
  bodyBn: string;
  createdAt: string;
}

type TabKey = "lessons" | "tools" | "categories" | "users" | "settings";

export default function AdminPage() {
  const {
    user,
    settings,
    authLoading,
    lang,
    setUserDirect,
    refreshAuth,
    refreshSettings,
    showToast,
  } = useApp();

  // Inline Admin Login state (when unauthenticated)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginErr, setLoginErr] = useState("");

  const [tab, setTab] = useState<TabKey>("lessons");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [allCategories, setAllCategories] = useState<AdminCategory[]>([]);
  const categories = allCategories.filter((c) => c.slug !== "tools-and-apps");

  const [lessonsList, setLessonsList] = useState<AdminLesson[]>([]);
  const [lessonCatFilter, setLessonCatFilter] = useState("");
  const [lessonQuery, setLessonQuery] = useState("");

  const [toolsList, setToolsList] = useState<SkillToolItem[]>([]);
  const [toolQuery, setToolQuery] = useState("");
  const [toolModalOpen, setToolModalOpen] = useState(false);
  const [editingToolId, setEditingToolId] = useState<number | null>(null);
  const [savingTool, setSavingTool] = useState(false);
  const [toolForm, setToolForm] = useState({
    categorySlug: "trading-charts",
    name: "",
    taglineBn: "",
    descriptionBn: "",
    capabilitiesText: "",
    bestForBn: "",
    howToUseBn: "",
    platform: "ALL" as "ANDROID" | "PC" | "ALL",
    pricing: "FREE" as "FREE" | "FREEMIUM",
    appDownloadUrl: "",
    websiteUrl: "",
    iconColor: "emerald",
    isEssential: true,
  });

  // Category Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [savingCat, setSavingCat] = useState(false);
  const [catForm, setCatForm] = useState({
    titleBn: "",
    titleEn: "",
    subtitleBn: "",
    descriptionBn: "",
    coverImage: "/images/cat-ai.jpg",
    featuredVideoUrl: "",
  });

  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [userQuery, setUserQuery] = useState("");

  // Notifications
  const [notifsList, setNotifsList] = useState<AdminNotif[]>([]);
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");
  const [sendingNotif, setSendingNotif] = useState(false);

  // Lesson Form Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [savingLesson, setSavingLesson] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadingVid, setUploadingVid] = useState(false);

  const [lessonForm, setLessonForm] = useState({
    categoryId: 1,
    titleBn: "",
    subtitleBn: "",
    mediaType: "CHART" as "CHART" | "IMAGE" | "VIDEO" | "IMAGE_VIDEO",
    imageUrl: "",
    videoUrl: "",
    extraVideosText: "",
    marketPair: "BTC/USDT",
    timeframe: "1H",
    signalDirection: "BULLISH" as "BULLISH" | "BEARISH" | "NEUTRAL",
    patternTag: "",
    entryPrice: "",
    stopLoss: "",
    takeProfit: "",
    riskReward: "1:2.5",
    difficulty: "BEGINNER" as "BEGINNER" | "INTERMEDIATE" | "ADVANCED",
    durationLabel: "৪ মিনিট",
    analysisMethod: "",
    whyItHappened: "",
    commonMistake: "",
    isFreePreview: true,
  });

  const [settingsDraft, setSettingsDraft] = useState<{
    siteName: string;
    ownerName: string;
    supportWhatsapp: string;
    noticeBannerBn: string;
  } | null>(null);
  const settingsForm = settingsDraft ?? {
    siteName: settings.siteName,
    ownerName: settings.ownerName || "Hassan Khan",
    supportWhatsapp: settings.supportWhatsapp || "01609217774",
    noticeBannerBn: settings.noticeBannerBn,
  };
  const [savingSettings, setSavingSettings] = useState(false);

  const loadStats = useCallback(async () => {
    const res = await fetch("/api/admin/stats", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setStats(d.stats);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      const list: AdminCategory[] = d.categories ?? [];
      setAllCategories(list);
    }
  }, []);

  const loadLessons = useCallback(async () => {
    const sp = new URLSearchParams({ limit: "60" });
    if (lessonCatFilter) sp.set("categoryId", lessonCatFilter);
    if (lessonQuery.trim()) sp.set("q", lessonQuery.trim());
    const res = await fetch(`/api/admin/lessons?${sp.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const d = await res.json();
      setLessonsList(d.lessons ?? []);
    }
  }, [lessonCatFilter, lessonQuery]);

  const loadTools = useCallback(async () => {
    const sp = new URLSearchParams();
    if (toolQuery.trim()) sp.set("q", toolQuery.trim());
    const res = await fetch(`/api/tools?${sp.toString()}`, { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setToolsList(d.tools ?? []);
    }
  }, [toolQuery]);

  const loadUsers = useCallback(async () => {
    const sp = new URLSearchParams();
    if (userQuery.trim()) sp.set("q", userQuery.trim());
    const res = await fetch(`/api/admin/users?${sp.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const d = await res.json();
      setUsersList(d.users ?? []);
    }
  }, [userQuery]);

  const loadNotifs = useCallback(async () => {
    const res = await fetch("/api/admin/notifications", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setNotifsList(d.notifications ?? []);
    }
  }, []);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    let active = true;
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.stats) setStats(d.stats);
      });
    fetch("/api/admin/categories", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        const list: AdminCategory[] = d.categories ?? [];
        setAllCategories(list);
        const first = list.find((c) => c.slug !== "tools-and-apps");
        if (first) {
          setLessonForm((prev) => ({ ...prev, categoryId: first.id }));
        }
      });
    return () => {
      active = false;
    };
  }, [user?.role]);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    let active = true;
    if (tab === "lessons") {
      const sp = new URLSearchParams({ limit: "60" });
      if (lessonCatFilter) sp.set("categoryId", lessonCatFilter);
      if (lessonQuery.trim()) sp.set("q", lessonQuery.trim());
      fetch(`/api/admin/lessons?${sp.toString()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && d) setLessonsList(d.lessons ?? []);
        });
    } else if (tab === "tools") {
      const sp = new URLSearchParams();
      if (toolQuery.trim()) sp.set("q", toolQuery.trim());
      fetch(`/api/tools?${sp.toString()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && d) setToolsList(d.tools ?? []);
        });
    } else if (tab === "users") {
      const sp = new URLSearchParams();
      if (userQuery.trim()) sp.set("q", userQuery.trim());
      fetch(`/api/admin/users?${sp.toString()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && d) setUsersList(d.users ?? []);
        });
    } else if (tab === "settings") {
      fetch("/api/admin/notifications", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active && d) setNotifsList(d.notifications ?? []);
        });
    }
    return () => {
      active = false;
    };
  }, [user?.role, tab, lessonCatFilter, lessonQuery, toolQuery, userQuery]);

  const handleAdminInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr("");
    setLoginBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          email: loginEmail.trim().toLowerCase(),
          password: loginPass,
        }),
      });
      const d = await res.json();
      if (!res.ok || !d?.user) {
        setLoginErr(d.error || tr(lang, "ইমেইল বা পাসওয়ার্ড ভুল।", "Invalid credentials."));
        return;
      }
      if (d.user.role !== "ADMIN") {
        setLoginErr(
          tr(
            lang,
            "এই একাউন্টটি এডমিন নয়। অনুগ্রহ করে এডমিন জিমেইল দিয়ে লগইন করুন।",
            "This account is not an Admin. Please use the Admin email."
          )
        );
        return;
      }
      setUserDirect(d.user);
      refreshAuth().catch(() => {});
      showToast(tr(lang, "এডমিন প্যানেলে স্বাগতম!", "Welcome to the Admin Panel!"));
    } catch {
      setLoginErr(tr(lang, "নেটওয়ার্ক সমস্যা হয়েছে।", "Network error."));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleToggleUserWa = async (u: AdminUser) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ whatsappConnected: !u.whatsappConnected }),
    });
    if (res.ok) {
      showToast(
        !u.whatsappConnected
          ? tr(lang, `${u.name}-এর একাউন্ট চালু করা হয়েছে`, `Unlocked ${u.name}`)
          : tr(lang, `${u.name}-কে আবার WhatsApp ধাপে পাঠানো হয়েছে`, `Reset WhatsApp step`)
      );
      loadUsers();
      loadStats();
    }
  };

  const handleDeleteUser = async (u: AdminUser) => {
    if (
      !confirm(
        tr(lang, `${u.name}-কে মুছে ফেলতে চান?`, `Delete member ${u.name}?`)
      )
    )
      return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast(tr(lang, "মেম্বার মুছে ফেলা হয়েছে", "Member removed"), "info");
      loadUsers();
      loadStats();
    }
  };

  const handleUploadFile = async (file: File, kind: "image" | "video") => {
    if (kind === "image") setUploadingImg(true);
    else setUploadingVid(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const d = await res.json();
      if (!res.ok) {
        showToast(d.error || tr(lang, "আপলোড ব্যর্থ হয়েছে", "Upload failed"), "error");
        return;
      }
      if (kind === "image") {
        setLessonForm((prev) => ({ ...prev, imageUrl: d.url }));
        showToast(tr(lang, "ছবি আপলোড হয়েছে!", "Image uploaded!"));
      } else {
        setLessonForm((prev) => ({ ...prev, videoUrl: d.url }));
        showToast(tr(lang, "ভিডিও আপলোড হয়েছে!", "Video uploaded!"));
      }
    } finally {
      if (kind === "image") setUploadingImg(false);
      else setUploadingVid(false);
    }
  };

  const openNewLessonModal = () => {
    setEditingId(null);
    setLessonForm({
      categoryId: categories[0]?.id ?? 1,
      titleBn: "",
      subtitleBn: "",
      mediaType: "CHART",
      imageUrl: "",
      videoUrl: "",
      extraVideosText: "",
      marketPair: "BTC/USDT",
      timeframe: "1H",
      signalDirection: "BULLISH",
      patternTag: "রিভার্সাল প্যাটার্ন",
      entryPrice: "",
      stopLoss: "",
      takeProfit: "",
      riskReward: "1:2.5",
      difficulty: "BEGINNER",
      durationLabel: "৪ মিনিট",
      analysisMethod: "",
      whyItHappened: "",
      commonMistake: "",
      isFreePreview: true,
    });
    setFormOpen(true);
  };

  const openEditLessonModal = (l: AdminLesson) => {
    setEditingId(l.id);
    setLessonForm({
      categoryId: l.categoryId,
      titleBn: l.titleBn,
      subtitleBn: l.subtitleBn || "",
      mediaType: l.mediaType,
      imageUrl: l.imageUrl || "",
      videoUrl: l.videoUrl || "",
      extraVideosText: "",
      marketPair: l.marketPair || "",
      timeframe: l.timeframe || "",
      signalDirection: l.signalDirection || "BULLISH",
      patternTag: l.patternTag || "",
      entryPrice: l.entryPrice || "",
      stopLoss: l.stopLoss || "",
      takeProfit: l.takeProfit || "",
      riskReward: l.riskReward || "",
      difficulty: l.difficulty,
      durationLabel: l.durationLabel || "৪ মিনিট",
      analysisMethod: l.analysisMethod,
      whyItHappened: l.whyItHappened,
      commonMistake: l.commonMistake || "",
      isFreePreview: true,
    });
    setFormOpen(true);
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLesson(true);
    try {
      const url = editingId
        ? `/api/admin/lessons/${editingId}`
        : "/api/admin/lessons";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lessonForm,
          extraVideoUrls: lessonForm.extraVideosText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          isFreePreview: true,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        showToast(d.error || tr(lang, "সেভ করা যায়নি", "Save failed"), "error");
        return;
      }
      showToast(
        editingId
          ? tr(lang, "লেসন আপডেট হয়েছে!", "Lesson updated!")
          : tr(lang, "নতুন চার্ট/লেসন যোগ হয়েছে!", "New lesson published!")
      );
      setFormOpen(false);
      loadLessons();
      loadStats();
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (id: number) => {
    if (!confirm(tr(lang, "এই লেসনটি মুছে ফেলতে চান?", "Delete this lesson?"))) return;
    const res = await fetch(`/api/admin/lessons/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast(tr(lang, "লেসনটি মুছে ফেলা হয়েছে", "Lesson deleted"), "info");
      loadLessons();
      loadStats();
    }
  };

  const openNewToolModal = () => {
    setEditingToolId(null);
    setToolForm({
      categorySlug: categories[0]?.slug || "trading-charts",
      name: "",
      taglineBn: "",
      descriptionBn: "",
      capabilitiesText: "",
      bestForBn: "",
      howToUseBn: "",
      platform: "ALL",
      pricing: "FREE",
      appDownloadUrl: "",
      websiteUrl: "",
      iconColor: "emerald",
      isEssential: true,
    });
    setToolModalOpen(true);
  };

  const openEditToolModal = (t: SkillToolItem) => {
    setEditingToolId(t.id);
    setToolForm({
      categorySlug: t.categorySlug,
      name: t.name,
      taglineBn: t.taglineBn,
      descriptionBn: t.descriptionBn,
      capabilitiesText: (t.capabilitiesJson ?? []).join("\n"),
      bestForBn: t.bestForBn || "",
      howToUseBn: t.howToUseBn,
      platform: (["ANDROID", "PC", "ALL"].includes(t.platform)
        ? t.platform
        : "ALL") as "ANDROID" | "PC" | "ALL",
      pricing: (t.pricing === "FREEMIUM" ? "FREEMIUM" : "FREE") as "FREE" | "FREEMIUM",
      appDownloadUrl: t.appDownloadUrl || "",
      websiteUrl: t.websiteUrl || "",
      iconColor: t.iconColor || "emerald",
      isEssential: t.isEssential,
    });
    setToolModalOpen(true);
  };

  const handleSaveTool = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTool(true);
    try {
      const capabilitiesJson = toolForm.capabilitiesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const url = editingToolId
        ? `/api/admin/tools/${editingToolId}`
        : "/api/admin/tools";
      const method = editingToolId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug: toolForm.categorySlug,
          name: toolForm.name,
          taglineBn: toolForm.taglineBn,
          descriptionBn: toolForm.descriptionBn,
          howToUseBn: toolForm.howToUseBn,
          bestForBn: toolForm.bestForBn,
          capabilitiesJson: capabilitiesJson.length > 0 ? capabilitiesJson : undefined,
          platform: toolForm.platform,
          pricing: toolForm.pricing,
          appDownloadUrl: toolForm.appDownloadUrl || null,
          websiteUrl: toolForm.websiteUrl || null,
          iconColor: toolForm.iconColor,
          isEssential: toolForm.isEssential,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        showToast(d.error || tr(lang, "সেভ করা যায়নি", "Failed to save tool"), "error");
        return;
      }
      showToast(
        editingToolId
          ? tr(lang, "টুল আপডেট হয়েছে!", "Tool updated!")
          : tr(lang, "নতুন অ্যাপ/ওয়েবসাইট যোগ হয়েছে!", "New tool added!")
      );
      setToolModalOpen(false);
      loadTools();
      loadStats();
    } finally {
      setSavingTool(false);
    }
  };

  const handleDeleteTool = async (id: number) => {
    if (!confirm(tr(lang, "এই টুলটি মুছতে চান?", "Delete this tool?"))) return;
    const res = await fetch(`/api/admin/tools/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast(tr(lang, "টুলটি মুছে ফেলা হয়েছে", "Tool deleted"), "info");
      loadTools();
      loadStats();
    }
  };

  const openEditCategoryModal = (c: AdminCategory) => {
    setEditingCatId(c.id);
    setCatForm({
      titleBn: c.titleBn,
      titleEn: c.titleEn,
      subtitleBn: c.subtitleBn,
      descriptionBn: c.descriptionBn,
      coverImage: c.coverImage,
      featuredVideoUrl: c.featuredVideoUrl || "",
    });
    setCatModalOpen(true);
  };

  const openNewCategoryModal = () => {
    setEditingCatId(null);
    setCatForm({
      titleBn: "",
      titleEn: "",
      subtitleBn: "ভিডিও ও ইমেজ গাইড",
      descriptionBn: "",
      coverImage: "/images/cat-ai.jpg",
      featuredVideoUrl: "",
    });
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      const url = editingCatId
        ? `/api/admin/categories/${editingCatId}`
        : "/api/admin/categories";
      const method = editingCatId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catForm),
      });
      const d = await res.json();
      if (!res.ok) {
        showToast(d.error || "Failed", "error");
        return;
      }
      showToast(
        editingCatId
          ? tr(lang, "স্কিল আপডেট হয়েছে!", "Skill updated!")
          : tr(lang, "নতুন স্কিল যোগ হয়েছে!", "New skill added!")
      );
      setCatModalOpen(false);
      loadCategories();
      loadStats();
    } finally {
      setSavingCat(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      const d = await res.json();
      if (!res.ok) {
        showToast(d.error || tr(lang, "সেটিংস সেভ হয়নি", "Save failed"), "error");
        return;
      }
      await refreshSettings();
      setSettingsDraft(null);
      showToast(tr(lang, "সেটিংস আপডেট হয়েছে!", "Settings saved!"));
    } finally {
      setSavingSettings(false);
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingNotif(true);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titleBn: notifTitle, bodyBn: notifBody }),
      });
      if (res.ok) {
        setNotifTitle("");
        setNotifBody("");
        showToast(tr(lang, "নোটিফিকেশন পাঠানো হয়েছে!", "Notification broadcast sent!"));
        loadNotifs();
      } else {
        const d = await res.json();
        showToast(d.error || "Error", "error");
      }
    } finally {
      setSendingNotif(false);
    }
  };

  const handleDeleteNotif = async (id: number) => {
    const res = await fetch(`/api/admin/notifications?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast(tr(lang, "নোটিশ মুছে ফেলা হয়েছে", "Notice removed"), "info");
      loadNotifs();
    }
  };

  if (authLoading) {
    return (
      <div className="h-60 rounded-3xl bg-white border border-slate-200 animate-pulse" />
    );
  }

  // Direct inline Admin Login Form when logged out or non-admin
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="max-w-md mx-auto app-card overflow-hidden shadow-xl">
        <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-6 text-center text-white space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold">
            {tr(lang, "এডমিন প্যানেল লগইন", "Admin Panel Sign In")}
          </h1>
          <p className="text-xs text-slate-300">
            {tr(
              lang,
              "আপনার এডমিন জিমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন",
              "Enter your admin email and password to manage everything"
            )}
          </p>
        </div>

        <form onSubmit={handleAdminInlineLogin} className="p-6 space-y-3.5">
          {loginErr && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {loginErr}
            </div>
          )}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              {tr(lang, "এডমিন ইমেইল", "Admin Email")}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@gmail.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              {tr(lang, "এডমিন পাসওয়ার্ড", "Admin Password")}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showLoginPass ? "text" : "password"}
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              <button
                type="button"
                onClick={() => setShowLoginPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loginBusy}
            className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" />
            {loginBusy
              ? tr(lang, "প্রবেশ করা হচ্ছে...", "Signing in...")
              : tr(lang, "এডমিন প্যানেলে প্রবেশ করুন", "Open Admin Panel")}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Admin Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#06131B] via-slate-900 to-emerald-950 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
        <div className="absolute inset-0 hero-grid-pattern opacity-35 pointer-events-none" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            ZX SKILLS BD SUPER ADMIN
          </span>
          <h1 className="text-xl sm:text-2xl font-bold mt-1.5">
            {tr(lang, "এডমিন কন্ট্রোল প্যানেল", "Admin Control Panel")}
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            {tr(
              lang,
              "চার্ট, ভিডিও লেসন, অ্যাপ/ওয়েবসাইট, স্কিল ক্যাটাগরি, মেম্বার ও নোটিশ — সবকিছু এখান থেকে পরিচালনা করুন",
              "Full control over charts, video lessons, apps & websites, skill categories, members & broadcasts"
            )}
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={openNewLessonModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            {tr(lang, "নতুন চার্ট/লেসন", "New Lesson")}
          </button>
          <button
            type="button"
            onClick={openNewToolModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            {tr(lang, "নতুন অ্যাপ/সাইট", "New App/Site")}
          </button>
        </div>
      </div>

      {/* 6 KPI Summary Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          <div className="app-card p-3.5">
            <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
              <CandlestickChart className="w-3.5 h-3.5 text-emerald-600" />{" "}
              {tr(lang, "রিয়েল চার্ট", "Charts")}
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {formatNum(stats.totalCharts, lang)}
            </p>
          </div>
          <div className="app-card p-3.5">
            <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-rose-600" />{" "}
              {tr(lang, "মোট লেসন", "Lessons")}
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {formatNum(stats.totalLessons, lang)}
            </p>
          </div>
          <div className="app-card p-3.5">
            <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
              <Wrench className="w-3.5 h-3.5 text-violet-600" />{" "}
              {tr(lang, "অ্যাপ ও সাইট", "Tools")}
            </p>
            <p className="text-xl font-bold text-emerald-700 mt-1">
              {formatNum(stats.totalTools, lang)}
            </p>
          </div>
          <div className="app-card p-3.5">
            <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
              <LayoutGrid className="w-3.5 h-3.5 text-amber-600" />{" "}
              {tr(lang, "স্কিল মডিউল", "Skills")}
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {formatNum(stats.totalCategories, lang)}
            </p>
          </div>
          <div className="app-card p-3.5">
            <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-sky-600" />{" "}
              {tr(lang, "মেম্বার", "Members")}
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {formatNum(stats.totalUsers, lang)}
            </p>
          </div>
          <div className="app-card p-3.5">
            <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-teal-600" />{" "}
              {tr(lang, "মোট ভিউ", "Views")}
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {formatNum(stats.totalViews, lang)}
            </p>
          </div>
        </div>
      )}

      {/* 5 Segmented Management Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            { key: "lessons", label: tr(lang, "চার্ট ও লেসন", "Charts & Lessons"), icon: BookOpen },
            { key: "tools", label: tr(lang, "অ্যাপ ও ওয়েবসাইট", "Apps & Websites"), icon: Wrench },
            { key: "categories", label: tr(lang, "স্কিল সমূহ", "Skills"), icon: LayoutGrid },
            {
              key: "users",
              label:
                tr(lang, "মেম্বার ও WhatsApp", "Members") +
                (stats?.pendingWhatsApp ? ` (${formatNum(stats.pendingWhatsApp, lang)})` : ""),
              icon: Users,
            },
            { key: "settings", label: tr(lang, "সেটিংস ও নোটিশ", "Settings & Notices"), icon: Settings },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: LESSONS */}
      {tab === "lessons" && (
        <div className="app-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-2.5 justify-between">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <select
                value={lessonCatFilter}
                onChange={(e) => setLessonCatFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
              >
                <option value="">{tr(lang, "সব স্কিল", "All Skills")}</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {getCategoryText(c, lang).title}
                  </option>
                ))}
              </select>

              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={lessonQuery}
                  onChange={(e) => setLessonQuery(e.target.value)}
                  placeholder={tr(lang, "লেসন বা চার্ট খুঁজুন...", "Search lessons or charts...")}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={openNewLessonModal}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0"
            >
              <Plus className="w-4 h-4" />
              {tr(lang, "নতুন লেসন", "Add Lesson")}
            </button>
          </div>

          <div className="space-y-2.5">
            {lessonsList.map((l) => (
              <div
                key={l.id}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3"
              >
                <div className="w-20 h-12 rounded-xl bg-slate-900 overflow-hidden shrink-0">
                  {l.imageUrl && (
                    <img
                      src={l.imageUrl}
                      alt={l.titleBn}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/lessons/${l.slug}`}
                    className="text-xs sm:text-sm font-bold text-slate-900 hover:text-emerald-700 truncate block"
                  >
                    {l.titleBn}
                  </Link>
                  <p className="text-[11px] text-slate-500 truncate">
                    {l.categoryTitleBn} • {difficultyLabel(l.difficulty, lang)} •{" "}
                    {formatNum(l.viewCount, lang)} {tr(lang, "ভিউ", "views")}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditLessonModal(l)}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-emerald-700"
                    aria-label="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteLesson(l.id)}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-rose-600"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TOOLS (Full Create / Edit / Delete with Capabilities!) */}
      {tab === "tools" && (
        <div className="app-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={toolQuery}
                onChange={(e) => setToolQuery(e.target.value)}
                placeholder={tr(lang, "অ্যাপ বা ওয়েবসাইট খুঁজুন...", "Search apps or websites...")}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={openNewToolModal}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0"
            >
              <Plus className="w-4 h-4" />
              {tr(lang, "নতুন অ্যাপ/ওয়েবসাইট যোগ করুন", "Add New App/Website")}
            </button>
          </div>

          <div className="space-y-2">
            {toolsList.map((t) => (
              <div
                key={t.id}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-brand font-bold text-sm text-slate-900">
                      {t.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10.5px] font-bold">
                      {getCategoryText(
                        { slug: t.categorySlug, titleBn: t.categoryTitleBn || "" },
                        lang
                      ).title}
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      {formatNum((t.capabilitiesJson ?? []).length, lang)}{" "}
                      {tr(lang, "টি কাজ যুক্ত", "capabilities")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 truncate">{t.taglineBn}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {(t.appDownloadUrl || t.websiteUrl) && (
                    <a
                      href={t.appDownloadUrl || t.websiteUrl || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-emerald-700"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditToolModal(t)}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-emerald-700"
                    aria-label="Edit tool"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTool(t.id)}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-rose-600"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SKILL CATEGORIES */}
      {tab === "categories" && (
        <div className="app-card p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {tr(lang, "সব স্কিল ও ক্যাটাগরি ম্যানেজ করুন", "Manage All Skills & Categories")}
              </h2>
              <p className="text-xs text-slate-500">
                {tr(lang, "যেকোনো স্কিলের নাম, বিবরণ ও মাস্টার ভিডিও আপডেট করুন", "Edit skill title, description, cover & master video")}
              </p>
            </div>
            <button
              type="button"
              onClick={openNewCategoryModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0"
            >
              <Plus className="w-4 h-4" />
              {tr(lang, "নতুন স্কিল", "Add Skill")}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allCategories.map((c) => (
              <div
                key={c.id}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={c.coverImage}
                    alt={c.titleBn}
                    className="w-14 h-12 rounded-xl object-cover shrink-0 bg-slate-900"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {c.titleBn}
                    </p>
                    <p className="text-[11px] font-brand text-slate-500 truncate">
                      {c.titleEn}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEditCategoryModal(c)}
                  className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-emerald-700 shrink-0"
                  aria-label="Edit category"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MEMBERS & WHATSAPP STATUS */}
      {tab === "users" && (
        <div className="app-card p-4 sm:p-5 space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder={tr(lang, "নাম, ইমেইল বা ফোন দিয়ে খুঁজুন...", "Search by name, email or phone...")}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
          </div>

          <div className="space-y-2.5">
            {usersList.map((u) => {
              const waMsgUrl = buildWhatsAppUrl(
                u.phone,
                `আসসালামু আলাইকুম ${u.name}! ZX SKILLS BD-এর সাপোর্ট ওনারের পক্ষ থেকে স্বাগতম। আপনার শেখার যাত্রায় কোনো সাহায্য লাগলে জানাবেন!`
              );
              return (
                <div
                  key={u.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {u.name}
                      </span>
                      {u.role === "ADMIN" ? (
                        <span className="px-2 py-0.5 rounded-full bg-slate-900 text-emerald-300 text-[10px] font-bold">
                          ADMIN
                        </span>
                      ) : u.whatsappConnected ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10.5px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          {tr(lang, "WhatsApp যুক্ত", "Connected")}
                        </span>
                      ) : u.whatsappClickedAt ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10.5px] font-bold">
                          <Clock className="w-3 h-3" />
                          {tr(lang, "ক্লিক করেছে", "Clicked")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10.5px] font-bold">
                          {tr(lang, "মেসেজ বাকি", "Pending SMS")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-brand text-slate-600 truncate">
                      {u.email} • {u.phone}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {tr(lang, "সম্পন্ন:", "Completed:")}{" "}
                      {formatNum(u.completedCount, lang)} •{" "}
                      {formatDate(u.createdAt, lang)}
                    </p>
                  </div>

                  {u.role !== "ADMIN" && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={waMsgUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5" />
                        {tr(lang, "মেসেজ", "Chat")}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleToggleUserWa(u)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                          u.whatsappConnected
                            ? "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                            : "bg-slate-900 border-slate-900 text-white hover:bg-emerald-600"
                        }`}
                      >
                        {u.whatsappConnected
                          ? tr(lang, "রিসেট", "Reset")
                          : tr(lang, "চালু করুন", "Unlock")}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u)}
                        className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-rose-600"
                        aria-label="Delete member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: SETTINGS & BROADCAST NOTICES */}
      {tab === "settings" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <form onSubmit={handleSaveSettings} className="app-card p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                {tr(lang, "সাপোর্ট WhatsApp ও সাইট সেটিংস", "WhatsApp Support & Site Settings")}
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {tr(lang, "ওয়েবসাইটের নাম", "Website Name")}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.siteName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsForm, siteName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-brand font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {tr(lang, "সাপোর্ট ওনারের নাম", "Support Owner Name")}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.ownerName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsForm, ownerName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {tr(lang, "সাপোর্ট WhatsApp নম্বর", "Support WhatsApp Number")}
                  </label>
                  <input
                    type="text"
                    value={settingsForm.supportWhatsapp}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsForm,
                        supportWhatsapp: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-brand font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {tr(lang, "নোটিশ বার্তা", "Notice Banner Text")}
                  </label>
                  <textarea
                    rows={3}
                    value={settingsForm.noticeBannerBn}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsForm,
                        noticeBannerBn: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {savingSettings
                  ? tr(lang, "সেভ হচ্ছে...", "Saving...")
                  : tr(lang, "সেটিংস সেভ করুন", "Save Settings")}
              </button>
            </form>

            <form onSubmit={handleBroadcast} className="app-card p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BellRing className="w-4 h-4 text-amber-500" />
                {tr(lang, "সব মেম্বারকে নোটিফিকেশন পাঠান", "Broadcast Notification")}
              </h2>
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder={tr(lang, "নোটিশের শিরোনাম...", "Notification title...")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                />
                <textarea
                  rows={4}
                  required
                  value={notifBody}
                  onChange={(e) => setNotifBody(e.target.value)}
                  placeholder={tr(lang, "বিস্তারিত বার্তা লিখুন...", "Write your announcement...")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={sendingNotif}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {sendingNotif
                  ? tr(lang, "পাঠানো হচ্ছে...", "Sending...")
                  : tr(lang, "নোটিফিকেশন পাঠান", "Send Broadcast")}
              </button>
            </form>
          </div>

          {notifsList.length > 0 && (
            <div className="app-card p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">
                {tr(lang, "চলমান নোটিফিকেশন তালিকা", "Active Global Notifications")}
              </h3>
              {notifsList.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{n.titleBn}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{n.bodyBn}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteNotif(n.id)}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-rose-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT LESSON MODAL */}
      {formOpen && (
        <div className="fixed inset-0 z-[85] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-slate-100 flex items-center justify-between z-10">
              <h2 className="text-base font-bold text-slate-900">
                {editingId
                  ? tr(lang, "লেসন / চার্ট এডিট করুন", "Edit Lesson / Chart")
                  : tr(lang, "নতুন চার্ট বা ভিডিও লেসন যোগ করুন", "Add New Chart / Lesson")}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLesson} className="p-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={lessonForm.categoryId}
                  onChange={(e) =>
                    setLessonForm((f) => ({ ...f, categoryId: Number(e.target.value) }))
                  }
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getCategoryText(c, lang).title}
                    </option>
                  ))}
                </select>
                <select
                  value={lessonForm.mediaType}
                  onChange={(e) =>
                    setLessonForm((f) => ({
                      ...f,
                      mediaType: e.target.value as typeof f.mediaType,
                    }))
                  }
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
                >
                  <option value="CHART">{tr(lang, "ট্রেডিং চার্ট", "Trading Chart")}</option>
                  <option value="IMAGE_VIDEO">{tr(lang, "ভিডিও + ইমেজ", "Video + Image")}</option>
                  <option value="VIDEO">{tr(lang, "শুধু ভিডিও", "Video Only")}</option>
                  <option value="IMAGE">{tr(lang, "শুধু ইমেজ", "Image Only")}</option>
                </select>
                <select
                  value={lessonForm.difficulty}
                  onChange={(e) =>
                    setLessonForm((f) => ({
                      ...f,
                      difficulty: e.target.value as typeof f.difficulty,
                    }))
                  }
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
                >
                  <option value="BEGINNER">{tr(lang, "বিগিনার", "Beginner")}</option>
                  <option value="INTERMEDIATE">{tr(lang, "মিডিয়াম", "Intermediate")}</option>
                  <option value="ADVANCED">{tr(lang, "অ্যাডভান্সড", "Advanced")}</option>
                </select>
              </div>

              <input
                type="text"
                required
                value={lessonForm.titleBn}
                onChange={(e) => setLessonForm((f) => ({ ...f, titleBn: e.target.value }))}
                placeholder={tr(lang, "শিরোনাম লিখুন...", "Enter lesson title...")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={lessonForm.imageUrl}
                    onChange={(e) => setLessonForm((f) => ({ ...f, imageUrl: e.target.value }))}
                    placeholder={tr(lang, "ছবি URL বা আপলোড", "Image URL or upload")}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                  <label className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImg ? "..." : tr(lang, "ছবি", "Img")}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadFile(file, "image");
                      }}
                    />
                  </label>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={lessonForm.videoUrl}
                    onChange={(e) => setLessonForm((f) => ({ ...f, videoUrl: e.target.value }))}
                    placeholder={tr(lang, "ভিডিও লিংক (চ্যানেল ছাড়াই চলবে)", "Video URL (plays clean)")}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                  <label className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingVid ? "..." : "MP4"}
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadFile(file, "video");
                      }}
                    />
                  </label>
                </div>
              </div>

              <textarea
                rows={2}
                value={lessonForm.extraVideosText}
                onChange={(e) =>
                  setLessonForm((f) => ({ ...f, extraVideosText: e.target.value }))
                }
                placeholder={tr(
                  lang,
                  "অতিরিক্ত ভিডিও লিংক (ঐচ্ছিক — ২য়, ৩য় ভিডিও প্রতি লাইনে ১টি করে দিন)...",
                  "Extra video URLs (optional — 2nd, 3rd video, one per line)..."
                )}
                className="w-full px-3 py-2 rounded-xl bg-emerald-50/40 border border-emerald-200 text-xs"
              />

              {lessonForm.mediaType === "CHART" && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={lessonForm.marketPair}
                    onChange={(e) => setLessonForm((f) => ({ ...f, marketPair: e.target.value }))}
                    placeholder="BTC/USDT"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
                  />
                  <input
                    type="text"
                    value={lessonForm.timeframe}
                    onChange={(e) => setLessonForm((f) => ({ ...f, timeframe: e.target.value }))}
                    placeholder="1H / 1D"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
                  />
                  <select
                    value={lessonForm.signalDirection}
                    onChange={(e) =>
                      setLessonForm((f) => ({
                        ...f,
                        signalDirection: e.target.value as typeof f.signalDirection,
                      }))
                    }
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="BULLISH">Bullish (Buy)</option>
                    <option value="BEARISH">Bearish (Sell)</option>
                    <option value="NEUTRAL">Neutral</option>
                  </select>
                  <input
                    type="text"
                    value={lessonForm.patternTag}
                    onChange={(e) => setLessonForm((f) => ({ ...f, patternTag: e.target.value }))}
                    placeholder={tr(lang, "প্যাটার্ন ট্যাগ", "Pattern Tag")}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    value={lessonForm.entryPrice}
                    onChange={(e) => setLessonForm((f) => ({ ...f, entryPrice: e.target.value }))}
                    placeholder="Entry"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
                  />
                  <input
                    type="text"
                    value={lessonForm.stopLoss}
                    onChange={(e) => setLessonForm((f) => ({ ...f, stopLoss: e.target.value }))}
                    placeholder="Stop Loss"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
                  />
                  <input
                    type="text"
                    value={lessonForm.takeProfit}
                    onChange={(e) => setLessonForm((f) => ({ ...f, takeProfit: e.target.value }))}
                    placeholder="Take Profit"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
                  />
                  <input
                    type="text"
                    value={lessonForm.riskReward}
                    onChange={(e) => setLessonForm((f) => ({ ...f, riskReward: e.target.value }))}
                    placeholder="R:R (1:2.5)"
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
                  />
                </div>
              )}

              <textarea
                rows={4}
                required
                value={lessonForm.analysisMethod}
                onChange={(e) => setLessonForm((f) => ({ ...f, analysisMethod: e.target.value }))}
                placeholder={tr(
                  lang,
                  "ধাপে ধাপে এনালাইসিসের পদ্ধতি (প্রতি লাইনে ১টি ধাপ)...",
                  "Step-by-step method (one step per line)..."
                )}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm"
              />

              <textarea
                rows={3}
                required
                value={lessonForm.whyItHappened}
                onChange={(e) => setLessonForm((f) => ({ ...f, whyItHappened: e.target.value }))}
                placeholder={tr(lang, "কেন এটা হলো? বিস্তারিত ব্যাখ্যা...", "Why did this happen?")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm"
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  {tr(lang, "বাতিল", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={savingLesson}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  {savingLesson
                    ? tr(lang, "সেভ হচ্ছে...", "Saving...")
                    : tr(lang, "সেভ / পাবলিশ করুন", "Save / Publish")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT APP & WEBSITE MODAL */}
      {toolModalOpen && (
        <div className="fixed inset-0 z-[85] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {editingToolId
                  ? tr(lang, "অ্যাপ / ওয়েবসাইট এডিট করুন", "Edit App or Website")
                  : tr(lang, "নতুন অ্যাপ বা ওয়েবসাইট যোগ করুন", "Add New App or Website")}
              </h2>
              <button
                type="button"
                onClick={() => setToolModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTool} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={toolForm.categorySlug}
                  onChange={(e) => setToolForm((f) => ({ ...f, categorySlug: e.target.value }))}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold"
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {getCategoryText(c, lang).title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={toolForm.name}
                  onChange={(e) => setToolForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="App / Website Name"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand font-bold"
                />
              </div>

              <input
                type="text"
                required
                value={toolForm.taglineBn}
                onChange={(e) => setToolForm((f) => ({ ...f, taglineBn: e.target.value }))}
                placeholder={tr(lang, "সংক্ষিপ্ত পরিচয় (১ লাইন)", "Short overview (1 line)")}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />

              <textarea
                rows={2}
                required
                value={toolForm.descriptionBn}
                onChange={(e) => setToolForm((f) => ({ ...f, descriptionBn: e.target.value }))}
                placeholder={tr(lang, "পূর্ণ পরিচয় ও মূল কাজ...", "Detailed identity & purpose...")}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />

              <textarea
                rows={3}
                value={toolForm.capabilitiesText}
                onChange={(e) => setToolForm((f) => ({ ...f, capabilitiesText: e.target.value }))}
                placeholder={tr(
                  lang,
                  "এটি দিয়ে কী কী কাজ করা যায় (প্রতি লাইনে ১টি কাজ লিখুন)...",
                  "Capabilities / tasks (one per line)..."
                )}
                className="w-full px-3 py-2 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs"
              />

              <input
                type="text"
                value={toolForm.bestForBn}
                onChange={(e) => setToolForm((f) => ({ ...f, bestForBn: e.target.value }))}
                placeholder={tr(lang, "কাদের জন্য সেরা (যেমন: নতুন ট্রেডার ও ক্রিয়েটর)", "Best for...")}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />

              <input
                type="text"
                required
                value={toolForm.howToUseBn}
                onChange={(e) => setToolForm((f) => ({ ...f, howToUseBn: e.target.value }))}
                placeholder={tr(lang, "ব্যবহারের নিয়ম / টিপস...", "How to use tip...")}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={toolForm.platform}
                  onChange={(e) =>
                    setToolForm((f) => ({
                      ...f,
                      platform: e.target.value as typeof f.platform,
                    }))
                  }
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <option value="ALL">{tr(lang, "মোবাইল + পিসি", "Mobile + PC")}</option>
                  <option value="ANDROID">{tr(lang, "অ্যান্ড্রয়েড অ্যাপ", "Android App")}</option>
                  <option value="PC">{tr(lang, "পিসি / ওয়েব", "PC / Web")}</option>
                </select>
                <select
                  value={toolForm.pricing}
                  onChange={(e) =>
                    setToolForm((f) => ({
                      ...f,
                      pricing: e.target.value as typeof f.pricing,
                    }))
                  }
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <option value="FREE">{tr(lang, "১০০% ফ্রি", "100% Free")}</option>
                  <option value="FREEMIUM">{tr(lang, "ফ্রি + প্রো", "Free + Pro")}</option>
                </select>
              </div>

              <input
                type="url"
                value={toolForm.appDownloadUrl}
                onChange={(e) => setToolForm((f) => ({ ...f, appDownloadUrl: e.target.value }))}
                placeholder="Play Store Download URL (optional)"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
              />

              <input
                type="url"
                value={toolForm.websiteUrl}
                onChange={(e) => setToolForm((f) => ({ ...f, websiteUrl: e.target.value }))}
                placeholder="Official Website URL (optional)"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setToolModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  {tr(lang, "বাতিল", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={savingTool}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  {savingTool
                    ? tr(lang, "সেভ হচ্ছে...", "Saving...")
                    : editingToolId
                    ? tr(lang, "আপডেট করুন", "Update Tool")
                    : tr(lang, "যোগ করুন", "Add Tool")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT CATEGORY MODAL */}
      {catModalOpen && (
        <div className="fixed inset-0 z-[85] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {editingCatId
                  ? tr(lang, "স্কিল এডিট করুন", "Edit Skill")
                  : tr(lang, "নতুন স্কিল যোগ করুন", "Add New Skill")}
              </h2>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="p-5 space-y-3">
              <input
                type="text"
                required
                value={catForm.titleBn}
                onChange={(e) => setCatForm((f) => ({ ...f, titleBn: e.target.value }))}
                placeholder={tr(lang, "স্কিলের নাম (বাংলায়)", "Skill title (Bangla)")}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
              <input
                type="text"
                required
                value={catForm.titleEn}
                onChange={(e) => setCatForm((f) => ({ ...f, titleEn: e.target.value }))}
                placeholder="Skill Title (English)"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
              />
              <input
                type="text"
                required
                value={catForm.subtitleBn}
                onChange={(e) => setCatForm((f) => ({ ...f, subtitleBn: e.target.value }))}
                placeholder={tr(lang, "সংক্ষিপ্ত সাবটাইটেল", "Subtitle")}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
              <textarea
                rows={3}
                required
                value={catForm.descriptionBn}
                onChange={(e) => setCatForm((f) => ({ ...f, descriptionBn: e.target.value }))}
                placeholder={tr(lang, "স্কিলের বিবরণ...", "Description...")}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={catForm.featuredVideoUrl}
                onChange={(e) => setCatForm((f) => ({ ...f, featuredVideoUrl: e.target.value }))}
                placeholder={tr(lang, "মাস্টার ভিডিও লিংক (ঐচ্ছিক)", "Master video URL (optional)")}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-brand"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCatModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  {tr(lang, "বাতিল", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  {savingCat ? "..." : tr(lang, "সেভ করুন", "Save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
