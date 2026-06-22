"use client";

import { useState } from "react";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  Building2,
  Shield,
  Calendar,
  Globe,
  Save,
  Key,
  Smartphone,
  Activity,
} from "lucide-react";

const recentActivity = [
  { action: "Updated AI Configuration", time: "2025-01-20T14:30:00", type: "settings" },
  { action: "Resolved Ticket TKT-004", time: "2025-01-20T12:15:00", type: "ticket" },
  { action: "Uploaded Employee Handbook v3.1", time: "2025-01-20T10:00:00", type: "document" },
  { action: "Approved Appointment APT-001", time: "2025-01-20T09:00:00", type: "appointment" },
  { action: "Escalated Conversation #c3", time: "2025-01-19T14:05:00", type: "conversation" },
  { action: "Modified system prompt", time: "2025-01-18T09:00:00", type: "settings" },
];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("details");

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="Profile" description="Manage your account and personal preferences." />

      {/* Profile Header */}
      <Card padding="none" className="p-4 sm:p-5 md:p-6 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
          <Avatar name="Sarah Johnson" size="xl" />
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">Sarah Johnson</h2>
            <p className="text-xs sm:text-sm text-slate-500">Administrator · IT Administration</p>
            <div className="flex items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2 flex-wrap">
              <Badge variant="success" size="sm">Active</Badge>
              <span className="text-[10px] sm:text-xs text-slate-400">Last login: Jan 20, 2025 at 08:00 AM</span>
            </div>
          </div>
          <Button variant="outline" className="gap-1.5 sm:gap-2 w-full sm:w-auto" size="sm">
            <Save className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            Save Changes
          </Button>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 sm:mb-6 overflow-x-auto pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-hide">
        {[
          { id: "details", label: "Personal Details" },
          { id: "activity", label: "Activity" },
          { id: "security", label: "Security" },
          { id: "preferences", label: "Preferences" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors shrink-0",
              activeTab === tab.id
                ? "bg-primary-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "details" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <Card padding="none" className="p-4 sm:p-5 md:p-6">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Personal Information</CardTitle>
            </CardHeader>
            <div className="space-y-3 sm:space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">First Name</label>
                  <Input defaultValue="Sarah" />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Last Name</label>
                  <Input defaultValue="Johnson" />
                </div>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Email</label>
                <Input defaultValue="sarah.johnson@gov.za" icon={<Mail className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Phone</label>
                <Input defaultValue="+27 82 345 6789" icon={<Phone className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
              </div>
            </div>
          </Card>

          <Card padding="none" className="p-4 sm:p-5 md:p-6">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Role & Organization</CardTitle>
            </CardHeader>
            <div className="space-y-3 sm:space-y-4">
              <div className="p-3 sm:p-4 bg-slate-50 rounded-lg space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-purple-600" />
                    <span className="text-xs sm:text-sm text-slate-600">Role</span>
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-900">Administrator</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-blue-600" />
                    <span className="text-xs sm:text-sm text-slate-600">Department</span>
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-900">IT Administration</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-teal-600" />
                    <span className="text-xs sm:text-sm text-slate-600">Joined</span>
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-900">Jan 15, 2024</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-amber-600" />
                    <span className="text-xs sm:text-sm text-slate-600">Timezone</span>
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-slate-900 truncate ml-2">Africa/Johannesburg</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "activity" && (
        <Card padding="none" className="p-4 sm:p-5 md:p-6">
          <CardHeader className="mb-3 sm:mb-4">
            <CardTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base">
              <Activity className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <div className="space-y-3 sm:space-y-4">
            {recentActivity.map((item, i) => (
              <div key={i} className="flex items-center gap-3 sm:gap-4 p-2 sm:p-3 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-primary-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-slate-700">{item.action}</p>
                  <p className="text-[10px] sm:text-xs text-slate-500">{formatDateTime(item.time)}</p>
                </div>
                <Badge variant="outline" size="sm" className="shrink-0">{item.type}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === "security" && (
        <div className="space-y-4 sm:space-y-6 max-w-2xl">
          <Card padding="none" className="p-4 sm:p-5 md:p-6">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Change Password</CardTitle>
            </CardHeader>
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Current Password</label>
                <Input type="password" placeholder="Enter current password" icon={<Key className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">New Password</label>
                <Input type="password" placeholder="Enter new password" icon={<Key className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                <Input type="password" placeholder="Confirm new password" icon={<Key className="w-3.5 sm:w-4 h-3.5 sm:h-4" />} />
              </div>
              <Button size="sm">Update Password</Button>
            </div>
          </Card>

          <Card padding="none" className="p-4 sm:p-5 md:p-6">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Two-Factor Authentication</CardTitle>
            </CardHeader>
            <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-emerald-50 rounded-lg">
              <Smartphone className="w-4 sm:w-5 h-4 sm:h-5 text-emerald-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-emerald-700">2FA is enabled</p>
                <p className="text-[10px] sm:text-xs text-emerald-600">Using authenticator app</p>
              </div>
              <Button variant="outline" size="xs">Configure</Button>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "preferences" && (
        <div className="space-y-4 sm:space-y-6 max-w-2xl">
          <Card padding="none" className="p-4 sm:p-5 md:p-6">
            <CardHeader className="mb-3 sm:mb-4">
              <CardTitle className="text-sm sm:text-base">Display Preferences</CardTitle>
            </CardHeader>
            <div className="space-y-3">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Language</label>
                <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
                  <option>English</option>
                  <option>Afrikaans</option>
                  <option>isiZulu</option>
                </select>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Date Format</label>
                <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
                  <option>DD/MM/YYYY</option>
                  <option>MM/DD/YYYY</option>
                  <option>YYYY-MM-DD</option>
                </select>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Timezone</label>
                <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
                  <option>Africa/Johannesburg (GMT+2)</option>
                  <option>UTC</option>
                  <option>Europe/London (GMT+0)</option>
                </select>
              </div>
            </div>
          </Card>
        </div>
      )}
    </motion.div>
  );
}
