"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  Activity,
  BarChart3,
  Download,
  RefreshCw,
  ShieldAlert,
  Lock,
  ArrowLeft,
  Search,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { CATEGORY_MAP, getToolById } from "@/config/toolsRegistry";
import { downloadText } from "@/lib/utils";
import type { ProfileRow, ToolUsageLogRow, UserRole } from "@/types/database";

type DateRangeFilter = "all" | "30d" | "7d" | "today";

export function AdminDashboardClient() {
  const { user, profile, loading, openAuthModal, supabaseConfigured } = useAuth();
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [logs, setLogs] = useState<ToolUsageLogRow[]>([]);
  const [fetching, setFetching] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logSearch, setLogSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeFilter>("all");

  const fetchAnalytics = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || profile?.role !== "admin") return;

    setFetching(true);
    setError(null);
    try {
      const [profilesRes, logsRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("tool_usage_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(3000),
      ]);

      if (profilesRes.error) throw profilesRes.error;
      if (logsRes.error) throw logsRes.error;

      setProfiles((profilesRes.data ?? []) as ProfileRow[]);
      setLogs((logsRes.data ?? []) as ToolUsageLogRow[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load admin analytics."
      );
    } finally {
      setFetching(false);
    }
  }, [profile?.role]);

  useEffect(() => {
    if (profile?.role === "admin") {
      fetchAnalytics();
    }
  }, [profile?.role, fetchAnalytics]);

  const rangedLogs = useMemo(() => {
    if (dateRange === "all") return logs;
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const cutoff =
      dateRange === "today"
        ? now - dayMs
        : dateRange === "7d"
        ? now - 7 * dayMs
        : now - 30 * dayMs;
    return logs.filter((l) => new Date(l.created_at).getTime() >= cutoff);
  }, [logs, dateRange]);

  const metrics = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const activeToday = profiles.filter(
      (p) => now - new Date(p.last_seen_at).getTime() <= dayMs
    ).length;
    const active7d = profiles.filter(
      (p) => now - new Date(p.last_seen_at).getTime() <= 7 * dayMs
    ).length;
    const active30d = profiles.filter(
      (p) => now - new Date(p.last_seen_at).getTime() <= 30 * dayMs
    ).length;

    const toolCounts: Record<string, number> = {};
    const categoryCounts: Record<string, number> = {};
    const userRunCounts: Record<string, number> = {};

    for (const log of rangedLogs) {
      toolCounts[log.tool_id] = (toolCounts[log.tool_id] ?? 0) + 1;
      categoryCounts[log.category] = (categoryCounts[log.category] ?? 0) + 1;
      userRunCounts[log.user_id] = (userRunCounts[log.user_id] ?? 0) + 1;
    }

    const topTools = Object.entries(toolCounts)
      .map(([toolId, count]) => ({
        toolId,
        name: getToolById(toolId)?.name ?? toolId,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const byCategory = Object.entries(categoryCounts)
      .map(([categoryId, count]) => ({
        categoryId,
        label:
          CATEGORY_MAP[categoryId as keyof typeof CATEGORY_MAP]?.label ??
          categoryId,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    // 14-day daily trend (always from all logs for clean trend view)
    const dailyMap: Record<string, number> = {};
    const trendDays: Array<{ date: string; label: string; count: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now - i * dayMs);
      const key = d.toISOString().slice(0, 10);
      dailyMap[key] = 0;
      trendDays.push({
        date: key,
        label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        count: 0,
      });
    }
    for (const log of logs) {
      const key = log.created_at.slice(0, 10);
      if (key in dailyMap) dailyMap[key] += 1;
    }
    trendDays.forEach((d) => {
      d.count = dailyMap[d.date] ?? 0;
    });

    return {
      totalUsers: profiles.length,
      activeToday,
      active7d,
      active30d,
      totalRequests: rangedLogs.length,
      topTools,
      byCategory,
      userRunCounts,
      trendDays,
    };
  }, [profiles, logs, rangedLogs]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    if (!q) return rangedLogs.slice(0, 100);
    return rangedLogs
      .filter(
        (l) =>
          l.user_email.toLowerCase().includes(q) ||
          l.tool_id.toLowerCase().includes(q) ||
          l.category.toLowerCase().includes(q)
      )
      .slice(0, 100);
  }, [rangedLogs, logSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter(
      (p) =>
        p.email.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
    );
  }, [profiles, userSearch]);

  const handleToggleRole = async (target: ProfileRow) => {
    if (target.id === user?.id) {
      setError("You cannot demote your own currently signed-in admin account.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const nextRole: UserRole = target.role === "admin" ? "user" : "admin";
    setUpdatingUserId(target.id);
    setError(null);
    try {
      const { error: updateErr } = await supabase
        .from("profiles")
        .update({ role: nextRole })
        .eq("id", target.id);
      if (updateErr) throw updateErr;
      setProfiles((prev) =>
        prev.map((p) => (p.id === target.id ? { ...p, role: nextRole } : p))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update user role."
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleExportActivityCsv = () => {
    const header = [
      "id",
      "user_email",
      "tool_id",
      "tool_name",
      "category",
      "created_at",
    ];
    const rows = rangedLogs.map((l) => [
      l.id,
      `"${l.user_email.replaceAll('"', '""')}"`,
      l.tool_id,
      `"${(getToolById(l.tool_id)?.name ?? l.tool_id).replaceAll('"', '""')}"`,
      l.category,
      l.created_at,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    downloadText(
      csv,
      `utilityhub-activity-${dateRange}-${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv;charset=utf-8"
    );
  };

  const handleExportUsersCsv = () => {
    const header = ["id", "email", "role", "created_at", "last_seen_at", "runs_in_range"];
    const rows = profiles.map((p) => [
      p.id,
      `"${p.email.replaceAll('"', '""')}"`,
      p.role,
      p.created_at,
      p.last_seen_at,
      String(metrics.userRunCounts[p.id] ?? 0),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    downloadText(
      csv,
      `utilityhub-users-${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv;charset=utf-8"
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-500">
        Verifying administrator permissions...
      </div>
    );
  }

  if (!supabaseConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-amber-500" />
        <h1 className="text-xl font-bold">Supabase Not Configured</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code>{" "}
          and execute <code>supabase/schema.sql</code> to enable Admin Analytics.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Tools
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Lock className="mx-auto mb-3 h-10 w-10 text-brand-600" />
        <h1 className="text-xl font-bold">Admin Sign-In Required</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Please sign in with an administrator account to access usage
          analytics.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal("Sign in with your admin email.")}
          className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (profile?.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-rose-500" />
        <h1 className="text-xl font-bold">Access Denied (403)</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Your account (<strong>{user.email}</strong>) has role{" "}
          <code>{profile?.role ?? "user"}</code>. Only users with{" "}
          <code>role = &apos;admin&apos;</code> in <code>public.profiles</code>{" "}
          can view this dashboard.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-800"
        >
          <ArrowLeft className="h-4 w-4" /> Return to Dashboard
        </Link>
      </div>
    );
  }

  const maxToolCount = Math.max(
    1,
    ...(metrics.topTools.map((t) => t.count) || [1])
  );
  const maxCatCount = Math.max(
    1,
    ...(metrics.byCategory.map((c) => c.count) || [1])
  );
  const maxTrendCount = Math.max(
    1,
    ...(metrics.trendDays.map((d) => d.count) || [1])
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Admin Analytics Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time user metrics, trends & role management via Supabase RLS
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {(
              [
                ["all", "All Time"],
                ["30d", "30d"],
                ["7d", "7d"],
                ["today", "24h"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDateRange(id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  dateRange === id
                    ? "bg-brand-600 text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={fetching}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${fetching ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportActivityCsv}
            disabled={rangedLogs.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Activity CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          ["Total Users", metrics.totalUsers, Users],
          ["Active Today", metrics.activeToday, Activity],
          ["Active (7 Days)", metrics.active7d, Activity],
          ["Active (30 Days)", metrics.active30d, Activity],
          [
            `Tool Runs (${dateRange === "all" ? "All" : dateRange})`,
            metrics.totalRequests,
            BarChart3,
          ],
        ].map(([label, val, Icon]) => {
          const KpiIcon = Icon as React.ComponentType<{ className?: string }>;
          return (
            <div
              key={String(label)}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{String(label)}</span>
                <KpiIcon className="h-4 w-4 text-brand-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                {Number(val).toLocaleString()}
              </p>
            </div>
          );
        })}
      </div>

      {/* 14-Day Daily Trend Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold">Daily Tool Requests (Last 14 Days)</h2>
          <span className="text-xs text-slate-500">
            Peak: {maxTrendCount} runs/day
          </span>
        </div>
        <div className="flex h-36 items-end gap-1.5 sm:gap-2">
          {metrics.trendDays.map((d) => {
            const pct = Math.max(4, Math.round((d.count / maxTrendCount) * 100));
            return (
              <div
                key={d.date}
                className="group flex flex-1 flex-col items-center gap-1.5"
              >
                <span className="text-[10px] font-bold text-slate-500 opacity-0 transition group-hover:opacity-100">
                  {d.count}
                </span>
                <div className="flex h-24 w-full items-end rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800/70">
                  <div
                    className="w-full rounded-md bg-brand-600 transition-all group-hover:bg-brand-500"
                    style={{ height: d.count === 0 ? "4%" : `${pct}%` }}
                    title={`${d.label}: ${d.count} runs`}
                  />
                </div>
                <span className="hidden text-[10px] text-slate-400 sm:block">
                  {d.label.split(" ")[1]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts: Top Tools & Category Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-sm font-bold">Most Used Tools</h2>
          {metrics.topTools.length === 0 ? (
            <p className="text-xs text-slate-500">No tool activity logged yet.</p>
          ) : (
            <div className="space-y-3">
              {metrics.topTools.map((t) => (
                <div key={t.toolId} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {t.name}
                    </span>
                    <span className="font-bold">{t.count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${(t.count / maxToolCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-sm font-bold">Usage by Category</h2>
          {metrics.byCategory.length === 0 ? (
            <p className="text-xs text-slate-500">No category data logged yet.</p>
          ) : (
            <div className="space-y-3">
              {metrics.byCategory.map((c) => (
                <div key={c.categoryId} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {c.label}
                    </span>
                    <span className="font-bold">{c.count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${(c.count / maxCatCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Registered Users & Role Management */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <UserCog className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold">
              Registered Users ({profiles.length})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search user email or role..."
                className="rounded-xl border border-slate-200 py-1.5 pl-8 pr-3 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <button
              type="button"
              onClick={handleExportUsersCsv}
              disabled={profiles.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Users CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Runs</th>
                <th className="py-2.5 pr-4">Joined</th>
                <th className="py-2.5 pr-4">Last Seen</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-4 font-medium">{p.email}</td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        p.role === "admin"
                          ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {p.role === "admin" && <ShieldCheck className="h-3 w-3" />}
                      {p.role}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 font-semibold">
                    {metrics.userRunCounts[p.id] ?? 0}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-500">
                    {new Date(p.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-500">
                    {new Date(p.last_seen_at).toLocaleString()}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      disabled={updatingUserId === p.id || p.id === user.id}
                      onClick={() => handleToggleRole(p)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      {p.id === user.id
                        ? "Current You"
                        : p.role === "admin"
                        ? "Demote to User"
                        : "Make Admin"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold">Recent Activity Log</h2>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Filter by email, tool, category..."
              className="w-full rounded-xl border border-slate-200 py-1.5 pl-8 pr-3 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">User Email</th>
                <th className="py-2.5 pr-4">Tool Name</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-500">
                    No matching activity records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-medium">{log.user_email}</td>
                    <td className="py-2.5 pr-4">
                      {getToolById(log.tool_id)?.name ?? log.tool_id}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium dark:bg-slate-800">
                        {log.category}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-500">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
