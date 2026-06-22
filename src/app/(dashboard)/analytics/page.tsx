"use client";

import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import {
  conversationVolumeData,
  monthlyGrowthData,
  aiUsageData,
  agentPerformanceData,
} from "@/lib/mock-data";
import { Avatar } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import { Download, FileText, FileSpreadsheet, File } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const resolutionData = [
  { month: "Aug", rate: 82 },
  { month: "Sep", rate: 85 },
  { month: "Oct", rate: 84 },
  { month: "Nov", rate: 87 },
  { month: "Dec", rate: 89 },
  { month: "Jan", rate: 92 },
];

const costData = [
  { month: "Aug", cost: 1800 },
  { month: "Sep", cost: 2100 },
  { month: "Oct", cost: 2050 },
  { month: "Nov", cost: 2300 },
  { month: "Dec", cost: 2650 },
  { month: "Jan", cost: 2480 },
];

const documentUsageData = [
  { name: "Policies", value: 35 },
  { name: "SOPs", value: 25 },
  { name: "FAQs", value: 20 },
  { name: "Contracts", value: 12 },
  { name: "Other", value: 8 },
];

const COLORS = ["#2563EB", "#14B8A6", "#F59E0B", "#8B5CF6", "#EC4899"];

const tooltipStyle = {
  contentStyle: {
    background: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    fontSize: "11px",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
  },
};

export default function AnalyticsPage() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Analytics"
        description="Comprehensive insights into your operations and performance."
        action={
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <Button variant="outline" size="sm" className="gap-1 sm:gap-1.5 text-xs">
              <FileText className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> 
              <span className="hidden xs:inline">PDF</span>
            </Button>
            <Button variant="outline" size="sm" className="gap-1 sm:gap-1.5 text-xs">
              <FileSpreadsheet className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> 
              <span className="hidden xs:inline">Excel</span>
            </Button>
            <Button variant="outline" size="sm" className="gap-1 sm:gap-1.5 text-xs">
              <File className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> 
              <span className="hidden xs:inline">CSV</span>
            </Button>
          </div>
        }
      />

      {/* Conversation Volume + User Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <Card padding="none" className="p-3 sm:p-4 md:p-5">
          <CardHeader className="mb-3 sm:mb-4">
            <CardTitle className="text-sm sm:text-base">Conversation Volume</CardTitle>
            <Badge variant="info">6 Months</Badge>
          </CardHeader>
          <div className="h-52 sm:h-60 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conversationVolumeData} barGap={2} margin={{ top: 5, right: 5, bottom: 0, left: -15 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={35} />
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "10px", paddingTop: "8px" }} />
                <Bar dataKey="whatsapp" name="WhatsApp" fill="#2563EB" radius={[3, 3, 0, 0]} stackId="a" />
                <Bar dataKey="email" name="Email" fill="#14B8A6" radius={[0, 0, 0, 0]} stackId="a" />
                <Bar dataKey="web" name="Web" fill="#F59E0B" radius={[3, 3, 0, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="none" className="p-3 sm:p-4 md:p-5">
          <CardHeader className="mb-3 sm:mb-4">
            <CardTitle className="text-sm sm:text-base">User Growth</CardTitle>
            <Badge variant="success">+24.5%</Badge>
          </CardHeader>
          <div className="h-52 sm:h-60 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyGrowthData} margin={{ top: 5, right: 5, bottom: 0, left: -15 }}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={35} />
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="users" stroke="#2563EB" fill="url(#colorUsers)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Resolution Rate + AI Usage + Cost Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <Card padding="none" className="p-3 sm:p-4 md:p-5">
          <CardHeader className="mb-3 sm:mb-4">
            <CardTitle className="text-sm sm:text-base">Resolution Rate</CardTitle>
            <Badge variant="success">92%</Badge>
          </CardHeader>
          <div className="h-44 sm:h-52 md:h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={resolutionData} margin={{ top: 5, right: 5, bottom: 0, left: -15 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis domain={[75, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={30} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="rate" stroke="#22C55E" strokeWidth={2.5} dot={{ r: 3, fill: "#22C55E" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="none" className="p-3 sm:p-4 md:p-5">
          <CardHeader className="mb-3 sm:mb-4">
            <CardTitle className="text-sm sm:text-base">AI Usage</CardTitle>
          </CardHeader>
          <div className="h-36 sm:h-44 md:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={aiUsageData} cx="50%" cy="50%" innerRadius="40%" outerRadius="65%" paddingAngle={4} dataKey="value">
                  {aiUsageData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mt-1">
            {aiUsageData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[10px] sm:text-xs text-slate-600 truncate">{item.name}</span>
                <span className="text-[10px] sm:text-xs font-semibold text-slate-900 ml-auto">{item.value}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="none" className="p-3 sm:p-4 md:p-5 md:col-span-2 lg:col-span-1">
          <CardHeader className="mb-3 sm:mb-4">
            <CardTitle className="text-sm sm:text-base">Cost Analysis</CardTitle>
          </CardHeader>
          <div className="h-44 sm:h-52 md:h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costData} margin={{ top: 5, right: 5, bottom: 0, left: -15 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={35} />
                <Tooltip {...tooltipStyle} formatter={(value) => [`$${value}`, "Cost"]} />
                <Bar dataKey="cost" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Agent Performance + Document Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <Card padding="none" className="p-3 sm:p-4 md:p-5">
          <CardHeader className="mb-3 sm:mb-4">
            <CardTitle className="text-sm sm:text-base">Agent Performance</CardTitle>
          </CardHeader>
          <div className="space-y-3 sm:space-y-4">
            {agentPerformanceData.map((agent, i) => (
              <div key={agent.name} className="flex items-center gap-2 sm:gap-4 p-2 sm:p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary-100 text-primary-700 text-xs sm:text-sm font-bold shrink-0">
                  {i + 1}
                </div>
                <Avatar name={agent.name} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-slate-900 truncate">{agent.name}</p>
                  <div className="flex items-center gap-2 sm:gap-4 mt-0.5 sm:mt-1 flex-wrap">
                    <span className="text-[10px] sm:text-xs text-slate-500">{agent.resolved} resolved</span>
                    <span className="text-[10px] sm:text-xs text-slate-500">{agent.avgTime} min avg</span>
                    <span className="text-[10px] sm:text-xs text-emerald-600 font-medium">{agent.satisfaction}% sat</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-base sm:text-lg font-bold text-primary-600">{agent.resolved}</div>
                  <div className="text-[9px] sm:text-[10px] text-slate-400">resolved</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="none" className="p-3 sm:p-4 md:p-5">
          <CardHeader className="mb-3 sm:mb-4">
            <CardTitle className="text-sm sm:text-base">Document Usage</CardTitle>
          </CardHeader>
          <div className="h-52 sm:h-60 md:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={documentUsageData} 
                  cx="50%" 
                  cy="50%" 
                  outerRadius="75%" 
                  dataKey="value" 
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={{ stroke: "#94a3b8", strokeWidth: 1 }}
                >
                  {documentUsageData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
