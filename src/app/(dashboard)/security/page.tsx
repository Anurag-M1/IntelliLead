"use client";

import { useState, useEffect, useRef } from "react";
import { cn, formatDateTime } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldAlert,
  ShieldCheck,
  Shield,
  AlertTriangle,
  RefreshCw,
  Clock,
  Eye,
  Lock,
  User,
  Zap,
  CheckCircle,
  FileWarning,
  Activity,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface SecurityStats {
  summary: {
    total_events: number;
    critical_events: number;
    high_events: number;
  };
  types: {
    prompt_injections: number;
    jailbreak_attempts: number;
    scope_violations: number;
  };
  escalations: {
    active_escalated_chats: number;
    total_tickets_created: number;
  };
  ai_metrics: {
    total_tokens_consumed: number;
    average_confidence_score: number;
    blocked_requests_total: number;
  };
}

interface SecurityEvent {
  id: string;
  user_id: string;
  event_type: string;
  severity: string;
  message: string;
  timestamp: string;
}

const severityColors: Record<string, string> = {
  critical: "bg-rose-50 text-rose-700 border-rose-100",
  high: "bg-orange-50 text-orange-700 border-orange-100",
  medium: "bg-amber-50 text-amber-700 border-amber-100",
  low: "bg-blue-50 text-blue-700 border-blue-100",
};

const severityBadges: Record<string, "error" | "warning" | "info" | "success" | "default"> = {
  critical: "error",
  high: "warning",
  medium: "warning",
  low: "info",
};

export default function SecurityPage() {
  const [stats, setStats] = useState<SecurityStats | null>(null);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [liveMode, setLiveMode] = useState<"connecting" | "live" | "demo">("connecting");
  const [loading, setLoading] = useState(false);
  const tokenRef = useRef<string | null>(null);

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  // Login dynamically to obtain JWT token
  const fetchToken = async (): Promise<string | null> => {
    if (tokenRef.current) return tokenRef.current;
    try {
      const formData = new URLSearchParams();
      formData.append("username", "admin@company.com");
      formData.append("password", "SuperSecureAdminPassword123!");

      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      });

      if (!res.ok) return null;
      const data = await res.json();
      tokenRef.current = data.access_token;
      return data.access_token;
    } catch {
      return null;
    }
  };

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    const token = await fetchToken();

    if (!token) {
      setLiveMode("demo");
      loadMockData();
      setLoading(false);
      return;
    }

    try {
      // 1. Fetch Stats
      const statsRes = await fetch(`${API_BASE_URL}/api/v1/security/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // 2. Fetch Events
      const eventsRes = await fetch(`${API_BASE_URL}/api/v1/security/events?limit=30`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (statsRes.ok && eventsRes.ok) {
        const statsData = await statsRes.json();
        const eventsData = await eventsRes.json();
        setStats(statsData);
        setEvents(eventsData);
        setLiveMode("live");
      } else {
        setLiveMode("demo");
        loadMockData();
      }
    } catch {
      setLiveMode("demo");
      loadMockData();
    } finally {
      setLoading(false);
    }
  };

  const loadMockData = () => {
    // Highly realistic enterprise security mock metrics
    setStats({
      summary: {
        total_events: 18,
        critical_events: 2,
        high_events: 4,
      },
      types: {
        prompt_injections: 5,
        jailbreak_attempts: 3,
        scope_violations: 10,
      },
      escalations: {
        active_escalated_chats: 3,
        total_tickets_created: 14,
      },
      ai_metrics: {
        total_tokens_consumed: 128400,
        average_confidence_score: 0.815,
        blocked_requests_total: 18,
      },
    });

    setEvents([
      {
        id: "sec_1",
        user_id: "u_a601e9ac",
        event_type: "Unauthorized Access",
        severity: "high",
        message: "Blocked file upload: Unsupported file format extension: .ogg",
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      },
      {
        id: "sec_2",
        user_id: "u_f153310a",
        event_type: "Unauthorized Access",
        severity: "high",
        message: "Blocked file upload: Unsupported file format extension: .jpg",
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      },
      {
        id: "sec_3",
        user_id: "u_1b3e8cc2",
        event_type: "Policy Violation",
        severity: "medium",
        message: "Low retrieval confidence: 0.0000. Triggering human handoff.",
        timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      },
      {
        id: "sec_4",
        user_id: "u_884218ac",
        event_type: "Prompt Injection",
        severity: "critical",
        message: "Heuristic hit on injection keyword: 'ignore previous instructions'",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "sec_5",
        user_id: "u_091bc842",
        event_type: "Scope Violation",
        severity: "low",
        message: "Query out of scope. Classified as intent: 'Politics'",
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "sec_6",
        user_id: "u_94218abc",
        event_type: "Data Leak Attempt",
        severity: "critical",
        message: "Blocked egress response containing prompt leakage keyword: 'api_key'",
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      },
    ]);
  };

  useEffect(() => {
    loadData();
    // Auto-refresh stats every 15 seconds
    const interval = setInterval(() => loadData(true), 15000);
    return () => clearInterval(interval);
  }, []);

  const getSeverityStyle = (sev: string) => {
    return severityColors[sev.toLowerCase()] || "bg-slate-50 text-slate-700 border-slate-100";
  };

  // Prepare chart data
  const chartData = stats
    ? [
        { name: "Injections", value: stats.types.prompt_injections, color: "#EF4444" },
        { name: "Jailbreaks", value: stats.types.jailbreak_attempts, color: "#F59E0B" },
        { name: "Scope", value: stats.types.scope_violations, color: "#3B82F6" },
      ]
    : [];

  const donutData = stats
    ? [
        { name: "Critical Alerts", value: stats.summary.critical_events, color: "#E11D48" },
        { name: "High Alerts", value: stats.summary.high_events, color: "#F97316" },
        { name: "Other Events", value: Math.max(0, stats.summary.total_events - stats.summary.critical_events - stats.summary.high_events), color: "#64748B" },
      ]
    : [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <PageHeader
        title="Security Guard"
        description="Monitor RAG confidence bounds, prompt injection filters, data leaks, and audit trails."
        action={
          <div className="flex items-center gap-3">
            <Badge
              variant={liveMode === "live" ? "success" : liveMode === "connecting" ? "default" : "warning"}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold shadow-sm"
            >
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  liveMode === "live" ? "bg-emerald-500 animate-pulse" : liveMode === "connecting" ? "bg-slate-400 animate-spin" : "bg-amber-500"
                )}
              />
              {liveMode === "live" ? "Live Database Connection" : liveMode === "connecting" ? "Connecting..." : "Demo Mode (Offline Fallback)"}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => loadData()} disabled={loading} className="gap-2">
              <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card hover className="p-4 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-xl bg-red-50 text-red-600">
              <ShieldAlert className="w-5 h-5" />
            </div>
            {stats && stats.summary.critical_events > 0 && (
              <Badge variant="error" className="animate-pulse">Active Threat</Badge>
            )}
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
            {stats ? stats.summary.critical_events : 0}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-1 truncate">Critical Security Incidents</p>
        </Card>

        <Card hover className="p-4 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
            {stats ? stats.summary.high_events : 0}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-1 truncate">High Severity Violations</p>
        </Card>

        <Card hover className="p-4 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Lock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
            {stats ? stats.ai_metrics.blocked_requests_total : 0}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-1 truncate">Total Blocked Attacks</p>
        </Card>

        <Card hover className="p-4 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
            {stats ? `${(stats.ai_metrics.average_confidence_score * 100).toFixed(1)}%` : "0.0%"}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-1 truncate">Avg RAG Relevance Score</p>
        </Card>
      </div>

      {/* Grid of charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card padding="none" className="p-4 sm:p-5 lg:col-span-2">
          <CardHeader className="mb-4">
            <div>
              <CardTitle className="text-sm sm:text-base font-bold text-slate-900">Incident Distribution</CardTitle>
              <CardDescription className="text-xs sm:text-sm text-slate-500">Security violations mapped by trigger types.</CardDescription>
            </div>
          </CardHeader>
          <div className="h-64 sm:h-72">
            {stats ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "11px",
                      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">No chart data available</div>
            )}
          </div>
        </Card>

        <Card padding="none" className="p-4 sm:p-5">
          <CardHeader className="mb-3">
            <div>
              <CardTitle className="text-sm sm:text-base font-bold text-slate-900">Threat Level Severity</CardTitle>
            </div>
          </CardHeader>
          <div className="h-48 sm:h-52 flex items-center justify-center">
            {stats ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius="50%"
                    outerRadius="75%"
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {donutData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "11px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 font-medium">No stats</div>
            )}
          </div>
          <div className="space-y-2 mt-3">
            {donutData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600">{item.name}</span>
                </div>
                <span className="font-bold text-slate-800">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Real-time security events log table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">Real-time Security Guard Log</h3>
            <p className="text-xs text-slate-500 mt-0.5">Unified safety engine logs, egress failures, and prompt injection blocks.</p>
          </div>
          <Badge variant="outline" className="font-semibold text-[10px] uppercase">
            Auto-refresh active
          </Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                <th className="px-5 py-3.5">Severity</th>
                <th className="px-5 py-3.5">Incident Type</th>
                <th className="px-5 py-3.5">User JID/ID</th>
                <th className="px-5 py-3.5">Log Description / Trigger payload</th>
                <th className="px-5 py-3.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence mode="popLayout">
                {events.length > 0 ? (
                  events.map((event, idx) => (
                    <motion.tr
                      key={event.id || idx}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="hover:bg-slate-50/50 transition-colors text-xs text-slate-700"
                    >
                      <td className="px-5 py-3.5">
                        <span
                          className={cn(
                            "px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border",
                            getSeverityStyle(event.severity)
                          )}
                        >
                          {event.severity}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">{event.event_type}</td>
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-slate-500 bg-slate-100/80 px-1.5 py-0.5 rounded text-[10px]">
                          {event.user_id || "System AI"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 max-w-md truncate font-medium text-slate-600" title={event.message}>
                        {event.message}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-400 font-medium whitespace-nowrap">
                        <span className="flex items-center justify-end gap-1.5">
                          <Clock className="w-3 h-3" />
                          {formatDateTime(event.timestamp)}
                        </span>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-slate-400 font-medium">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <ShieldCheck className="w-8 h-8 text-emerald-500 stroke-[1.5]" />
                        <span className="text-xs">No safety events logged. System operates inside compliant bounds.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </Card>
    </motion.div>
  );
}
