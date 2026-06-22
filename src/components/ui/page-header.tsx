"use client";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, action, className }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-3 mb-4 sm:mb-6", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">{title}</h1>
          {description && (
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 line-clamp-2">{description}</p>
          )}
        </div>
        {action && (
          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">{action}</div>
        )}
      </div>
    </div>
  );
}
