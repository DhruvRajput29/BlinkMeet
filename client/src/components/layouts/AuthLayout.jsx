import React from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";

export function AuthLayout({ title, subtitle, icon: Icon, footer, children }) {
  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col justify-center px-4 py-12 sm:py-16">
      <div className="pointer-events-none absolute left-1/2 top-6 -z-10 h-56 w-56 -translate-x-1/2 rounded-full bg-violet-600/15 blur-3xl" />

      <div className="rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
              <MessageSquare className="h-3.5 w-3.5" />
            </span>
            Blink<span className="text-violet-400">Meet</span>
          </Link>
          {Icon && (
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/10 text-violet-300">
              <Icon className="h-4 w-4" />
            </span>
          )}
        </div>

        <h1 className="text-2xl font-bold text-white">{title}</h1>
        {subtitle && <p className="mt-1 mb-6 text-sm text-slate-400">{subtitle}</p>}

        {children}

        {footer && (
          <div className="mt-6 border-t border-slate-800 pt-5 text-center text-sm text-slate-400">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
