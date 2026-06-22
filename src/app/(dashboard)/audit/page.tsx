"use client";

import { useState } from "react";
import { cn, formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { mockAuditLogs, type AuditLog } from "@/lib/mock-data";
import { motion } from "framer-motion";
import {
  Search,
  Download,
  User,
  Shield,
  FileText,
  Brain,
  Server,
  Clock,
  Globe,
} from "lucide-react";

type CategoryFilter = "all" | "user" | "admin" | "system" | "document" | "ai";

const categoryIcons: Record<string, React.ReactNode> = {
  user: <User className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-blue-600" />,
  admin: <Shield className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-purple-600" />,
  system: <Server className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-slate-600" />,
  document: <FileText className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-600" />,
  ai: <Brain className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-teal-600" />,
};

const categoryColors: Record<string, string> = {
  user: "bg-blue-50 text-blue-700",
  admin: "bg-purple-50 text-purple-700",
  system: "bg-slate-100 text-slate-700",
  document: "bg-amber-50 text-amber-700",
  ai: "bg-teal-50 text-teal-700",
};

export default function AuditPage() {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLogs = mockAuditLogs.filter((log) => {
    if (categoryFilter !== "all" && log.category !== categoryFilter) return false;
    if (searchQuery && !log.action.toLowerCase().includes(searchQuery.toLowerCase()) && !log.user.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Audit Logs"
        description="Track all system activities and user actions."
        action={
          <Button variant="outline" className="gap-1.5 sm:gap-2" size="sm">
            <Download className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            <span className="hidden xs:inline">Export Logs</span>
            <span className="xs:hidden">Export</span>
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4 sm:mb-6">
        <Input
          placeholder="Search logs..."
          icon={<Search className="w-4 h-4" />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:max-w-xs"
        />
        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-hide">
          {(["all", "user", "admin", "system", "document", "ai"] as CategoryFilter[]).map((c) => (
            <button
              key={c}
              onClick={() => setCategoryFilter(c)}
              className={cn(
                "px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-medium whitespace-nowrap transition-colors capitalize flex items-center gap-1 sm:gap-1.5 shrink-0",
                categoryFilter === c ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              {c !== "all" && categoryFilter !== c && categoryIcons[c]}
              {c === "all" ? "All" : c}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline View */}
      <Card padding="none">
        <div className="divide-y divide-slate-50">
          {filteredLogs.map((log, i) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="px-3 sm:px-5 py-3 sm:py-4 hover:bg-slate-50/50 transition-colors"
            >
              <div className="flex items-start gap-2 sm:gap-4">
                <Avatar name={log.user} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1 flex-wrap">
                    <span className="text-xs sm:text-sm font-medium text-slate-900">{log.user}</span>
                    <span className={cn("text-[9px] sm:text-[10px] font-semibold uppercase px-1 sm:px-1.5 py-0.5 rounded", categoryColors[log.category])}>
                      {log.category}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700">{log.action}</p>
                  <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5 line-clamp-2">{log.details}</p>
                  <div className="flex items-center gap-3 sm:gap-4 mt-1.5 sm:mt-2 flex-wrap">
                    <span className="flex items-center gap-1 text-[10px] sm:text-xs text-slate-400">
                      <Clock className="w-2.5 sm:w-3 h-2.5 sm:h-3 shrink-0" />
                      <span className="truncate">{formatDateTime(log.timestamp)}</span>
                    </span>
                    <span className="flex items-center gap-1 text-[10px] sm:text-xs text-slate-400">
                      <Globe className="w-2.5 sm:w-3 h-2.5 sm:h-3 shrink-0" />
                      {log.ip}
                    </span>
                    <Badge variant="outline" size="sm" className="text-[9px] sm:text-[10px]">{log.resource}</Badge>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}
