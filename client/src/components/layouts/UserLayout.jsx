
import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Sparkles,
  Users,
  MessageCircle,
  Eye,
  User,
  Settings,
} from "lucide-react";

const USER_TABS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/messages", label: "Messages", icon: MessageCircle },
  { to: "/profile-views", label: "Profile Views", icon: Eye },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function UserLayout({
  title,
  subtitle,
  action,
  maxWidth = "max-w-6xl",
  showNavbar = true,
  children,
}) {
  return (
    <div className={`mx-auto w-full ${maxWidth} px-4 py-6 sm:px-6 sm:py-8`}>

      {/* Sub-navigation bar */}
      {showNavbar && (
        <nav
          aria-label="User workspace navigation"
          className="mb-6 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5"
        >
          {USER_TABS.map((tab) => {
            const Icon = tab.icon;

            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    isActive
                      ? "bg-brand-600 text-white shadow-sm"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {tab.label}
              </NavLink>
            );
          })}
        </nav>
      )}

      {(title || subtitle || action) && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            {title && (
              <h1 className="text-2xl font-bold text-white">{title}</h1>
            )}
            {subtitle && (
              <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      )}

      {children}
    </div>
  );
}
