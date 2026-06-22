"use client";

import { useState } from "react";
import { cn, formatDateTime, getStatusColor } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { Modal } from "@/components/ui/modal";
import { mockEmails } from "@/lib/mock-data";
import { motion } from "framer-motion";
import {
  Mail,
  Send,
  AlertCircle,
  RefreshCw,
  Search,
  Eye,
  FileText,
  Plus,
  CheckCircle2,
  XCircle,
  MailOpen,
  X,
} from "lucide-react";

const tabs = [
  { id: "all", label: "All", count: 8 },
  { id: "sent", label: "Sent", count: 6 },
  { id: "failed", label: "Failed", count: 2 },
];

const templates = [
  { id: "t1", name: "Appointment Confirmation", description: "Sent when appointment is confirmed", variables: ["name", "date", "time", "location"] },
  { id: "t2", name: "Ticket Update", description: "Sent when ticket status changes", variables: ["name", "ticket_id", "status"] },
  { id: "t3", name: "Shipment Notification", description: "Sent for shipment status updates", variables: ["name", "shipment_id", "status", "eta"] },
  { id: "t4", name: "Appointment Reminder", description: "Sent 24 hours before appointment", variables: ["name", "date", "time"] },
  { id: "t5", name: "Agent Report", description: "Weekly performance report for agents", variables: ["name", "period", "stats"] },
  { id: "t6", name: "Ticket Assignment", description: "Sent when ticket is assigned to agent", variables: ["agent_name", "ticket_id", "title"] },
];

export default function EmailPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredEmails = mockEmails.filter((e) => {
    if (activeTab !== "all" && e.status !== activeTab) return false;
    if (searchQuery && !e.subject.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Email Center"
        description="Monitor email delivery and manage templates."
        action={
          <Button onClick={() => setShowTemplateEditor(true)} className="gap-1.5 sm:gap-2" size="sm">
            <Plus className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            <span className="hidden xs:inline">New Template</span>
            <span className="xs:hidden">New</span>
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
        <Card padding="sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-green-50 shrink-0">
              <Send className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-green-600" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-bold text-slate-900">6</p>
              <p className="text-[10px] sm:text-xs text-slate-500">Sent</p>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-red-50 shrink-0">
              <AlertCircle className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-red-600" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-bold text-slate-900">2</p>
              <p className="text-[10px] sm:text-xs text-slate-500">Failed</p>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-blue-50 shrink-0">
              <MailOpen className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-blue-600" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-bold text-slate-900">4</p>
              <p className="text-[10px] sm:text-xs text-slate-500">Opened</p>
            </div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-purple-50 shrink-0">
              <FileText className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-purple-600" />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-bold text-slate-900">6</p>
              <p className="text-[10px] sm:text-xs text-slate-500">Templates</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Email List */}
        <div className="xl:col-span-2">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-3 sm:mb-4">
            <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} className="text-xs" />
            <Input
              placeholder="Search emails..."
              icon={<Search className="w-4 h-4" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="sm:max-w-xs sm:ml-auto"
            />
          </div>

          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Recipient</th>
                    <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Subject</th>
                    <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Template</th>
                    <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Sent</th>
                    <th className="text-right px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmails.map((email) => (
                    <tr key={email.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-700 truncate max-w-[120px] sm:max-w-[150px]">{email.to}</td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-slate-900 truncate max-w-[150px] sm:max-w-[200px]">{email.subject}</td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 hidden md:table-cell"><Badge variant="outline" size="sm">{email.template}</Badge></td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          {email.status === "sent" ? (
                            <CheckCircle2 className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-green-500 shrink-0" />
                          ) : (
                            <XCircle className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-red-500 shrink-0" />
                          )}
                          <span className={cn("text-[10px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 rounded-full", getStatusColor(email.status))}>
                            {email.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-500 hidden lg:table-cell">{formatDateTime(email.sentAt)}</td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                        <div className="flex items-center justify-end gap-0.5 sm:gap-1">
                          <button className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><Eye className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                          {email.status === "failed" && (
                            <button className="p-1 sm:p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"><RefreshCw className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Templates */}
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-slate-900 mb-2 sm:mb-3">Email Templates</h3>
          <div className="space-y-2 sm:space-y-3">
            {templates.map((tpl) => (
              <Card key={tpl.id} hover padding="sm" className="cursor-pointer">
                <div className="flex items-start gap-2 sm:gap-3">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-primary-50 shrink-0">
                    <Mail className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-slate-900">{tpl.name}</p>
                    <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5 line-clamp-1">{tpl.description}</p>
                    <div className="flex flex-wrap gap-1 mt-1.5 sm:mt-2">
                      {tpl.variables.slice(0, 3).map((v) => (
                        <span key={v} className="text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-mono">
                          {`{{${v}}}`}
                        </span>
                      ))}
                      {tpl.variables.length > 3 && (
                        <span className="text-[9px] sm:text-[10px] text-slate-400">+{tpl.variables.length - 3}</span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Template Editor Modal */}
      <Modal open={showTemplateEditor} onClose={() => setShowTemplateEditor(false)} title="Template Editor" size="lg">
        <div className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Template Name</label>
            <Input placeholder="Enter template name" />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Subject</label>
            <Input placeholder="Email subject line" />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Body</label>
            <textarea
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm font-mono resize-none"
              rows={8}
              placeholder="Enter email template body. Use {{variable}} for dynamic content."
              defaultValue={`Dear {{name}},\n\nThis is to confirm your appointment on {{date}} at {{time}}.\n\nLocation: {{location}}\n\nPlease arrive 10 minutes early.\n\nBest regards,\nMag AI Platform`}
            />
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowTemplateEditor(false)}>Cancel</Button>
            <Button onClick={() => setShowTemplateEditor(false)}>Save Template</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
