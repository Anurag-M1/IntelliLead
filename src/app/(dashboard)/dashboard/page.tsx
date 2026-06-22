"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import {
  dailyConversationsData,
  weeklyActivityData,
  monthlyGrowthData,
  aiUsageData,
  supportPerformanceData,
  mockAuditLogs,
} from "@/lib/mock-data";
import { formatNumber } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Users,
  Ticket,
  Calendar,
  FileText,
  Brain,
  DollarSign,
  TrendingUp,
  Upload,
  TicketPlus,
  CalendarPlus,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const stats = [
  { label: "Total Conversations", value: 3420, change: "+18.2%", up: true, icon: MessageSquare, color: "bg-primary-50 text-primary-600" },
  { label: "Active Users", value: 462, change: "+24.5%", up: true, icon: Users, color: "bg-secondary-50 text-secondary-600" },
  { label: "Open Tickets", value: 23, change: "-12.3%", up: false, icon: Ticket, color: "bg-accent-50 text-accent-600" },
  { label: "Appointments Today", value: 8, change: "+5.0%", up: true, icon: Calendar, color: "bg-purple-50 text-purple-600" },
  { label: "Documents Indexed", value: 1247, change: "+8.7%", up: true, icon: FileText, color: "bg-emerald-50 text-emerald-600" },
  { label: "AI Requests", value: 12840, change: "+32.1%", up: true, icon: Brain, color: "bg-indigo-50 text-indigo-600" },
  { label: "Monthly Cost", value: "$2,480", change: "-3.4%", up: false, icon: DollarSign, color: "bg-rose-50 text-rose-600" },
  { label: "Response Rate", value: "94.2%", change: "+2.1%", up: true, icon: TrendingUp, color: "bg-teal-50 text-teal-600" },
];

const quickActions = [
  { label: "Upload Document", icon: Upload, color: "bg-primary-600 hover:bg-primary-700", href: "/files" },
  { label: "Create Ticket", icon: TicketPlus, color: "bg-secondary-500 hover:bg-secondary-600", href: "/tickets" },
  { label: "Schedule Meeting", icon: CalendarPlus, color: "bg-accent-500 hover:bg-accent-600", href: "/appointments" },
  { label: "View Conversations", icon: Eye, color: "bg-purple-600 hover:bg-purple-700", href: "/conversations" },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function DashboardPage() {
  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <PageHeader
        title="Dashboard"
        description="Welcome back, Sarah. Here's what's happening today."
      />

      {/* Stats Grid - Responsive: 1 col mobile, 2 col sm, 4 col lg */}
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6">
        {stats.map((stat) => (
          <motion.div key={stat.label} variants={item}>
            <Card hover className="p-3 sm:p-4">
              <div className="flex items-start justify-between mb-2 sm:mb-3">
                <div className={`p-1.5 sm:p-2 rounded-lg ${stat.color}`}>
                  <stat.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <span
                  className={`flex items-center text-[10px] sm:text-xs font-medium ${
                    stat.up ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {stat.up ? <ArrowUpRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5" /> : <ArrowDownRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5" />}
                  {stat.change}
                </span>
              </div>
              <div className="text-lg sm:text-xl font-bold text-slate-900">
                {typeof stat.value === "number" ? formatNumber(stat.value) : stat.value}
              </div>
              <div className="text-[10px] sm:text-xs text-slate-500 mt-0.5 truncate">{stat.label}</div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <motion.div variants={item} className="lg:col-span-2">
          <Card padding="none" className="p-3 sm:p-4 md:p-5">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Daily Conversations</CardTitle>
              <Badge variant="info">This Week</Badge>
            </CardHeader>
            <div className="h-48 sm:h-56 md:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyConversationsData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={35} />
                  <Tooltip
                    contentStyle={{
                      background: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "11px",
                      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Area type="monotone" dataKey="conversations" stroke="#2563EB" fill="url(#colorConv)" strokeWidth={2} />
                  <Area type="monotone" dataKey="resolved" stroke="#14B8A6" fill="url(#colorRes)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card padding="none" className="p-3 sm:p-4 md:p-5 h-full">
            <CardHeader className="mb-2 sm:mb-3">
              <CardTitle className="text-sm sm:text-base">AI Usage</CardTitle>
            </CardHeader>
            <div className="h-36 sm:h-44 md:h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={aiUsageData}
                    cx="50%"
                    cy="50%"
                    innerRadius="45%"
                    outerRadius="70%"
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {aiUsageData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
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
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mt-2">
              {aiUsageData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-[10px] sm:text-xs text-slate-600 truncate">{item.name}</span>
                  <span className="text-[10px] sm:text-xs font-semibold text-slate-900 ml-auto">{item.value}%</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <motion.div variants={item}>
          <Card padding="none" className="p-3 sm:p-4 md:p-5">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Weekly Activity</CardTitle>
              <Badge variant="outline">Last 4 Weeks</Badge>
            </CardHeader>
            <div className="h-44 sm:h-52 md:h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyActivityData} barGap={2} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="week" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={35} />
                  <Tooltip
                    contentStyle={{
                      background: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "11px",
                    }}
                  />
                  <Bar dataKey="messages" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="tickets" fill="#14B8A6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="appointments" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card padding="none" className="p-3 sm:p-4 md:p-5">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Monthly Growth</CardTitle>
              <Badge variant="success">Trending Up</Badge>
            </CardHeader>
            <div className="h-44 sm:h-52 md:h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyGrowthData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={35} />
                  <Tooltip
                    contentStyle={{
                      background: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "11px",
                    }}
                  />
                  <Line type="monotone" dataKey="users" stroke="#2563EB" strokeWidth={2} dot={{ r: 3, fill: "#2563EB" }} />
                  <Line type="monotone" dataKey="conversations" stroke="#14B8A6" strokeWidth={2} dot={{ r: 3, fill: "#14B8A6" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Support Performance + Quick Actions + Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <motion.div variants={item}>
          <Card padding="none" className="p-3 sm:p-4 md:p-5 h-full">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Support Performance</CardTitle>
            </CardHeader>
            <div className="space-y-3 sm:space-y-4">
              {supportPerformanceData.map((item) => (
                <div key={item.metric}>
                  <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                    <span className="text-xs sm:text-sm text-slate-600">{item.metric}</span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-900">{item.value}%</span>
                  </div>
                  <div className="h-1.5 sm:h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        item.value >= item.target ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card padding="none" className="p-3 sm:p-4 md:p-5 h-full">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Quick Actions</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {quickActions.map((action) => (
                <a
                  key={action.label}
                  href={action.href}
                  className={`flex flex-col items-center gap-1.5 sm:gap-2.5 p-3 sm:p-4 rounded-xl text-white transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] ${action.color}`}
                >
                  <action.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="text-[10px] sm:text-xs font-medium text-center leading-tight">{action.label}</span>
                </a>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item} className="md:col-span-2 lg:col-span-1">
          <Card padding="none" className="p-3 sm:p-4 md:p-5 h-full">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Recent Activity</CardTitle>
            </CardHeader>
            <div className="space-y-2 sm:space-y-3">
              {mockAuditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-start gap-2 sm:gap-3">
                  <Avatar name={log.user} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm text-slate-900 truncate">{log.action}</p>
                    <p className="text-[10px] sm:text-xs text-slate-500 truncate">{log.user}</p>
                  </div>
                  <span className="text-[9px] sm:text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
