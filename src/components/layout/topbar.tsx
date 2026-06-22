"use client";

import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { Avatar } from "@/components/ui/avatar";
import { mockNotifications } from "@/lib/mock-data";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  Building2,
  Plus,
  Upload,
  TicketPlus,
  CalendarPlus,
  MessageSquarePlus,
  X,
  ArrowLeft,
  CheckCheck,
  Clock,
  FileText,
  MessageSquare,
  Ticket,
  Calendar,
} from "lucide-react";

const orgs = ["Department of Transport", "Metro Logistics Corp", "National Freight Services"];

const quickActions = [
  { label: "Upload Document", icon: Upload, color: "text-primary-600" },
  { label: "Create Ticket", icon: TicketPlus, color: "text-secondary-600" },
  { label: "Schedule Meeting", icon: CalendarPlus, color: "text-accent-600" },
  { label: "New Conversation", icon: MessageSquarePlus, color: "text-purple-600" },
];

const recentSearches = [
  { text: "Permit renewal", icon: FileText },
  { text: "Shipment SHP-29471", icon: MessageSquare },
  { text: "Invoice dispute", icon: Ticket },
  { text: "Fleet inspection", icon: Calendar },
];

const notifIcon = (type: string) => {
  switch (type) {
    case "error": return "bg-red-500";
    case "success": return "bg-emerald-500";
    case "warning": return "bg-amber-500";
    case "info": return "bg-blue-500";
    default: return "bg-slate-400";
  }
};

function timeAgo(dateStr: string) {
  const now = new Date("2025-01-20T15:00:00");
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function Topbar() {
  const { toggleSidebar, sidebarCollapsed, activeOrg, setActiveOrg } = useAppStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showOrgSelector, setShowOrgSelector] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [allRead, setAllRead] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const orgRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifications(false);
      if (orgRef.current && !orgRef.current.contains(e.target as Node)) setShowOrgSelector(false);
      if (quickRef.current && !quickRef.current.contains(e.target as Node)) setShowQuickActions(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUserMenu(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Lock body scroll when mobile search is open
  useEffect(() => {
    if (showMobileSearch) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [showMobileSearch]);

  const unreadCount = allRead ? 0 : mockNotifications.filter((n) => !n.read).length;

  const handleMarkAllRead = useCallback(() => {
    setAllRead(true);
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 right-0 z-30 h-14 sm:h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 flex items-center gap-1.5 sm:gap-3 px-2 sm:px-4 md:px-6 transition-all duration-300",
          sidebarCollapsed ? "lg:left-[72px]" : "lg:left-[260px]",
          "left-0"
        )}
      >
        {/* Mobile Menu Toggle */}
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-500 shrink-0"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Organization Selector - Tablet + Desktop */}
        <div className="relative hidden md:block" ref={orgRef}>
          <button
            onClick={() => setShowOrgSelector(!showOrgSelector)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-sm font-medium text-slate-700 max-w-[140px] lg:max-w-[180px] truncate">{activeOrg}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
          {showOrgSelector && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-50">
              {orgs.map((org) => (
                <button
                  key={org}
                  onClick={() => {
                    setActiveOrg(org);
                    setShowOrgSelector(false);
                  }}
                  className={cn(
                    "w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 transition-colors flex items-center gap-2",
                    activeOrg === org && "bg-primary-50 text-primary-700"
                  )}
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span className="truncate">{org}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop / Tablet Search — centered, hidden on mobile */}
        <div className="hidden sm:flex flex-1 justify-center min-w-0">
          <div className="w-full max-w-xs md:max-w-sm lg:max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                placeholder="Search conversations, tickets, documents..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-100 border border-transparent text-sm placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all duration-200"
              />
            </div>
          </div>
        </div>

        {/* Spacer on mobile to push icons right */}
        <div className="flex-1 sm:hidden" />

        {/* Mobile Search Button — icon only, sits with other icons on the right */}
        <button
          onClick={() => setShowMobileSearch(true)}
          className="sm:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-500 shrink-0"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Quick Actions — Tablet + Desktop */}
        <div className="relative hidden md:block shrink-0" ref={quickRef}>
          <button
            onClick={() => setShowQuickActions(!showQuickActions)}
            className="p-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors shadow-sm"
            aria-label="Quick actions"
          >
            <Plus className="w-4 h-4" />
          </button>
          {showQuickActions && (
            <div className="absolute top-full right-0 mt-1 w-52 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-50">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  onClick={() => setShowQuickActions(false)}
                  className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 transition-colors flex items-center gap-2.5"
                >
                  <action.icon className={cn("w-4 h-4 shrink-0", action.color)} />
                  <span className="truncate">{action.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative shrink-0" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 flex items-center justify-center rounded-full bg-red-500 text-white text-[9px] font-bold px-1">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Panel */}
          <AnimatePresence>
            {showNotifications && (
              <>
                {/* Mobile backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/20 z-40 sm:hidden"
                  onClick={() => setShowNotifications(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className={cn(
                    "z-50 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden",
                    // Mobile: fixed centered panel
                    "fixed inset-x-3 top-16 sm:top-auto",
                    // Desktop: absolute dropdown anchored to bell icon
                    "sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2",
                    "sm:w-96"
                  )}
                >
                  {/* Header */}
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-slate-500" />
                      <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
                      {unreadCount > 0 && (
                        <span className="min-w-[20px] h-5 flex items-center justify-center rounded-full bg-red-100 text-red-600 text-[11px] font-semibold px-1.5">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={handleMarkAllRead}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-primary-600 hover:bg-primary-50 transition-colors"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span className="hidden xs:inline">Mark all read</span>
                        <span className="xs:hidden">Read all</span>
                      </button>
                      <button
                        onClick={() => setShowNotifications(false)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                        aria-label="Close notifications"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Notification Items */}
                  <div className="max-h-[60vh] sm:max-h-[400px] overflow-y-auto">
                    {mockNotifications.map((notif) => {
                      const isRead = allRead || notif.read;
                      return (
                        <div
                          key={notif.id}
                          className={cn(
                            "px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 cursor-pointer",
                            !isRead && "bg-primary-50/40"
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <div className={cn(
                              "w-2.5 h-2.5 rounded-full mt-1 shrink-0 transition-colors",
                              !isRead ? notifIcon(notif.type) : "bg-slate-200"
                            )} />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className={cn(
                                  "text-sm text-slate-900 leading-snug",
                                  !isRead ? "font-semibold" : "font-medium"
                                )}>{notif.title}</p>
                                <span className="flex items-center gap-1 text-[10px] text-slate-400 whitespace-nowrap shrink-0 mt-0.5">
                                  <Clock className="w-2.5 h-2.5" />
                                  {timeAgo(notif.createdAt)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed line-clamp-2">{notif.description}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/50">
                    <button className="w-full text-center text-xs font-medium text-primary-600 hover:text-primary-700 py-1 rounded-lg hover:bg-primary-50 transition-colors">
                      View all notifications
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* User Menu */}
        <div className="relative shrink-0" ref={userRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-1.5 sm:gap-2 pl-1 sm:pl-2 pr-1 py-1 rounded-lg hover:bg-slate-50 transition-colors"
            aria-label="User menu"
          >
            <Avatar name="Sarah Johnson" size="sm" />
            <div className="hidden lg:block text-left">
              <p className="text-sm font-medium text-slate-700 leading-tight">Sarah Johnson</p>
              <p className="text-[11px] text-slate-400">Administrator</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
          </button>
          {showUserMenu && (
            <div className="absolute top-full right-0 mt-1 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-50">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-sm font-medium text-slate-900">Sarah Johnson</p>
                <p className="text-xs text-slate-500 truncate">sarah.johnson@gov.za</p>
              </div>
              <a href="/profile" className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors">Profile</a>
              <a href="/settings" className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors">Settings</a>
              <div className="border-t border-slate-100 mt-1 pt-1">
                <button className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 transition-colors">Sign Out</button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Search Overlay — full-screen, proper UX */}
      <AnimatePresence>
        {showMobileSearch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-white sm:hidden flex flex-col"
          >
            {/* Search Header */}
            <div className="flex items-center gap-2 px-2 h-14 border-b border-slate-200 shrink-0 bg-white">
              <button
                onClick={() => setShowMobileSearch(false)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 shrink-0"
                aria-label="Close search"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  autoFocus
                  placeholder="Search..."
                  className="w-full h-10 pl-9 pr-10 rounded-xl bg-slate-100 border border-transparent text-sm placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all"
                />
                <button
                  onClick={() => setShowMobileSearch(false)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-slate-200 text-slate-400"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search Content */}
            <div className="flex-1 overflow-y-auto">
              {/* Recent Searches */}
              <div className="px-4 pt-4 pb-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Recent Searches</p>
                <div className="space-y-1">
                  {recentSearches.map((item) => (
                    <button
                      key={item.text}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors text-left"
                    >
                      <item.icon className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-sm text-slate-700">{item.text}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Links */}
              <div className="px-4 pt-4 pb-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Quick Actions</p>
                <div className="grid grid-cols-2 gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => setShowMobileSearch(false)}
                      className="flex items-center gap-2 px-3 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <action.icon className={cn("w-4 h-4 shrink-0", action.color)} />
                      <span className="text-xs font-medium text-slate-700">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
