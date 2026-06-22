"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { motion } from "framer-motion";
import {
  Brain,
  CheckCircle2,
  XCircle,
  Activity,
  Zap,
  Save,
  History,
  Thermometer,
  Layers,
  MessageSquare,
  BarChart3,
} from "lucide-react";

interface Provider {
  id: string;
  name: string;
  description: string;
  status: "active" | "available" | "error";
  model: string;
  usage: number;
  costPerRequest: string;
}

const providers: Provider[] = [
  { id: "anthropic", name: "Anthropic Claude", description: "Advanced reasoning and analysis", status: "active", model: "claude-3.5-sonnet", usage: 45, costPerRequest: "$0.003" },
  { id: "openai", name: "OpenAI GPT", description: "Versatile language understanding", status: "available", model: "gpt-4o", usage: 30, costPerRequest: "$0.005" },
  { id: "gemini", name: "Google Gemini", description: "Multimodal AI capabilities", status: "available", model: "gemini-1.5-pro", usage: 15, costPerRequest: "$0.002" },
  { id: "grok", name: "xAI Grok", description: "Real-time knowledge and analysis", status: "error", model: "grok-2", usage: 10, costPerRequest: "$0.004" },
];

const promptVersions = [
  { version: "v3.2", date: "Jan 20, 2025", author: "Sarah Johnson", description: "Updated greeting and escalation flow" },
  { version: "v3.1", date: "Jan 18, 2025", author: "Sarah Johnson", description: "Added contract dispute handling" },
  { version: "v3.0", date: "Jan 10, 2025", author: "Sarah Johnson", description: "Major prompt restructure for better accuracy" },
  { version: "v2.5", date: "Dec 15, 2024", author: "Michael Chen", description: "Added shipping and logistics context" },
];

export default function AISettingsPage() {
  const [selectedProvider, setSelectedProvider] = useState("anthropic");
  const [temperature, setTemperature] = useState(0.7);
  const [contextWindow, setContextWindow] = useState(8);
  const [topK, setTopK] = useState(5);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="AI Configuration"
        description="Manage AI providers, prompts, and retrieval settings."
        action={
          <Button className="gap-1.5 sm:gap-2" size="sm">
            <Save className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            <span className="hidden xs:inline">Save Changes</span>
            <span className="xs:hidden">Save</span>
          </Button>
        }
      />

      {/* Usage Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
        <Card padding="sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-primary-50 shrink-0">
              <Brain className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-primary-600" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-bold text-slate-900">12.8K</p>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate">Total Requests</p>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-secondary-50 shrink-0">
              <Zap className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-secondary-600" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-bold text-slate-900">1.2s</p>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate">Avg Response</p>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-emerald-50 shrink-0">
              <Activity className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-bold text-slate-900">99.2%</p>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate">Uptime</p>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-accent-50 shrink-0">
              <BarChart3 className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-accent-600" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-bold text-slate-900">89%</p>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate">Accuracy</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Left Column */}
        <div className="xl:col-span-2 space-y-4 sm:space-y-6">
          {/* AI Providers */}
          <Card padding="none" className="p-3 sm:p-4 md:p-5">
            <CardHeader className="mb-3 sm:mb-4">
              <div>
                <CardTitle className="text-sm sm:text-base">AI Providers</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Select and configure your AI engine.</CardDescription>
              </div>
            </CardHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {providers.map((provider) => (
                <button
                  key={provider.id}
                  onClick={() => setSelectedProvider(provider.id)}
                  className={cn(
                    "p-3 sm:p-4 rounded-xl border-2 text-left transition-all duration-150",
                    selectedProvider === provider.id
                      ? "border-primary-500 bg-primary-50/50"
                      : "border-slate-200 hover:border-slate-300"
                  )}
                >
                  <div className="flex items-start justify-between mb-1.5 sm:mb-2">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Brain className={cn("w-4 sm:w-5 h-4 sm:h-5", selectedProvider === provider.id ? "text-primary-600" : "text-slate-400")} />
                      <span className="font-semibold text-xs sm:text-sm text-slate-900">{provider.name}</span>
                    </div>
                    {provider.status === "active" ? (
                      <CheckCircle2 className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-emerald-500 shrink-0" />
                    ) : provider.status === "error" ? (
                      <XCircle className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-red-500 shrink-0" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-slate-300" />
                    )}
                  </div>
                  <p className="text-[10px] sm:text-xs text-slate-500 mb-1.5 sm:mb-2 line-clamp-1">{provider.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] sm:text-[10px] font-mono bg-slate-100 px-1 sm:px-1.5 py-0.5 rounded text-slate-500 truncate max-w-[80px] sm:max-w-none">{provider.model}</span>
                    <span className="text-[10px] sm:text-xs text-slate-500 shrink-0">{provider.costPerRequest}/req</span>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* System Prompt */}
          <Card padding="none" className="p-3 sm:p-4 md:p-5">
            <CardHeader className="mb-3 sm:mb-4">
              <div>
                <CardTitle className="text-sm sm:text-base">System Prompt</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Configure the AI system behavior prompt.</CardDescription>
              </div>
              <Badge variant="info" size="sm">v3.2</Badge>
            </CardHeader>
            <textarea
              className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-slate-200 text-xs sm:text-sm font-mono resize-none bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all"
              rows={10}
              defaultValue={`You are a helpful customer support assistant for [Organization Name]. You assist customers with inquiries about permits, logistics, transport services, and general support.

GUIDELINES:
- Be professional, courteous, and concise
- Always verify customer identity before sharing sensitive information
- If you cannot answer a question, offer to escalate to a human agent
- Use the knowledge base to provide accurate, up-to-date information
- For appointment scheduling, check available slots before confirming
- For billing inquiries, always reference the relevant invoice or contract
- Respond in the customer's preferred language when possible

ESCALATION RULES:
- Escalate immediately for: complaints, legal matters, security issues
- Offer escalation for: complex billing disputes, policy exceptions
- Auto-resolve: FAQs, status inquiries, general information`}
            />
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-4 sm:space-y-6">
          {/* Model Settings */}
          <Card padding="none" className="p-3 sm:p-4 md:p-5">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Model Settings</CardTitle>
            </CardHeader>
            <div className="space-y-4 sm:space-y-5">
              {/* Temperature */}
              <div>
                <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                  <label className="text-xs sm:text-sm font-medium text-slate-700 flex items-center gap-1 sm:gap-1.5">
                    <Thermometer className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400" />
                    Temperature
                  </label>
                  <span className="text-xs sm:text-sm font-mono text-primary-600">{temperature}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-primary-600"
                />
                <div className="flex justify-between text-[9px] sm:text-[10px] text-slate-400 mt-0.5">
                  <span>Precise</span>
                  <span>Creative</span>
                </div>
              </div>

              {/* Context Window */}
              <div>
                <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                  <label className="text-xs sm:text-sm font-medium text-slate-700 flex items-center gap-1 sm:gap-1.5">
                    <Layers className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400" />
                    Context Messages
                  </label>
                  <span className="text-xs sm:text-sm font-mono text-primary-600">{contextWindow}</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  step="1"
                  value={contextWindow}
                  onChange={(e) => setContextWindow(parseInt(e.target.value))}
                  className="w-full accent-primary-600"
                />
                <div className="flex justify-between text-[9px] sm:text-[10px] text-slate-400 mt-0.5">
                  <span>2 messages</span>
                  <span>20 messages</span>
                </div>
              </div>

              {/* Top K Retrieval */}
              <div>
                <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                  <label className="text-xs sm:text-sm font-medium text-slate-700 flex items-center gap-1 sm:gap-1.5">
                    <MessageSquare className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400" />
                    Top-K Retrieval
                  </label>
                  <span className="text-xs sm:text-sm font-mono text-primary-600">{topK}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  step="1"
                  value={topK}
                  onChange={(e) => setTopK(parseInt(e.target.value))}
                  className="w-full accent-primary-600"
                />
                <div className="flex justify-between text-[9px] sm:text-[10px] text-slate-400 mt-0.5">
                  <span>1 chunk</span>
                  <span>15 chunks</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Prompt Version History */}
          <Card padding="none" className="p-3 sm:p-4 md:p-5">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="flex items-center gap-1 sm:gap-1.5 text-sm sm:text-base">
                <History className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
                Version History
              </CardTitle>
            </CardHeader>
            <div className="space-y-2 sm:space-y-3">
              {promptVersions.map((v, i) => (
                <div
                  key={v.version}
                  className={cn(
                    "p-2 sm:p-3 rounded-lg border transition-colors",
                    i === 0 ? "border-primary-200 bg-primary-50/30" : "border-slate-100 hover:bg-slate-50"
                  )}
                >
                  <div className="flex items-center justify-between mb-0.5 sm:mb-1 flex-wrap gap-1">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Badge variant={i === 0 ? "info" : "outline"} size="sm">{v.version}</Badge>
                      {i === 0 && <span className="text-[9px] sm:text-[10px] text-primary-600 font-semibold">CURRENT</span>}
                    </div>
                    <span className="text-[9px] sm:text-[10px] text-slate-400">{v.date}</span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-slate-600 line-clamp-2">{v.description}</p>
                  <p className="text-[9px] sm:text-[10px] text-slate-400 mt-0.5 sm:mt-1">by {v.author}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
