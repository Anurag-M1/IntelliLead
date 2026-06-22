"use client";

import { useState } from "react";
import { cn, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { mockAppointments, type Appointment } from "@/lib/mock-data";
import { motion } from "framer-motion";
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
  Check,
  X,
  RefreshCw,
  Plus,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Table2,
  Video,
  Building,
  Truck,
  Eye,
} from "lucide-react";

type ViewMode = "calendar" | "table" | "cards";

const getTypeIcon = (type: string) => {
  switch (type) {
    case "Virtual": return <Video className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-primary-600" />;
    case "In-Person": return <Building className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-secondary-600" />;
    case "On-Site": return <Truck className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-accent-600" />;
    default: return <CalendarIcon className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-slate-400" />;
  }
};

const statusVariant = (status: string) => {
  switch (status) {
    case "approved": return "success" as const;
    case "completed": return "success" as const;
    case "scheduled": return "info" as const;
    case "cancelled": return "error" as const;
    case "rejected": return "error" as const;
    default: return "default" as const;
  }
};

const calendarDays = Array.from({ length: 35 }, (_, i) => {
  const day = i - 2;
  const date = new Date(2025, 0, day);
  return { date, day: date.getDate(), isCurrentMonth: date.getMonth() === 0 };
});

export default function AppointmentsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Appointments"
        description="Manage appointments, schedules, and meetings."
        action={
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="flex bg-slate-100 rounded-lg p-0.5 sm:p-1 gap-0.5">
              <button
                onClick={() => setViewMode("calendar")}
                className={cn("p-1 sm:p-1.5 rounded-md", viewMode === "calendar" ? "bg-white shadow-sm" : "")}
                title="Calendar"
              >
                <CalendarIcon className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-600" />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={cn("p-1 sm:p-1.5 rounded-md", viewMode === "table" ? "bg-white shadow-sm" : "")}
                title="Table"
              >
                <Table2 className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-600" />
              </button>
              <button
                onClick={() => setViewMode("cards")}
                className={cn("p-1 sm:p-1.5 rounded-md", viewMode === "cards" ? "bg-white shadow-sm" : "")}
                title="Cards"
              >
                <LayoutGrid className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-600" />
              </button>
            </div>
            <Button onClick={() => setShowNewModal(true)} className="gap-1.5 sm:gap-2" size="sm">
              <Plus className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
              <span className="hidden xs:inline">New Appointment</span>
              <span className="xs:hidden">New</span>
            </Button>
          </div>
        }
      />

      {/* Calendar View */}
      {viewMode === "calendar" && (
        <Card padding="none" className="p-3 sm:p-4 md:p-5">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">January 2025</h2>
            <div className="flex items-center gap-1 sm:gap-2">
              <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8"><ChevronLeft className="w-3.5 sm:w-4 h-3.5 sm:h-4" /></Button>
              <Button variant="outline" size="xs" className="text-[10px] sm:text-xs">Today</Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8"><ChevronRight className="w-3.5 sm:w-4 h-3.5 sm:h-4" /></Button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-px bg-slate-200 rounded-lg overflow-hidden text-[10px] sm:text-xs">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="bg-slate-50 px-1 sm:px-2 py-1.5 sm:py-2 text-center font-semibold text-slate-500">{d}</div>
            ))}
            {calendarDays.map((day, i) => {
              const dayAppointments = mockAppointments.filter(
                (a) => new Date(a.date).getDate() === day.day && day.isCurrentMonth
              );
              const isToday = day.day === 20 && day.isCurrentMonth;
              return (
                <div
                  key={i}
                  className={cn(
                    "bg-white min-h-[60px] sm:min-h-[80px] md:min-h-[100px] p-1 sm:p-1.5",
                    !day.isCurrentMonth && "bg-slate-50/50"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-xs font-medium mb-0.5 sm:mb-1",
                      isToday ? "bg-primary-600 text-white" : day.isCurrentMonth ? "text-slate-700" : "text-slate-300"
                    )}
                  >
                    {day.day}
                  </span>
                  <div className="space-y-0.5 hidden sm:block">
                    {dayAppointments.slice(0, 2).map((apt) => (
                      <button
                        key={apt.id}
                        onClick={() => setSelectedAppointment(apt)}
                        className={cn(
                          "w-full text-left px-1 sm:px-1.5 py-0.5 rounded text-[8px] sm:text-[10px] truncate font-medium",
                          apt.status === "approved" ? "bg-emerald-100 text-emerald-700" :
                          apt.status === "completed" ? "bg-blue-100 text-blue-700" :
                          apt.status === "cancelled" ? "bg-red-100 text-red-700" :
                          "bg-amber-100 text-amber-700"
                        )}
                      >
                        {apt.time} {apt.title}
                      </button>
                    ))}
                    {dayAppointments.length > 2 && (
                      <span className="text-[8px] sm:text-[10px] text-slate-400 pl-1 sm:pl-1.5">+{dayAppointments.length - 2} more</span>
                    )}
                  </div>
                  {dayAppointments.length > 0 && (
                    <div className="sm:hidden flex gap-0.5 flex-wrap">
                      {dayAppointments.slice(0, 3).map((apt) => (
                        <div
                          key={apt.id}
                          className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            apt.status === "approved" ? "bg-emerald-500" :
                            apt.status === "completed" ? "bg-blue-500" :
                            apt.status === "cancelled" ? "bg-red-500" :
                            "bg-amber-500"
                          )}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Table View */}
      {viewMode === "table" && (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Appointment</th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Customer</th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Date & Time</th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Type</th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="text-right px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockAppointments.map((apt) => (
                  <tr key={apt.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                      <p className="text-xs sm:text-sm font-medium text-slate-900 truncate max-w-[150px] sm:max-w-none">{apt.title}</p>
                      <p className="text-[10px] sm:text-xs text-slate-500 md:hidden">{apt.customer.name}</p>
                    </td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 hidden md:table-cell">
                      <div className="flex items-center gap-2">
                        <Avatar name={apt.customer.name} size="sm" />
                        <span className="text-xs sm:text-sm text-slate-700 truncate max-w-[120px]">{apt.customer.name}</span>
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                      <div className="text-xs sm:text-sm text-slate-900">{formatDate(apt.date)}</div>
                      <div className="text-[10px] sm:text-xs text-slate-500">{apt.time} · {apt.duration} min</div>
                    </td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        {getTypeIcon(apt.type)}
                        <span className="text-xs sm:text-sm text-slate-600">{apt.type}</span>
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                      <Badge variant={statusVariant(apt.status)} size="sm">{apt.status}</Badge>
                    </td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                      <div className="flex items-center justify-end gap-0.5 sm:gap-1">
                        <button onClick={() => setSelectedAppointment(apt)} className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><Eye className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                        {apt.status === "scheduled" && (
                          <>
                            <button className="p-1 sm:p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-500"><Check className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                            <button className="p-1 sm:p-1.5 rounded-lg hover:bg-red-50 text-red-500"><X className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Cards View */}
      {viewMode === "cards" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {mockAppointments.map((apt) => (
            <Card key={apt.id} hover padding="none" className="group">
              <div className="p-3 sm:p-4 md:p-5">
                <div className="flex items-start justify-between mb-2 sm:mb-3">
                  <Badge variant={statusVariant(apt.status)} size="sm">{apt.status}</Badge>
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    {getTypeIcon(apt.type)}
                    <span className="text-[10px] sm:text-xs text-slate-500">{apt.type}</span>
                  </div>
                </div>
                <h3 className="font-semibold text-sm sm:text-base text-slate-900 mb-0.5 sm:mb-1 line-clamp-1">{apt.title}</h3>
                <p className="text-[10px] sm:text-xs text-slate-500 mb-3 sm:mb-4">{apt.id}</p>

                <div className="space-y-1.5 sm:space-y-2.5 mb-3 sm:mb-4">
                  <div className="flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm text-slate-600">
                    <User className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{apt.customer.name}</span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm text-slate-600">
                    <CalendarIcon className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400 shrink-0" />
                    <span>{formatDate(apt.date)} at {apt.time}</span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm text-slate-600">
                    <Clock className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400 shrink-0" />
                    <span>{apt.duration} minutes</span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm text-slate-600">
                    <MapPin className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{apt.location}</span>
                  </div>
                </div>

                {apt.officer && (
                  <div className="flex items-center gap-2 p-2 sm:p-2.5 bg-slate-50 rounded-lg mb-2 sm:mb-3">
                    <Avatar name={apt.officer.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] sm:text-xs font-medium text-slate-700 truncate">{apt.officer.name}</p>
                      <p className="text-[9px] sm:text-[10px] text-slate-500">Assigned Officer</p>
                    </div>
                  </div>
                )}

                {apt.notes && (
                  <p className="text-[10px] sm:text-xs text-slate-500 italic truncate">📝 {apt.notes}</p>
                )}
              </div>

              {apt.status === "scheduled" && (
                <div className="px-3 sm:px-4 md:px-5 py-2 sm:py-3 border-t border-slate-100 flex items-center gap-1.5 sm:gap-2">
                  <Button variant="primary" size="xs" className="flex-1 gap-1">
                    <Check className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> Approve
                  </Button>
                  <Button variant="outline" size="xs" className="gap-1">
                    <RefreshCw className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> <span className="hidden sm:inline">Reschedule</span>
                  </Button>
                  <Button variant="ghost" size="xs" className="text-red-500 hover:bg-red-50 hover:text-red-600 px-1.5">
                    <X className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* New Appointment Modal */}
      <Modal open={showNewModal} onClose={() => setShowNewModal(false)} title="Schedule Appointment" size="md">
        <div className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Title</label>
            <Input placeholder="Appointment title" />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Date</label>
              <Input type="date" />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Time</label>
              <Input type="time" />
            </div>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Type</label>
            <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
              <option>In-Person</option>
              <option>Virtual</option>
              <option>On-Site</option>
            </select>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Location</label>
            <Input placeholder="Meeting location or link" />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Notes</label>
            <textarea className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm resize-none" rows={3} placeholder="Additional notes..." />
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowNewModal(false)}>Cancel</Button>
            <Button onClick={() => setShowNewModal(false)}>Schedule</Button>
          </div>
        </div>
      </Modal>

      {/* Appointment Detail Modal */}
      <Modal open={!!selectedAppointment} onClose={() => setSelectedAppointment(null)} title="Appointment Details" size="md">
        {selectedAppointment && (
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-base sm:text-lg font-semibold text-slate-900">{selectedAppointment.title}</h3>
              <Badge variant={statusVariant(selectedAppointment.status)} size="sm">{selectedAppointment.status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2 sm:space-y-3">
                <div>
                  <span className="text-[10px] sm:text-xs text-slate-500 block">Date & Time</span>
                  <p className="text-xs sm:text-sm font-medium text-slate-900">{formatDate(selectedAppointment.date)} at {selectedAppointment.time}</p>
                </div>
                <div>
                  <span className="text-[10px] sm:text-xs text-slate-500 block">Duration</span>
                  <p className="text-xs sm:text-sm font-medium text-slate-900">{selectedAppointment.duration} minutes</p>
                </div>
              </div>
              <div className="space-y-2 sm:space-y-3">
                <div>
                  <span className="text-[10px] sm:text-xs text-slate-500 block">Type</span>
                  <p className="text-xs sm:text-sm font-medium text-slate-900">{selectedAppointment.type}</p>
                </div>
                <div>
                  <span className="text-[10px] sm:text-xs text-slate-500 block">Location</span>
                  <p className="text-xs sm:text-sm font-medium text-slate-900 break-all">{selectedAppointment.location}</p>
                </div>
              </div>
            </div>
            {selectedAppointment.notes && (
              <div className="p-2.5 sm:p-3 bg-amber-50 rounded-lg">
                <p className="text-xs sm:text-sm text-amber-800">📝 {selectedAppointment.notes}</p>
              </div>
            )}
            <div className="flex justify-end pt-2">
              <Button variant="outline" onClick={() => setSelectedAppointment(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
