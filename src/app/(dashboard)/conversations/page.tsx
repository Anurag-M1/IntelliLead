"use client";

import { useState } from "react";
import { cn, formatTime, getStatusColor } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockConversations, type Conversation, type Message } from "@/lib/mock-data";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Phone,
  MoreVertical,
  Send,
  Paperclip,
  Smile,
  Mic,
  Image as ImageIcon,
  UserPlus,
  ArrowLeft,
  MessageSquare,
  Filter,
  Bot,
  CheckCheck,
  Check,
  Info,
} from "lucide-react";

type StatusFilter = "all" | "open" | "pending" | "escalated" | "resolved";

const statusFilters: { id: StatusFilter; label: string; count: number }[] = [
  { id: "all", label: "All", count: 8 },
  { id: "open", label: "Open", count: 3 },
  { id: "pending", label: "Pending", count: 2 },
  { id: "escalated", label: "Escalated", count: 1 },
  { id: "resolved", label: "Resolved", count: 2 },
];

export default function ConversationsPage() {
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(mockConversations[0]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [showCustomerPanel, setShowCustomerPanel] = useState(false);

  const filteredConversations = mockConversations.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (searchQuery && !c.customer.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConv(conv);
    setShowMobileChat(true);
  };

  return (
    <div className="flex h-[calc(100vh-72px)] sm:h-[calc(100vh-88px)] -m-3 sm:-m-4 md:-m-6 bg-white rounded-xl overflow-hidden border border-slate-200">
      {/* Conversations List */}
      <div className={cn(
        "w-full sm:w-[280px] md:w-[320px] lg:w-[340px] xl:w-[360px] border-r border-slate-200 flex flex-col shrink-0",
        showMobileChat ? "hidden sm:flex" : "flex"
      )}>
        {/* Header */}
        <div className="p-3 sm:p-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">Conversations</h2>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Filter className="w-4 h-4" />
            </Button>
          </div>
          <Input
            placeholder="Search conversations..."
            icon={<Search className="w-4 h-4" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {/* Status Filters */}
          <div className="flex gap-1 mt-2 sm:mt-3 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
            {statusFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={cn(
                  "px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-medium whitespace-nowrap transition-colors shrink-0",
                  statusFilter === f.id
                    ? "bg-primary-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                {f.label} ({f.count})
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => handleSelectConversation(conv)}
              className={cn(
                "w-full p-3 sm:p-4 text-left hover:bg-slate-50 transition-colors border-b border-slate-50",
                selectedConv?.id === conv.id && "bg-primary-50/50"
              )}
            >
              <div className="flex gap-2 sm:gap-3">
                <div className="relative shrink-0">
                  <Avatar name={conv.customer.name} size="md" />
                  <div
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white",
                      conv.status === "open" ? "bg-green-500" :
                      conv.status === "pending" ? "bg-amber-500" :
                      conv.status === "escalated" ? "bg-red-500" : "bg-slate-400"
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-medium text-xs sm:text-sm text-slate-900 truncate">{conv.customer.name}</span>
                    <span className="text-[10px] sm:text-[11px] text-slate-400 shrink-0 ml-2">
                      {formatTime(conv.lastMessageAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-1.5 mb-1">
                    <span className={cn("text-[9px] sm:text-[10px] uppercase font-semibold px-1 sm:px-1.5 py-0.5 rounded", getStatusColor(conv.status))}>
                      {conv.status}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-slate-400 capitalize">{conv.channel}</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-500 truncate">{conv.lastMessage}</p>
                </div>
                {conv.unreadCount > 0 && (
                  <span className="shrink-0 w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center rounded-full bg-primary-600 text-white text-[9px] sm:text-[10px] font-bold self-center">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className={cn(
        "flex-1 flex flex-col min-w-0",
        showMobileChat ? "flex" : "hidden sm:flex"
      )}>
        {selectedConv ? (
          <>
            {/* Chat Header */}
            <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-slate-100 flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                onClick={() => setShowMobileChat(false)}
                className="sm:hidden p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <Avatar name={selectedConv.customer.name} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-slate-900 truncate">{selectedConv.customer.name}</span>
                  <Badge variant={selectedConv.status === "open" ? "success" : selectedConv.status === "escalated" ? "error" : "warning"} size="sm">
                    {selectedConv.status}
                  </Badge>
                </div>
                <p className="text-[10px] sm:text-xs text-slate-500 truncate">{selectedConv.customer.phone} · {selectedConv.channel}</p>
              </div>
              <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                <Button variant="outline" size="sm" className="gap-1 sm:gap-1.5 hidden md:flex text-xs h-8 px-2 sm:px-3">
                  <UserPlus className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                  <span className="hidden lg:inline">Take Over</span>
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 hidden sm:flex">
                  <Phone className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 lg:hidden"
                  onClick={() => setShowCustomerPanel(!showCustomerPanel)}
                >
                  <Info className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages + Customer Panel Container */}
            <div className="flex-1 flex overflow-hidden">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-3 bg-slate-50/50">
                <AnimatePresence>
                  {selectedConv.messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} />
                  ))}
                </AnimatePresence>
                {selectedConv.messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <MessageSquare className="w-10 sm:w-12 h-10 sm:h-12 mb-2" />
                    <p className="text-xs sm:text-sm">No messages to display</p>
                  </div>
                )}
              </div>

              {/* Customer Panel - Desktop/Tablet */}
              <div className={cn(
                "w-[240px] lg:w-[260px] xl:w-[280px] border-l border-slate-200 flex-col p-3 sm:p-4 overflow-y-auto bg-white shrink-0",
                showCustomerPanel ? "flex absolute right-0 top-0 bottom-0 z-10 shadow-lg lg:relative lg:shadow-none" : "hidden lg:flex"
              )}>
                <div className="text-center mb-3 sm:mb-4">
                  <button 
                    className="lg:hidden absolute top-2 right-2 p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
                    onClick={() => setShowCustomerPanel(false)}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <Avatar name={selectedConv.customer.name} size="xl" className="mx-auto mb-2" />
                  <h3 className="font-semibold text-sm sm:text-base text-slate-900">{selectedConv.customer.name}</h3>
                  <p className="text-[10px] sm:text-xs text-slate-500 truncate px-2">{selectedConv.customer.email}</p>
                </div>

                <div className="space-y-3 sm:space-y-4">
                  <div className="bg-slate-50 rounded-lg p-2.5 sm:p-3">
                    <h4 className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase mb-2">Contact Info</h4>
                    <div className="space-y-1.5 sm:space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs text-slate-500">Phone</span>
                        <span className="text-[10px] sm:text-xs font-medium text-slate-700 truncate ml-2">{selectedConv.customer.phone}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs text-slate-500">Department</span>
                        <span className="text-[10px] sm:text-xs font-medium text-slate-700 truncate ml-2">{selectedConv.customer.department}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs text-slate-500">Status</span>
                        <Badge variant="success" size="sm">Active</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-lg p-2.5 sm:p-3">
                    <h4 className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase mb-2">Statistics</h4>
                    <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                      <div className="text-center p-1.5 sm:p-2 bg-white rounded-lg">
                        <div className="text-base sm:text-lg font-bold text-primary-600">{selectedConv.customer.ticketCount}</div>
                        <div className="text-[9px] sm:text-[10px] text-slate-500">Tickets</div>
                      </div>
                      <div className="text-center p-1.5 sm:p-2 bg-white rounded-lg">
                        <div className="text-base sm:text-lg font-bold text-secondary-600">{selectedConv.customer.appointmentCount}</div>
                        <div className="text-[9px] sm:text-[10px] text-slate-500">Appointments</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Input */}
            <div className="p-2 sm:p-3 border-t border-slate-100 bg-white shrink-0">
              <div className="flex items-end gap-1.5 sm:gap-2">
                <div className="flex gap-0.5">
                  <button className="p-1.5 sm:p-2 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 sm:p-2 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors hidden sm:block">
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 relative">
                  <input
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Type a message..."
                    className="w-full h-9 sm:h-10 px-3 sm:px-4 rounded-full bg-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 transition-all"
                  />
                  <button className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <Smile className="w-4 h-4" />
                  </button>
                </div>
                {messageInput ? (
                  <button className="p-2 sm:p-2.5 rounded-full bg-primary-600 text-white hover:bg-primary-700 transition-colors shrink-0">
                    <Send className="w-4 h-4" />
                  </button>
                ) : (
                  <button className="p-2 sm:p-2.5 rounded-full bg-primary-600 text-white hover:bg-primary-700 transition-colors shrink-0">
                    <Mic className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 p-4">
            <div className="text-center">
              <MessageSquare className="w-12 sm:w-16 h-12 sm:h-16 mx-auto mb-3 text-slate-300" />
              <p className="text-base sm:text-lg font-medium text-slate-500">Select a conversation</p>
              <p className="text-xs sm:text-sm text-slate-400">Choose a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  if (message.type === "system") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex justify-center"
      >
        <span className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-slate-200/80 text-[10px] sm:text-[11px] text-slate-500">
          {message.content}
        </span>
      </motion.div>
    );
  }

  const isRight = !message.isCustomer;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-1.5 sm:gap-2", isRight ? "justify-end" : "justify-start")}
    >
      {!isRight && (
        <Avatar name={message.senderName} size="sm" className="mt-auto shrink-0" />
      )}
      <div className={cn("max-w-[85%] sm:max-w-[75%] lg:max-w-[70%]")}>
        <div
          className={cn(
            "px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap",
            isRight
              ? message.isBot
                ? "bg-slate-100 text-slate-800 rounded-br-md"
                : "bg-primary-600 text-white rounded-br-md"
              : "bg-white border border-slate-200 text-slate-800 rounded-bl-md shadow-sm"
          )}
        >
          {message.isBot && (
            <div className="flex items-center gap-1 mb-1">
              <Bot className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-primary-600" />
              <span className="text-[9px] sm:text-[10px] font-semibold text-primary-600">AI Assistant</span>
            </div>
          )}
          {message.content}
        </div>
        <div className={cn("flex items-center gap-1 mt-0.5 sm:mt-1", isRight ? "justify-end" : "")}>
          <span className="text-[9px] sm:text-[10px] text-slate-400">{formatTime(message.timestamp)}</span>
          {isRight && (
            message.status === "read" ? (
              <CheckCheck className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-primary-500" />
            ) : (
              <Check className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-slate-400" />
            )
          )}
        </div>
      </div>
      {isRight && !message.isBot && (
        <Avatar name={message.senderName} size="sm" className="mt-auto shrink-0" />
      )}
    </motion.div>
  );
}
