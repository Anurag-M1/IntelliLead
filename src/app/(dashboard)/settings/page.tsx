"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { motion } from "framer-motion";
import {
  Building2,
  MessageSquare,
  Brain,
  Mail,
  BookOpen,
  Shield,
  Bell,
  Save,
  Globe,
  Phone,
  Key,
  Server,
} from "lucide-react";

const settingsSections = [
  { id: "org", label: "Organization", icon: Building2 },
  { id: "whatsapp", label: "WhatsApp", icon: MessageSquare },
  { id: "ai", label: "AI Settings", icon: Brain },
  { id: "email", label: "Email", icon: Mail },
  { id: "kb", label: "Knowledge Base", icon: BookOpen },
  { id: "security", label: "Security", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("org");

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Settings"
        description="Configure your platform settings and preferences."
        action={
          <Button className="gap-1.5 sm:gap-2">
            <Save className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            <span className="hidden xs:inline">Save All Changes</span>
            <span className="xs:hidden">Save</span>
          </Button>
        }
      />

      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
        {/* Settings Nav */}
        <div className="lg:w-48 xl:w-56 shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 -mx-3 px-3 lg:mx-0 lg:px-0 scrollbar-hide">
            {settingsSections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={cn(
                    "flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors shrink-0",
                    activeSection === section.id
                      ? "bg-primary-50 text-primary-700"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                  )}
                >
                  <Icon className="w-3.5 sm:w-4 h-3.5 sm:h-4 shrink-0" />
                  {section.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="flex-1 max-w-2xl space-y-4 sm:space-y-6">
          {activeSection === "org" && (
            <Card padding="none" className="p-4 sm:p-5 md:p-6">
              <CardHeader className="mb-3 sm:mb-4">
                <div>
                  <CardTitle className="text-sm sm:text-base">Organization Details</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Basic information about your organization.</CardDescription>
                </div>
              </CardHeader>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                  <Input defaultValue="Department of Transport" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Industry</label>
                    <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
                      <option>Government</option>
                      <option>Logistics</option>
                      <option>Transport</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Country</label>
                    <Input defaultValue="South Africa" icon={<Globe className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Business Phone</label>
                  <Input defaultValue="+27 12 345 6789" icon={<Phone className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Support Email</label>
                  <Input defaultValue="support@transport.gov.za" icon={<Mail className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
                </div>
              </div>
            </Card>
          )}

          {activeSection === "whatsapp" && (
            <Card padding="none" className="p-4 sm:p-5 md:p-6">
              <CardHeader className="mb-3 sm:mb-4">
                <div>
                  <CardTitle className="text-sm sm:text-base">WhatsApp Configuration</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Connect and configure your WhatsApp Business API.</CardDescription>
                </div>
              </CardHeader>
              <div className="space-y-3 sm:space-y-4">
                <div className="p-3 sm:p-4 bg-emerald-50 rounded-lg flex items-center gap-2 sm:gap-3">
                  <div className="w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="text-xs sm:text-sm font-medium text-emerald-700">WhatsApp Business API Connected</span>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Phone Number ID</label>
                  <Input defaultValue="1234567890" icon={<Phone className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">API Token</label>
                  <Input defaultValue="••••••••••••••••" type="password" icon={<Key className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Webhook URL</label>
                  <Input defaultValue="https://api.mag-ai.com/webhook/whatsapp" icon={<Server className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
                </div>
                <div className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-50 rounded-lg">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-slate-700">Auto-Reply</p>
                    <p className="text-[10px] sm:text-xs text-slate-500">AI automatically responds to new messages</p>
                  </div>
                  <button className="w-9 sm:w-10 h-5 rounded-full bg-primary-600 relative cursor-pointer shrink-0 ml-3">
                    <div className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
              </div>
            </Card>
          )}

          {activeSection === "ai" && (
            <Card padding="none" className="p-4 sm:p-5 md:p-6">
              <CardHeader className="mb-3 sm:mb-4">
                <div>
                  <CardTitle className="text-sm sm:text-base">AI Settings</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Configure AI behavior and defaults.</CardDescription>
                </div>
              </CardHeader>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Default AI Provider</label>
                  <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
                    <option>Anthropic Claude</option>
                    <option>OpenAI GPT</option>
                    <option>Google Gemini</option>
                    <option>xAI Grok</option>
                  </select>
                </div>
                <div className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-50 rounded-lg">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-slate-700">RAG Enabled</p>
                    <p className="text-[10px] sm:text-xs text-slate-500">Use knowledge base for responses</p>
                  </div>
                  <button className="w-9 sm:w-10 h-5 rounded-full bg-primary-600 relative cursor-pointer shrink-0 ml-3">
                    <div className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
                <div className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-50 rounded-lg">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-slate-700">Auto-Escalation</p>
                    <p className="text-[10px] sm:text-xs text-slate-500">Automatically escalate complex queries</p>
                  </div>
                  <button className="w-9 sm:w-10 h-5 rounded-full bg-primary-600 relative cursor-pointer shrink-0 ml-3">
                    <div className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
              </div>
            </Card>
          )}

          {activeSection === "email" && (
            <Card padding="none" className="p-4 sm:p-5 md:p-6">
              <CardHeader className="mb-3 sm:mb-4">
                <div>
                  <CardTitle className="text-sm sm:text-base">Email Configuration</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">SMTP settings for transactional emails.</CardDescription>
                </div>
              </CardHeader>
              <div className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">SMTP Host</label>
                    <Input defaultValue="smtp.sendgrid.net" />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">SMTP Port</label>
                    <Input defaultValue="587" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">From Email</label>
                  <Input defaultValue="noreply@mag-ai.com" icon={<Mail className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">API Key</label>
                  <Input defaultValue="••••••••••••••••" type="password" icon={<Key className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
                </div>
                <Button variant="outline" size="sm">Send Test Email</Button>
              </div>
            </Card>
          )}

          {activeSection === "kb" && (
            <Card padding="none" className="p-4 sm:p-5 md:p-6">
              <CardHeader className="mb-3 sm:mb-4">
                <div>
                  <CardTitle className="text-sm sm:text-base">Knowledge Base Settings</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Configure document processing and indexing.</CardDescription>
                </div>
              </CardHeader>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Chunk Size</label>
                  <Input defaultValue="512" type="number" />
                  <p className="text-[10px] sm:text-xs text-slate-400 mt-1">Number of tokens per document chunk</p>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Chunk Overlap</label>
                  <Input defaultValue="50" type="number" />
                  <p className="text-[10px] sm:text-xs text-slate-400 mt-1">Overlap between chunks for better context</p>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Max File Size</label>
                  <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
                    <option>10 MB</option>
                    <option>25 MB</option>
                    <option>50 MB</option>
                    <option>100 MB</option>
                  </select>
                </div>
              </div>
            </Card>
          )}

          {activeSection === "security" && (
            <Card padding="none" className="p-4 sm:p-5 md:p-6">
              <CardHeader className="mb-3 sm:mb-4">
                <div>
                  <CardTitle className="text-sm sm:text-base">Security Settings</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Manage authentication and access control.</CardDescription>
                </div>
              </CardHeader>
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-50 rounded-lg">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-slate-700">Two-Factor Authentication</p>
                    <p className="text-[10px] sm:text-xs text-slate-500">Require 2FA for all admin users</p>
                  </div>
                  <button className="w-9 sm:w-10 h-5 rounded-full bg-primary-600 relative cursor-pointer shrink-0 ml-3">
                    <div className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
                <div className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-50 rounded-lg">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-slate-700">IP Whitelisting</p>
                    <p className="text-[10px] sm:text-xs text-slate-500">Restrict access to specific IPs</p>
                  </div>
                  <button className="w-9 sm:w-10 h-5 rounded-full bg-slate-300 relative cursor-pointer shrink-0 ml-3">
                    <div className="absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-white shadow-sm" />
                  </button>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Session Timeout</label>
                  <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
                    <option>30 minutes</option>
                    <option>1 hour</option>
                    <option>4 hours</option>
                    <option>8 hours</option>
                  </select>
                </div>
              </div>
            </Card>
          )}

          {activeSection === "notifications" && (
            <Card padding="none" className="p-4 sm:p-5 md:p-6">
              <CardHeader className="mb-3 sm:mb-4">
                <div>
                  <CardTitle className="text-sm sm:text-base">Notification Preferences</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Choose what notifications you receive.</CardDescription>
                </div>
              </CardHeader>
              <div className="space-y-2 sm:space-y-3">
                {[
                  { label: "New Conversations", desc: "When a new customer conversation starts", enabled: true },
                  { label: "Ticket Escalations", desc: "When a ticket is escalated", enabled: true },
                  { label: "Appointment Requests", desc: "When a new appointment is requested", enabled: true },
                  { label: "Document Processing", desc: "When document indexing completes", enabled: false },
                  { label: "System Alerts", desc: "Critical system notifications", enabled: true },
                  { label: "Weekly Reports", desc: "Weekly performance summary", enabled: true },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-2.5 sm:p-3 bg-slate-50 rounded-lg">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-medium text-slate-700">{item.label}</p>
                      <p className="text-[10px] sm:text-xs text-slate-500 truncate">{item.desc}</p>
                    </div>
                    <button className={cn(
                      "w-9 sm:w-10 h-5 rounded-full relative cursor-pointer transition-colors shrink-0 ml-3",
                      item.enabled ? "bg-primary-600" : "bg-slate-300"
                    )}>
                      <div className={cn(
                        "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all",
                        item.enabled ? "right-0.5" : "left-0.5"
                      )} />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );
}
