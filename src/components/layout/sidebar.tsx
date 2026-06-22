"use client";

import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  MessageSquare,
  BookOpen,
  FolderOpen,
  Calendar,
  Ticket,
  Users,
  BarChart3,
  Mail,
  ClipboardList,
  Brain,
  Settings,
  User,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
  Shield,
} from "lucide-react";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { id: "conversations", label: "Conversations", icon: MessageSquare, href: "/conversations", badge: 5 },
  { id: "knowledge", label: "Knowledge Base", icon: BookOpen, href: "/knowledge" },
  { id: "files", label: "Documents", icon: FolderOpen, href: "/files" },
  { id: "appointments", label: "Appointments", icon: Calendar, href: "/appointments" },
  { id: "tickets", label: "Tickets", icon: Ticket, href: "/tickets", badge: 3 },
  { id: "users", label: "Users", icon: Users, href: "/users" },
  { id: "analytics", label: "Analytics", icon: BarChart3, href: "/analytics" },
  { id: "email", label: "Email Center", icon: Mail, href: "/email" },
  { id: "audit", label: "Audit Logs", icon: ClipboardList, href: "/audit" },
  { id: "security", label: "Security Guard", icon: Shield, href: "/security" },
  { id: "ai-settings", label: "AI Configuration", icon: Brain, href: "/ai-settings" },
  { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
  { id: "profile", label: "Profile", icon: User, href: "/profile" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, sidebarOpen, toggleSidebarCollapse, setSidebarOpen } = useAppStore();

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-screen bg-white border-r border-slate-200/80 flex flex-col transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "lg:w-[72px]" : "lg:w-[260px]",
          sidebarOpen ? "w-[260px] translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className={cn("h-14 sm:h-16 flex items-center border-b border-slate-100 shrink-0", sidebarCollapsed ? "justify-center px-2" : "px-4 sm:px-5")}>
          <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-primary-600 via-primary-600 to-secondary-500 flex items-center justify-center shadow-md shadow-primary-600/20">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <span className="text-base sm:text-lg font-bold text-slate-900 leading-tight tracking-tight">Mag AI</span>
            )}
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-2 sm:py-3 px-2 sm:px-3 space-y-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "group flex items-center gap-3 rounded-lg transition-all duration-150 relative",
                  sidebarCollapsed ? "justify-center h-10 w-10 mx-auto" : "h-10 px-3",
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className={cn("shrink-0", sidebarCollapsed ? "w-5 h-5" : "w-[18px] h-[18px]")} />
                {!sidebarCollapsed && (
                  <>
                    <span className="text-[13px] font-medium flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="min-w-[20px] h-5 flex items-center justify-center rounded-full bg-primary-600 text-white text-[11px] font-semibold px-1.5">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
                {sidebarCollapsed && item.badge && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 flex items-center justify-center rounded-full bg-primary-600 text-white text-[9px] font-bold">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Collapse Toggle - Desktop only */}
        <div className="hidden lg:flex border-t border-slate-100 p-3">
          <button
            onClick={toggleSidebarCollapse}
            className={cn(
              "flex items-center gap-2 text-slate-400 hover:text-slate-600 transition-colors rounded-lg hover:bg-slate-50 h-9",
              sidebarCollapsed ? "justify-center w-10 mx-auto" : "px-3 w-full"
            )}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {!sidebarCollapsed && <span className="text-xs font-medium">Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
