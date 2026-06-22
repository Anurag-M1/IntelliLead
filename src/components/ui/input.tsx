"use client";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, ...props }, ref) => {
    if (icon) {
      return (
        <div className="relative">
          <div className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</div>
          <input
            ref={ref}
            className={cn(
              "w-full h-8 sm:h-9 pl-8 sm:pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm",
              "placeholder:text-slate-400",
              "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
              "transition-colors duration-150",
              className
            )}
            {...props}
          />
        </div>
      );
    }

    return (
      <input
        ref={ref}
        className={cn(
          "w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm",
          "placeholder:text-slate-400",
          "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
          "transition-colors duration-150",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm",
        "placeholder:text-slate-400",
        "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
        "transition-colors duration-150 resize-none",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm",
        "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent",
        "transition-colors duration-150",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
