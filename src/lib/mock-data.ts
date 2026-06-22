// ============================================================
// MOCK DATA - Realistic enterprise data for all pages
// ============================================================

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  role: "admin" | "agent" | "manager" | "customer";
  department: string;
  status: "active" | "inactive";
  joinedAt: string;
  lastActive: string;
  ticketCount: number;
  appointmentCount: number;
}

export interface Conversation {
  id: string;
  customer: User;
  agent?: User;
  status: "open" | "pending" | "escalated" | "resolved";
  channel: "whatsapp" | "email" | "web";
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  messages: Message[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  type: "text" | "image" | "document" | "voice" | "system";
  timestamp: string;
  isBot: boolean;
  isCustomer: boolean;
  status: "sent" | "delivered" | "read";
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  customer: User;
  assignee?: User;
  status: "open" | "pending" | "escalated" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "critical";
  category: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

export interface Appointment {
  id: string;
  title: string;
  customer: User;
  officer?: User;
  date: string;
  time: string;
  duration: number;
  status: "scheduled" | "approved" | "rejected" | "completed" | "cancelled";
  type: string;
  location: string;
  notes: string;
}

export interface Document {
  id: string;
  name: string;
  type: "pdf" | "doc" | "xlsx" | "txt" | "csv";
  category: string;
  version: string;
  status: "indexed" | "processing" | "draft" | "failed";
  uploadedAt: string;
  uploadedBy: string;
  size: string;
  chunks: number;
  folder: string;
}

export interface Email {
  id: string;
  to: string;
  subject: string;
  status: "sent" | "failed" | "pending";
  template: string;
  sentAt: string;
  openedAt?: string;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  resource: string;
  details: string;
  timestamp: string;
  ip: string;
  category: "user" | "admin" | "system" | "document" | "ai";
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  type: "info" | "warning" | "success" | "error";
  read: boolean;
  createdAt: string;
}

// Mock Users
export const mockUsers: User[] = [
  { id: "u1", name: "Sarah Johnson", email: "sarah.johnson@gov.za", phone: "+27 82 345 6789", role: "admin", department: "IT Administration", status: "active", joinedAt: "2024-01-15", lastActive: "2025-01-20T14:30:00", ticketCount: 12, appointmentCount: 5 },
  { id: "u2", name: "Michael Chen", email: "michael.chen@logistics.co", phone: "+27 71 234 5678", role: "agent", department: "Customer Support", status: "active", joinedAt: "2024-03-22", lastActive: "2025-01-20T13:15:00", ticketCount: 45, appointmentCount: 8 },
  { id: "u3", name: "Priya Naidoo", email: "priya.naidoo@transport.org", phone: "+27 63 456 7890", role: "manager", department: "Operations", status: "active", joinedAt: "2024-02-10", lastActive: "2025-01-20T11:45:00", ticketCount: 23, appointmentCount: 15 },
  { id: "u4", name: "James Williams", email: "james.w@department.gov", phone: "+27 84 567 8901", role: "customer", department: "Public Services", status: "active", joinedAt: "2024-06-01", lastActive: "2025-01-19T16:20:00", ticketCount: 3, appointmentCount: 2 },
  { id: "u5", name: "Fatima Al-Rashid", email: "fatima@shipping.co", phone: "+27 72 678 9012", role: "customer", department: "Logistics", status: "active", joinedAt: "2024-04-15", lastActive: "2025-01-20T09:30:00", ticketCount: 7, appointmentCount: 4 },
  { id: "u6", name: "David Okonkwo", email: "david.o@metro.gov", phone: "+27 61 789 0123", role: "agent", department: "Transport Services", status: "active", joinedAt: "2024-05-20", lastActive: "2025-01-20T10:00:00", ticketCount: 34, appointmentCount: 11 },
  { id: "u7", name: "Lisa van der Berg", email: "lisa.vdb@corp.co.za", phone: "+27 83 890 1234", role: "manager", department: "HR", status: "active", joinedAt: "2024-01-05", lastActive: "2025-01-18T15:45:00", ticketCount: 18, appointmentCount: 9 },
  { id: "u8", name: "Ahmed Hassan", email: "ahmed.h@freight.co", phone: "+27 74 901 2345", role: "customer", department: "Fleet Management", status: "inactive", joinedAt: "2024-07-12", lastActive: "2025-01-10T08:30:00", ticketCount: 5, appointmentCount: 1 },
  { id: "u9", name: "Rebecca Molefe", email: "rebecca.m@services.gov", phone: "+27 65 012 3456", role: "agent", department: "Citizen Services", status: "active", joinedAt: "2024-08-01", lastActive: "2025-01-20T12:00:00", ticketCount: 28, appointmentCount: 6 },
  { id: "u10", name: "Thomas Kruger", email: "thomas.k@logistics.co", phone: "+27 82 123 4567", role: "customer", department: "Warehousing", status: "active", joinedAt: "2024-09-15", lastActive: "2025-01-19T14:00:00", ticketCount: 9, appointmentCount: 3 },
];

// Mock Messages for conversations
const conversationMessages: Message[][] = [
  [
    { id: "m1", senderId: "u4", senderName: "James Williams", content: "Good morning, I need help with my permit renewal application. The reference number is PR-2025-0847.", type: "text", timestamp: "2025-01-20T08:30:00", isBot: false, isCustomer: true, status: "read" },
    { id: "m2", senderId: "bot", senderName: "AI Assistant", content: "Good morning, James! I'd be happy to help you with your permit renewal. Let me look up reference PR-2025-0847 for you.", type: "text", timestamp: "2025-01-20T08:30:15", isBot: true, isCustomer: false, status: "read" },
    { id: "m3", senderId: "bot", senderName: "AI Assistant", content: "I found your application. Your permit renewal for Commercial Vehicle License (Class C) is currently under review. The expected processing time is 5-7 business days. Your application was received on January 15, 2025.", type: "text", timestamp: "2025-01-20T08:30:30", isBot: true, isCustomer: false, status: "read" },
    { id: "m4", senderId: "u4", senderName: "James Williams", content: "That's great, but I need it urgently. Is there a way to expedite the process?", type: "text", timestamp: "2025-01-20T08:32:00", isBot: false, isCustomer: true, status: "read" },
    { id: "m5", senderId: "bot", senderName: "AI Assistant", content: "I understand the urgency. There are two options available:\n\n1. **Express Processing** - Additional fee of R250, reduces processing to 2 business days\n2. **In-Person Visit** - You can visit the Transport Office at 120 Main Street between 8:00-16:00\n\nWould you like me to schedule an appointment or initiate express processing?", type: "text", timestamp: "2025-01-20T08:32:20", isBot: true, isCustomer: false, status: "read" },
    { id: "m6", senderId: "u4", senderName: "James Williams", content: "Please schedule an appointment for tomorrow morning if possible.", type: "text", timestamp: "2025-01-20T08:35:00", isBot: false, isCustomer: true, status: "read" },
  ],
  [
    { id: "m10", senderId: "u5", senderName: "Fatima Al-Rashid", content: "Hi, I'm having trouble tracking my shipment. Container ID: SHP-29471-ZA", type: "text", timestamp: "2025-01-20T09:15:00", isBot: false, isCustomer: true, status: "read" },
    { id: "m11", senderId: "bot", senderName: "AI Assistant", content: "Hello Fatima! Let me check the status of shipment SHP-29471-ZA for you right away.", type: "text", timestamp: "2025-01-20T09:15:10", isBot: true, isCustomer: false, status: "read" },
    { id: "m12", senderId: "bot", senderName: "AI Assistant", content: "📦 **Shipment Status: In Transit**\n\n- Container: SHP-29471-ZA\n- Origin: Cape Town Port\n- Destination: Johannesburg Warehouse\n- ETA: January 22, 2025\n- Current Location: Bloemfontein Depot\n\nThe shipment is on schedule. Would you like to set up delivery notifications?", type: "text", timestamp: "2025-01-20T09:15:25", isBot: true, isCustomer: false, status: "read" },
    { id: "m13", senderId: "u5", senderName: "Fatima Al-Rashid", content: "Yes, please enable notifications. Also, can I change the delivery address?", type: "text", timestamp: "2025-01-20T09:18:00", isBot: false, isCustomer: true, status: "delivered" },
  ],
  [
    { id: "m20", senderId: "u10", senderName: "Thomas Kruger", content: "I need to dispute an invoice. Invoice #INV-2025-1893 has incorrect charges.", type: "text", timestamp: "2025-01-19T14:00:00", isBot: false, isCustomer: true, status: "read" },
    { id: "m21", senderId: "bot", senderName: "AI Assistant", content: "I understand you'd like to dispute Invoice #INV-2025-1893. Let me pull up the details.", type: "text", timestamp: "2025-01-19T14:00:15", isBot: true, isCustomer: false, status: "read" },
    { id: "m22", senderId: "bot", senderName: "AI Assistant", content: "I've found the invoice. The total amount is R45,230.00 for warehousing services in December 2024. Could you please specify which charges you believe are incorrect?", type: "text", timestamp: "2025-01-19T14:00:30", isBot: true, isCustomer: false, status: "read" },
    { id: "m23", senderId: "u10", senderName: "Thomas Kruger", content: "The storage fee is listed as R15,000 but our contract rate is R12,000 per month. Also, there's a handling charge of R3,500 that I wasn't informed about.", type: "text", timestamp: "2025-01-19T14:05:00", isBot: false, isCustomer: true, status: "read" },
    { id: "m24", senderId: "bot", senderName: "AI Assistant", content: "Thank you for providing those details. I'm escalating this to our billing department for review. A support agent will be assigned to handle your dispute. You should receive a response within 24 hours.", type: "text", timestamp: "2025-01-19T14:05:20", isBot: true, isCustomer: false, status: "read" },
    { id: "m25", senderId: "system", senderName: "System", content: "Conversation escalated to billing department. Agent Rebecca Molefe assigned.", type: "system", timestamp: "2025-01-19T14:05:25", isBot: false, isCustomer: false, status: "read" },
  ],
];

// Mock Conversations
export const mockConversations: Conversation[] = [
  { id: "c1", customer: mockUsers[3], agent: mockUsers[1], status: "open", channel: "whatsapp", lastMessage: "Please schedule an appointment for tomorrow morning if possible.", lastMessageAt: "2025-01-20T08:35:00", unreadCount: 1, messages: conversationMessages[0] },
  { id: "c2", customer: mockUsers[4], status: "pending", channel: "whatsapp", lastMessage: "Yes, please enable notifications. Also, can I change the delivery address?", lastMessageAt: "2025-01-20T09:18:00", unreadCount: 2, messages: conversationMessages[1] },
  { id: "c3", customer: mockUsers[9], agent: mockUsers[8], status: "escalated", channel: "whatsapp", lastMessage: "Conversation escalated to billing department.", lastMessageAt: "2025-01-19T14:05:25", unreadCount: 0, messages: conversationMessages[2] },
  { id: "c4", customer: mockUsers[7], status: "resolved", channel: "email", lastMessage: "Thank you, the issue has been resolved.", lastMessageAt: "2025-01-18T16:30:00", unreadCount: 0, messages: [] },
  { id: "c5", customer: mockUsers[3], agent: mockUsers[5], status: "open", channel: "whatsapp", lastMessage: "What documents do I need for the application?", lastMessageAt: "2025-01-20T10:45:00", unreadCount: 3, messages: [] },
  { id: "c6", customer: mockUsers[4], agent: mockUsers[1], status: "open", channel: "web", lastMessage: "Can you provide a tracking update?", lastMessageAt: "2025-01-20T11:20:00", unreadCount: 1, messages: [] },
  { id: "c7", customer: mockUsers[9], status: "pending", channel: "whatsapp", lastMessage: "I'd like to reschedule my pickup.", lastMessageAt: "2025-01-20T07:00:00", unreadCount: 1, messages: [] },
  { id: "c8", customer: mockUsers[7], agent: mockUsers[8], status: "resolved", channel: "email", lastMessage: "Fleet inspection report received. Thank you.", lastMessageAt: "2025-01-17T12:00:00", unreadCount: 0, messages: [] },
];

// Mock Tickets
export const mockTickets: Ticket[] = [
  { id: "TKT-001", title: "Permit Renewal Delay", description: "Commercial vehicle permit renewal has been pending for over 10 days without update.", customer: mockUsers[3], assignee: mockUsers[1], status: "open", priority: "high", category: "Permits", createdAt: "2025-01-18T09:00:00", updatedAt: "2025-01-20T08:35:00", tags: ["permit", "urgent", "transport"] },
  { id: "TKT-002", title: "Invoice Dispute - Incorrect Charges", description: "Storage fee overcharge on Invoice #INV-2025-1893. Contract rate is R12,000 but billed R15,000.", customer: mockUsers[9], assignee: mockUsers[8], status: "escalated", priority: "critical", category: "Billing", createdAt: "2025-01-19T14:00:00", updatedAt: "2025-01-20T10:00:00", tags: ["billing", "dispute", "contract"] },
  { id: "TKT-003", title: "Shipment Delivery Address Change", description: "Need to update delivery address for container SHP-29471-ZA before arrival.", customer: mockUsers[4], assignee: mockUsers[5], status: "pending", priority: "medium", category: "Logistics", createdAt: "2025-01-20T09:18:00", updatedAt: "2025-01-20T09:30:00", tags: ["shipment", "address-change"] },
  { id: "TKT-004", title: "Fleet Inspection Report Missing", description: "Quarterly fleet inspection report for Q4 2024 not yet available in the system.", customer: mockUsers[7], assignee: mockUsers[5], status: "resolved", priority: "low", category: "Fleet", createdAt: "2025-01-15T10:00:00", updatedAt: "2025-01-17T12:00:00", tags: ["fleet", "inspection", "report"] },
  { id: "TKT-005", title: "Access Request - Warehouse Portal", description: "New employee needs access credentials for the warehouse management portal.", customer: mockUsers[9], assignee: mockUsers[6], status: "open", priority: "medium", category: "Access", createdAt: "2025-01-20T08:00:00", updatedAt: "2025-01-20T08:00:00", tags: ["access", "portal", "onboarding"] },
  { id: "TKT-006", title: "Route Optimization Request", description: "Request to optimize delivery routes for the Northern region fleet.", customer: mockUsers[4], assignee: mockUsers[2], status: "pending", priority: "low", category: "Operations", createdAt: "2025-01-19T11:00:00", updatedAt: "2025-01-20T07:00:00", tags: ["routes", "optimization"] },
  { id: "TKT-007", title: "WhatsApp Integration Error", description: "Some customer messages not being received since system update.", customer: mockUsers[0], assignee: mockUsers[1], status: "critical" as Ticket["status"], priority: "critical", category: "Technical", createdAt: "2025-01-20T06:00:00", updatedAt: "2025-01-20T06:30:00", tags: ["whatsapp", "integration", "critical"] },
  { id: "TKT-008", title: "Document Upload Failure", description: "Unable to upload PDF documents larger than 10MB to knowledge base.", customer: mockUsers[2], assignee: mockUsers[1], status: "open", priority: "high", category: "Technical", createdAt: "2025-01-19T16:00:00", updatedAt: "2025-01-20T09:00:00", tags: ["documents", "upload", "bug"] },
];

// Mock Appointments
export const mockAppointments: Appointment[] = [
  { id: "APT-001", title: "Permit Renewal Consultation", customer: mockUsers[3], officer: mockUsers[5], date: "2025-01-21", time: "09:00", duration: 30, status: "approved", type: "In-Person", location: "Transport Office - Room 204", notes: "Bring original ID and vehicle registration documents" },
  { id: "APT-002", title: "Contract Review Meeting", customer: mockUsers[9], officer: mockUsers[2], date: "2025-01-21", time: "10:30", duration: 60, status: "scheduled", type: "Virtual", location: "Microsoft Teams", notes: "Review Q1 2025 service agreement" },
  { id: "APT-003", title: "Fleet Inspection", customer: mockUsers[7], officer: mockUsers[5], date: "2025-01-22", time: "08:00", duration: 120, status: "scheduled", type: "On-Site", location: "Client Depot - Sandton", notes: "Annual fleet safety inspection" },
  { id: "APT-004", title: "Billing Dispute Resolution", customer: mockUsers[9], officer: mockUsers[8], date: "2025-01-22", time: "14:00", duration: 45, status: "approved", type: "Virtual", location: "Zoom Meeting", notes: "Discuss invoice INV-2025-1893" },
  { id: "APT-005", title: "New Client Onboarding", customer: mockUsers[4], officer: mockUsers[2], date: "2025-01-23", time: "11:00", duration: 90, status: "scheduled", type: "In-Person", location: "Head Office - Boardroom A", notes: "Welcome orientation and system setup" },
  { id: "APT-006", title: "Compliance Review", customer: mockUsers[3], officer: mockUsers[6], date: "2025-01-20", time: "15:00", duration: 60, status: "completed", type: "Virtual", location: "Google Meet", notes: "Annual compliance documentation review" },
  { id: "APT-007", title: "Service Upgrade Consultation", customer: mockUsers[4], officer: mockUsers[2], date: "2025-01-24", time: "09:30", duration: 45, status: "scheduled", type: "Virtual", location: "Microsoft Teams", notes: "Discuss premium tier migration" },
  { id: "APT-008", title: "Warehouse Visit", customer: mockUsers[9], officer: mockUsers[5], date: "2025-01-20", time: "10:00", duration: 60, status: "cancelled", type: "On-Site", location: "Midrand Warehouse", notes: "Cancelled due to weather conditions" },
];

// Mock Documents
export const mockDocuments: Document[] = [
  { id: "d1", name: "Employee Handbook 2025", type: "pdf", category: "HR", version: "3.1", status: "indexed", uploadedAt: "2025-01-10", uploadedBy: "Lisa van der Berg", size: "2.4 MB", chunks: 156, folder: "HR" },
  { id: "d2", name: "Standard Operating Procedures - Logistics", type: "pdf", category: "Operations", version: "2.0", status: "indexed", uploadedAt: "2025-01-12", uploadedBy: "Priya Naidoo", size: "5.8 MB", chunks: 342, folder: "SOPs" },
  { id: "d3", name: "Pricing Schedule Q1 2025", type: "xlsx", category: "Finance", version: "1.0", status: "indexed", uploadedAt: "2025-01-15", uploadedBy: "Sarah Johnson", size: "1.2 MB", chunks: 89, folder: "Pricing" },
  { id: "d4", name: "Service Level Agreement - Premium", type: "doc", category: "Legal", version: "4.2", status: "indexed", uploadedAt: "2025-01-08", uploadedBy: "Sarah Johnson", size: "890 KB", chunks: 67, folder: "Contracts" },
  { id: "d5", name: "Fleet Safety Guidelines", type: "pdf", category: "Safety", version: "1.5", status: "indexed", uploadedAt: "2025-01-05", uploadedBy: "David Okonkwo", size: "3.1 MB", chunks: 198, folder: "Policies" },
  { id: "d6", name: "Customer FAQ Database", type: "csv", category: "Support", version: "8.0", status: "processing", uploadedAt: "2025-01-20", uploadedBy: "Michael Chen", size: "456 KB", chunks: 0, folder: "FAQs" },
  { id: "d7", name: "Warehouse Operations Manual", type: "pdf", category: "Operations", version: "2.3", status: "indexed", uploadedAt: "2025-01-03", uploadedBy: "Priya Naidoo", size: "7.2 MB", chunks: 445, folder: "Operations" },
  { id: "d8", name: "Transport Regulations Summary", type: "pdf", category: "Legal", version: "1.0", status: "draft", uploadedAt: "2025-01-19", uploadedBy: "David Okonkwo", size: "1.8 MB", chunks: 0, folder: "Policies" },
  { id: "d9", name: "Onboarding Checklist", type: "doc", category: "HR", version: "2.1", status: "indexed", uploadedAt: "2024-12-15", uploadedBy: "Lisa van der Berg", size: "340 KB", chunks: 28, folder: "HR" },
  { id: "d10", name: "API Integration Guide", type: "pdf", category: "Technical", version: "1.2", status: "indexed", uploadedAt: "2025-01-18", uploadedBy: "Sarah Johnson", size: "4.5 MB", chunks: 267, folder: "SOPs" },
];

// Mock Emails
export const mockEmails: Email[] = [
  { id: "e1", to: "james.w@department.gov", subject: "Appointment Confirmation - January 21", status: "sent", template: "Appointment Confirmation", sentAt: "2025-01-20T08:36:00", openedAt: "2025-01-20T08:40:00" },
  { id: "e2", to: "fatima@shipping.co", subject: "Shipment Update - SHP-29471-ZA", status: "sent", template: "Shipment Notification", sentAt: "2025-01-20T09:20:00" },
  { id: "e3", to: "thomas.k@logistics.co", subject: "Ticket Update - Invoice Dispute", status: "sent", template: "Ticket Update", sentAt: "2025-01-19T14:10:00", openedAt: "2025-01-19T14:25:00" },
  { id: "e4", to: "ahmed.h@freight.co", subject: "Fleet Inspection Reminder", status: "failed", template: "Appointment Reminder", sentAt: "2025-01-20T07:00:00" },
  { id: "e5", to: "rebecca.m@services.gov", subject: "Weekly Performance Report", status: "sent", template: "Agent Report", sentAt: "2025-01-20T06:00:00", openedAt: "2025-01-20T08:00:00" },
  { id: "e6", to: "david.o@metro.gov", subject: "New Ticket Assignment - TKT-007", status: "sent", template: "Ticket Assignment", sentAt: "2025-01-20T06:05:00" },
  { id: "e7", to: "priya.naidoo@transport.org", subject: "Document Processing Complete", status: "sent", template: "Document Status", sentAt: "2025-01-20T05:00:00", openedAt: "2025-01-20T07:30:00" },
  { id: "e8", to: "lisa.vdb@corp.co.za", subject: "Monthly Analytics Summary", status: "failed", template: "Analytics Report", sentAt: "2025-01-19T23:00:00" },
];

// Mock Audit Logs
export const mockAuditLogs: AuditLog[] = [
  { id: "a1", user: "Sarah Johnson", action: "Updated AI Configuration", resource: "AI Settings", details: "Changed AI provider from OpenAI to Anthropic Claude", timestamp: "2025-01-20T14:30:00", ip: "192.168.1.45", category: "ai" },
  { id: "a2", user: "Michael Chen", action: "Escalated Conversation", resource: "Conversation #c3", details: "Escalated invoice dispute to billing department", timestamp: "2025-01-19T14:05:25", ip: "192.168.1.22", category: "user" },
  { id: "a3", user: "System", action: "Document Indexed", resource: "Employee Handbook 2025", details: "Successfully indexed 156 chunks from PDF document", timestamp: "2025-01-10T10:30:00", ip: "127.0.0.1", category: "document" },
  { id: "a4", user: "Priya Naidoo", action: "Created Appointment", resource: "APT-003", details: "Scheduled fleet inspection for January 22", timestamp: "2025-01-20T11:00:00", ip: "192.168.1.33", category: "user" },
  { id: "a5", user: "Sarah Johnson", action: "Updated User Role", resource: "User: Rebecca Molefe", details: "Changed role from agent to senior agent", timestamp: "2025-01-19T16:00:00", ip: "192.168.1.45", category: "admin" },
  { id: "a6", user: "System", action: "Auto-Response Sent", resource: "Conversation #c1", details: "AI responded to permit renewal inquiry", timestamp: "2025-01-20T08:30:15", ip: "127.0.0.1", category: "ai" },
  { id: "a7", user: "Lisa van der Berg", action: "Uploaded Document", resource: "Employee Handbook 2025", details: "Uploaded new version 3.1 of employee handbook", timestamp: "2025-01-10T10:00:00", ip: "192.168.1.67", category: "document" },
  { id: "a8", user: "System", action: "Failed Email Delivery", resource: "Email to ahmed.h@freight.co", details: "SMTP connection timeout after 3 retries", timestamp: "2025-01-20T07:05:00", ip: "127.0.0.1", category: "system" },
  { id: "a9", user: "David Okonkwo", action: "Resolved Ticket", resource: "TKT-004", details: "Fleet inspection report generated and attached", timestamp: "2025-01-17T12:00:00", ip: "192.168.1.89", category: "user" },
  { id: "a10", user: "Sarah Johnson", action: "Updated System Prompt", resource: "AI Configuration", details: "Modified customer greeting prompt template", timestamp: "2025-01-18T09:00:00", ip: "192.168.1.45", category: "ai" },
];

// Mock Notifications
export const mockNotifications: Notification[] = [
  { id: "n1", title: "New Escalated Ticket", description: "Ticket TKT-002 has been escalated to critical priority", type: "error", read: false, createdAt: "2025-01-20T10:00:00" },
  { id: "n2", title: "Appointment Approved", description: "APT-001 for James Williams has been approved", type: "success", read: false, createdAt: "2025-01-20T09:00:00" },
  { id: "n3", title: "Document Processing Complete", description: "Employee Handbook 2025 has been successfully indexed", type: "info", read: true, createdAt: "2025-01-20T08:00:00" },
  { id: "n4", title: "Email Delivery Failed", description: "Failed to deliver reminder email to ahmed.h@freight.co", type: "warning", read: false, createdAt: "2025-01-20T07:05:00" },
  { id: "n5", title: "New Customer Message", description: "Fatima Al-Rashid sent a new message about shipment tracking", type: "info", read: true, createdAt: "2025-01-20T09:15:00" },
];

// Chart Data
export const dailyConversationsData = [
  { date: "Mon", conversations: 45, resolved: 38 },
  { date: "Tue", conversations: 52, resolved: 44 },
  { date: "Wed", conversations: 61, resolved: 55 },
  { date: "Thu", conversations: 48, resolved: 42 },
  { date: "Fri", conversations: 73, resolved: 65 },
  { date: "Sat", conversations: 28, resolved: 25 },
  { date: "Sun", conversations: 15, resolved: 13 },
];

export const weeklyActivityData = [
  { week: "W1", messages: 320, tickets: 24, appointments: 12 },
  { week: "W2", messages: 450, tickets: 31, appointments: 18 },
  { week: "W3", messages: 380, tickets: 28, appointments: 15 },
  { week: "W4", messages: 520, tickets: 35, appointments: 22 },
];

export const monthlyGrowthData = [
  { month: "Aug", users: 120, conversations: 890 },
  { month: "Sep", users: 185, conversations: 1240 },
  { month: "Oct", users: 240, conversations: 1680 },
  { month: "Nov", users: 310, conversations: 2150 },
  { month: "Dec", users: 385, conversations: 2890 },
  { month: "Jan", users: 462, conversations: 3420 },
];

export const aiUsageData = [
  { name: "Anthropic", value: 45, color: "#2563EB" },
  { name: "OpenAI", value: 30, color: "#14B8A6" },
  { name: "Gemini", value: 15, color: "#F59E0B" },
  { name: "Grok", value: 10, color: "#8B5CF6" },
];

export const supportPerformanceData = [
  { metric: "First Response", value: 92, target: 95 },
  { metric: "Resolution Rate", value: 87, target: 90 },
  { metric: "Customer Sat.", value: 94, target: 90 },
  { metric: "AI Accuracy", value: 89, target: 85 },
  { metric: "Avg Handle Time", value: 78, target: 80 },
];

export const conversationVolumeData = [
  { month: "Aug", whatsapp: 650, email: 180, web: 60 },
  { month: "Sep", whatsapp: 890, email: 250, web: 100 },
  { month: "Oct", whatsapp: 1200, email: 320, web: 160 },
  { month: "Nov", whatsapp: 1500, email: 420, web: 230 },
  { month: "Dec", whatsapp: 2100, email: 520, web: 270 },
  { month: "Jan", whatsapp: 2500, email: 600, web: 320 },
];

export const agentPerformanceData = [
  { name: "Michael Chen", resolved: 145, avgTime: 4.2, satisfaction: 96 },
  { name: "David Okonkwo", resolved: 128, avgTime: 5.1, satisfaction: 93 },
  { name: "Rebecca Molefe", resolved: 112, avgTime: 3.8, satisfaction: 97 },
];

// Folder structure
export const mockFolders = [
  { id: "f1", name: "Policies", icon: "shield", count: 12, color: "#2563EB" },
  { id: "f2", name: "SOPs", icon: "book", count: 8, color: "#14B8A6" },
  { id: "f3", name: "Pricing", icon: "dollar-sign", count: 5, color: "#F59E0B" },
  { id: "f4", name: "Contracts", icon: "file-text", count: 15, color: "#8B5CF6" },
  { id: "f5", name: "HR", icon: "users", count: 9, color: "#EC4899" },
  { id: "f6", name: "Operations", icon: "settings", count: 7, color: "#22C55E" },
  { id: "f7", name: "FAQs", icon: "help-circle", count: 3, color: "#F97316" },
];
