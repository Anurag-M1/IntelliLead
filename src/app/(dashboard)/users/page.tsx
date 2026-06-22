"use client";

import { useState } from "react";
import { cn, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { mockUsers, type User } from "@/lib/mock-data";
import { motion } from "framer-motion";
import {
  Search,
  UserPlus,
  Mail,
  Phone,
  Building2,
  Calendar,
  Eye,
  Download,
} from "lucide-react";

type RoleFilter = "all" | "admin" | "agent" | "manager" | "customer";

const roleColors: Record<string, string> = {
  admin: "bg-purple-100 text-purple-700",
  agent: "bg-blue-100 text-blue-700",
  manager: "bg-teal-100 text-teal-700",
  customer: "bg-slate-100 text-slate-700",
};

export default function UsersPage() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const filteredUsers = mockUsers.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    if (searchQuery && !u.name.toLowerCase().includes(searchQuery.toLowerCase()) && !u.email.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Users"
        description="Manage your users and customer directory."
        action={
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button variant="outline" className="gap-1.5 sm:gap-2" size="sm">
              <Download className="w-3.5 sm:w-4 h-3.5 sm:h-4" /> 
              <span className="hidden xs:inline">Export</span>
            </Button>
            <Button className="gap-1.5 sm:gap-2" size="sm">
              <UserPlus className="w-3.5 sm:w-4 h-3.5 sm:h-4" /> 
              <span className="hidden xs:inline">Add User</span>
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4 sm:mb-6">
        <Input
          placeholder="Search by name or email..."
          icon={<Search className="w-4 h-4" />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:max-w-xs"
        />
        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-hide">
          {(["all", "admin", "agent", "manager", "customer"] as RoleFilter[]).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={cn(
                "px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-medium whitespace-nowrap transition-colors capitalize shrink-0",
                roleFilter === r ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              {r === "all" ? "All Roles" : r}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-3 sm:hidden">
        {filteredUsers.map((user) => (
          <Card key={user.id} padding="sm" className="cursor-pointer" onClick={() => setSelectedUser(user)}>
            <div className="flex items-center gap-3">
              <Avatar name={user.name} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
                  <span className={cn("text-[9px] font-medium px-1.5 py-0.5 rounded-full capitalize shrink-0", roleColors[user.role])}>{user.role}</span>
                </div>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{user.department}</p>
              </div>
              <Badge variant={user.status === "active" ? "success" : "default"} size="sm">{user.status}</Badge>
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
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">User</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Role</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Department</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden xl:table-cell">Tickets</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden xl:table-cell">Appointments</th>
                <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Last Active</th>
                <th className="text-right px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <Avatar name={user.name} size="md" />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-slate-900 truncate">{user.name}</p>
                        <p className="text-[10px] sm:text-xs text-slate-500 truncate">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 hidden md:table-cell">
                    <span className={cn("text-[10px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 rounded-full capitalize", roleColors[user.role])}>{user.role}</span>
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-600 hidden lg:table-cell truncate max-w-[150px]">{user.department}</td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                    <Badge variant={user.status === "active" ? "success" : "default"} size="sm">{user.status}</Badge>
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-600 hidden xl:table-cell">{user.ticketCount}</td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-600 hidden xl:table-cell">{user.appointmentCount}</td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-500 hidden lg:table-cell">
                    {formatDate(user.lastActive)}
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                    <div className="flex items-center justify-end">
                      <button onClick={() => setSelectedUser(user)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* User Detail Modal */}
      <Modal open={!!selectedUser} onClose={() => setSelectedUser(null)} title="User Profile" size="lg">
        {selectedUser && (
          <div className="space-y-4 sm:space-y-5">
            <div className="flex items-center gap-3 sm:gap-4">
              <Avatar name={selectedUser.name} size="xl" />
              <div className="min-w-0 flex-1">
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 truncate">{selectedUser.name}</h3>
                <p className="text-xs sm:text-sm text-slate-500 capitalize truncate">{selectedUser.role} · {selectedUser.department}</p>
                <Badge variant={selectedUser.status === "active" ? "success" : "default"} className="mt-1" size="sm">{selectedUser.status}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-xs text-slate-500 block">Email</span>
                  <p className="text-xs sm:text-sm font-medium text-slate-700 truncate">{selectedUser.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-xs text-slate-500 block">Phone</span>
                  <p className="text-xs sm:text-sm font-medium text-slate-700 truncate">{selectedUser.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-xs text-slate-500 block">Department</span>
                  <p className="text-xs sm:text-sm font-medium text-slate-700 truncate">{selectedUser.department}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-xs text-slate-500 block">Joined</span>
                  <p className="text-xs sm:text-sm font-medium text-slate-700">{formatDate(selectedUser.joinedAt)}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="text-center p-2 sm:p-3 bg-primary-50 rounded-lg">
                <div className="text-xl sm:text-2xl font-bold text-primary-600">{selectedUser.ticketCount}</div>
                <div className="text-[10px] sm:text-xs text-slate-500">Tickets</div>
              </div>
              <div className="text-center p-2 sm:p-3 bg-secondary-50 rounded-lg">
                <div className="text-xl sm:text-2xl font-bold text-secondary-600">{selectedUser.appointmentCount}</div>
                <div className="text-[10px] sm:text-xs text-slate-500">Appointments</div>
              </div>
              <div className="text-center p-2 sm:p-3 bg-accent-50 rounded-lg">
                <div className="text-xl sm:text-2xl font-bold text-accent-600">4</div>
                <div className="text-[10px] sm:text-xs text-slate-500">Documents</div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="outline" onClick={() => setSelectedUser(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
