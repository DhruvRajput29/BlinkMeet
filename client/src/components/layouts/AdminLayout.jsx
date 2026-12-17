import React from "react";
import { NavLink } from "react-router-dom";
import { Shield, ClipboardList } from "lucide-react";

const ADMIN_TABS = [
  { to: "/admin", label: "Admin Overview", icon: Shield, end: true },
  { to: "/admin/activity-logs", label: "Activity Logs", icon: ClipboardList, end: false },
];

export function AdminLayout({ title, subtitle, action, children }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* <nav
        aria-label="Admin navigation"
        className="mb-6 flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5"
      >
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {tab.label}
            </NavLink>
          );
        })}
      </nav> */}

      {(title || subtitle || action) && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            {title && <h1 className="text-2xl font-bold text-white">{title}</h1>}
            {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}

      {children}
    </div>
  );
}
