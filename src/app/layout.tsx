import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mag AI - Intelligent Customer Support & Operations Platform",
  description: "AI-Powered WhatsApp Customer Support, Knowledge Management, Ticketing, Appointment Scheduling, and Operations Platform",
  keywords: "AI support, WhatsApp business, customer service, ticketing, knowledge base, operations platform",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
