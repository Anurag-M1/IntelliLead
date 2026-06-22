"use client";

import { useState } from "react";
import { cn, getStatusColor, getPriorityColor, formatDate, formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { mockTickets, type Ticket } from "@/lib/mock-data";
import { motion } from "framer-motion";
import {
  Search,
  Plus,
  AlertCircle,
  Eye,
  Pencil,
  AlertTriangle,
  XCircle,
  Circle,
} from "lucide-react";

type StatusFilter = "all" | "open" | "pending" | "escalated" | "resolved" | "closed";
type PriorityFilter = "all" | "low" | "medium" | "high" | "critical";

const priorityIcon = (priority: string) => {
  switch (priority) {
    case "critical": return <XCircle className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-red-600" />;
    case "high": return <AlertTriangle className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-orange-600" />;
    case "medium": return <AlertCircle className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-600" />;
    default: return <Circle className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-blue-600" />;
  }
};

export default function TicketsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const filteredTickets = mockTickets.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const statusCounts = {
    all: mockTickets.length,
    open: mockTickets.filter((t) => t.status === "open").length,
    pending: mockTickets.filter((t) => t.status === "pending").length,
    escalated: mockTickets.filter((t) => t.status === "escalated").length,
    resolved: mockTickets.filter((t) => t.status === "resolved").length,
    closed: mockTickets.filter((t) => t.status === "closed").length,
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Tickets"
        description="Track and manage customer support tickets."
        action={
          <Button onClick={() => setShowNewTicketModal(true)} className="gap-1.5 sm:gap-2">
            <Plus className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            <span className="hidden xs:inline">New Ticket</span>
            <span className="xs:hidden">New</span>
          </Button>
        }
      />

      {/* Stats Row - Scrollable on mobile */}
      <div className="flex gap-2 sm:gap-3 mb-4 sm:mb-6 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-hide">
        {(["open", "pending", "escalated", "resolved", "closed"] as const).map((status) => (
          <Card 
            key={status} 
            hover 
            padding="sm" 
            className="cursor-pointer shrink-0 min-w-[100px] sm:min-w-0 sm:flex-1" 
            onClick={() => setStatusFilter(status)}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-lg sm:text-2xl font-bold text-slate-900">{statusCounts[status]}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 capitalize">{status}</p>
              </div>
              <div className={cn("w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full shrink-0", getStatusColor(status).split(" ")[0])} />
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4 sm:mb-6">
        <Input
          placeholder="Search tickets..."
          icon={<Search className="w-4 h-4" />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:max-w-xs"
        />
        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-hide">
          {(["all", "low", "medium", "high", "critical"] as PriorityFilter[]).map((p) => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={cn(
                "px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-medium whitespace-nowrap transition-colors capitalize shrink-0",
                priorityFilter === p
                  ? "bg-primary-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              {p === "all" ? "All Priority" : p}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets List - Mobile Card View / Desktop Table */}
      <div className="block sm:hidden space-y-3">
        {filteredTickets.map((ticket) => (
          <Card key={ticket.id} padding="sm" className="cursor-pointer" onClick={() => setSelectedTicket(ticket)}>
            <div className="flex items-start gap-3">
              <Avatar name={ticket.customer.name} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-[10px] font-mono text-slate-400">{ticket.id}</span>
                  {priorityIcon(ticket.priority)}
                  <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded", getStatusColor(ticket.status))}>{ticket.status}</span>
                </div>
                <p className="text-sm font-medium text-slate-900 line-clamp-1">{ticket.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{ticket.customer.name}</p>
                <div className="flex gap-1 mt-2 flex-wrap">
                  {ticket.tags.slice(0, 2).map((tag) => (
                    <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Desktop Table */}
      <Card padding="none" className="hidden sm:block">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Ticket</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Customer</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Priority</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Category</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden xl:table-cell">Assignee</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden 2xl:table-cell">Updated</th>
                <th className="text-right px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                    <div>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="text-[10px] sm:text-xs font-mono text-slate-400">{ticket.id}</span>
                      </div>
                      <p className="text-xs sm:text-sm font-medium text-slate-900 mt-0.5 line-clamp-1 max-w-[200px] lg:max-w-none">{ticket.title}</p>
                      <div className="flex gap-1 mt-1 md:hidden">
                        {ticket.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 hidden md:table-cell">
                    <div className="flex items-center gap-2">
                      <Avatar name={ticket.customer.name} size="sm" />
                      <span className="text-xs sm:text-sm text-slate-700 truncate max-w-[120px]">{ticket.customer.name}</span>
                    </div>
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                    <div className="flex items-center gap-1 sm:gap-1.5">
                      {priorityIcon(ticket.priority)}
                      <span className={cn("text-[10px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 rounded-full border", getPriorityColor(ticket.priority))}>
                        {ticket.priority}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                    <span className={cn("text-[10px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 rounded-full", getStatusColor(ticket.status))}>
                      {ticket.status}
                    </span>
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 hidden lg:table-cell">
                    <Badge variant="outline" size="sm">{ticket.category}</Badge>
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 hidden xl:table-cell">
                    {ticket.assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar name={ticket.assignee.name} size="sm" />
                        <span className="text-xs sm:text-sm text-slate-600 truncate max-w-[100px]">{ticket.assignee.name}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] sm:text-xs text-slate-400">Unassigned</span>
                    )}
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-500 hidden 2xl:table-cell">{formatDate(ticket.updatedAt)}</td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                    <div className="flex items-center justify-end gap-0.5 sm:gap-1">
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* New Ticket Modal */}
      <Modal open={showNewTicketModal} onClose={() => setShowNewTicketModal(false)} title="Create New Ticket" size="lg">
        <div className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Title</label>
            <Input placeholder="Brief description of the issue" />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm resize-none" rows={4} placeholder="Provide detailed information..." />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Priority</label>
              <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Category</label>
              <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
                <option>Permits</option>
                <option>Billing</option>
                <option>Logistics</option>
                <option>Fleet</option>
                <option>Access</option>
                <option>Operations</option>
                <option>Technical</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Tags</label>
            <Input placeholder="Add tags separated by commas" />
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowNewTicketModal(false)}>Cancel</Button>
            <Button onClick={() => setShowNewTicketModal(false)}>Create Ticket</Button>
          </div>
        </div>
      </Modal>

      {/* Ticket Detail Modal */}
      <Modal open={!!selectedTicket} onClose={() => setSelectedTicket(null)} title="Ticket Details" size="lg">
        {selectedTicket && (
          <div className="space-y-4 sm:space-y-5">
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2 mb-2 flex-wrap">
                <span className="text-[10px] sm:text-xs font-mono text-slate-400">{selectedTicket.id}</span>
                <span className={cn("text-[10px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 rounded-full", getStatusColor(selectedTicket.status))}>{selectedTicket.status}</span>
                <span className={cn("text-[10px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 rounded-full border", getPriorityColor(selectedTicket.priority))}>{selectedTicket.priority}</span>
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-slate-900">{selectedTicket.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-2">{selectedTicket.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 bg-slate-50 rounded-lg">
              <div>
                <span className="text-[10px] sm:text-xs text-slate-500">Customer</span>
                <div className="flex items-center gap-2 mt-1">
                  <Avatar name={selectedTicket.customer.name} size="sm" />
                  <span className="text-xs sm:text-sm font-medium truncate">{selectedTicket.customer.name}</span>
                </div>
              </div>
              <div>
                <span className="text-[10px] sm:text-xs text-slate-500">Assignee</span>
                <div className="flex items-center gap-2 mt-1">
                  {selectedTicket.assignee ? (
                    <>
                      <Avatar name={selectedTicket.assignee.name} size="sm" />
                      <span className="text-xs sm:text-sm font-medium truncate">{selectedTicket.assignee.name}</span>
                    </>
                  ) : (
                    <span className="text-xs sm:text-sm text-slate-400">Unassigned</span>
                  )}
                </div>
              </div>
              <div>
                <span className="text-[10px] sm:text-xs text-slate-500">Created</span>
                <p className="text-xs sm:text-sm font-medium mt-1">{formatDateTime(selectedTicket.createdAt)}</p>
              </div>
              <div>
                <span className="text-[10px] sm:text-xs text-slate-500">Last Updated</span>
                <p className="text-xs sm:text-sm font-medium mt-1">{formatDateTime(selectedTicket.updatedAt)}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 sm:gap-1.5">
              {selectedTicket.tags.map((tag) => (
                <span key={tag} className="px-1.5 sm:px-2 py-0.5 bg-slate-100 rounded-full text-[10px] sm:text-xs text-slate-600">#{tag}</span>
              ))}
            </div>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setSelectedTicket(null)}>Close</Button>
              <Button variant="primary">Update Ticket</Button>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
