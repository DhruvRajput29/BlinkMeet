import React from "react";
import { NavLink, Link } from "react-router-dom";
import {
  Sparkles,
  MessageCircle,
  Eye,
  LayoutDashboard,
  User,
  Shield,
  ClipboardList,
  Globe,
  Hash,
  Users,
  UserCheck,
  ShieldCheck,
  Mail,
  Info,
  Home,
} from "lucide-react";
import { canAccessPage } from "../../config/navigation";

export function MobileNavigation({
  open,
  user,
  unreadMessages,
  profileViewsCount,
  onClose,
  onLogout,
}) {
  if (!open) return null;

  const isAdmin = user?.role === "admin";
  const isRegularUser = Boolean(user) && !isAdmin;

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-violet-500/15 text-violet-300"
        : "text-slate-300 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <div className="space-y-1 border-t border-white/[0.07] bg-[#0b1120] px-4 py-4 shadow-xl lg:hidden">
      {canAccessPage(user, "talkToStrangers") && (
        <NavLink to="/talk-to-strangers" onClick={onClose} className={linkClass}>
          <Globe className="h-4 w-4 shrink-0" />
          Talk to Strangers
        </NavLink>
      )}

      {canAccessPage(user, "chatRooms") && (
        <NavLink to="/chat-rooms" onClick={onClose} className={linkClass}>
          <Hash className="h-4 w-4 shrink-0" />
          Chat Rooms
        </NavLink>
      )}

      {isRegularUser && (
        <>
          <NavLink to="/random-chat" onClick={onClose} className={linkClass}>
            <Sparkles className="h-4 w-4 shrink-0 text-violet-300" />
            Random Chat
          </NavLink>

          <NavLink to="/members" onClick={onClose} className={linkClass}>
            <Users className="h-4 w-4 shrink-0" />
            Members
          </NavLink>

          <NavLink to="/friends" onClick={onClose} className={linkClass}>
            <UserCheck className="h-4 w-4 shrink-0" />
            Friends
          </NavLink>

          <NavLink to="/home" onClick={onClose} className={linkClass}>
            <Home className="h-4 w-4 shrink-0" />
            Home
          </NavLink>

          <NavLink to="/messages" onClick={onClose} className={linkClass}>
            <MessageCircle className="h-4 w-4 shrink-0" />
            Messages {unreadMessages > 0 ? `(${unreadMessages})` : ""}
          </NavLink>

          <NavLink to="/profile-views" onClick={onClose} className={linkClass}>
            <Eye className="h-4 w-4 shrink-0" />
            Profile Views ({profileViewsCount})
          </NavLink>

          <NavLink to="/dashboard" onClick={onClose} className={linkClass}>
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            Dashboard
          </NavLink>

          <NavLink to="/profile" onClick={onClose} className={linkClass}>
            <User className="h-4 w-4 shrink-0" />
            Profile &amp; Settings
          </NavLink>
        </>
      )}

      {isAdmin && (
        <>
          <NavLink to="/admin" end onClick={onClose} className={linkClass}>
            <Shield className="h-4 w-4 shrink-0" />
            Admin Panel
          </NavLink>

          <NavLink to="/admin/activity-logs" onClick={onClose} className={linkClass}>
            <ClipboardList className="h-4 w-4 shrink-0" />
            Activity Logs
          </NavLink>
        </>
      )}

      {!isAdmin && (
        <div className="my-2 border-t border-slate-800/80 pt-2">
          <NavLink to="/about" onClick={onClose} className={linkClass}>
            <Info className="h-4 w-4 shrink-0" />
            About Us
          </NavLink>
          <NavLink to="/safety" onClick={onClose} className={linkClass}>
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Safety Guidelines
          </NavLink>
          <NavLink to="/contact" onClick={onClose} className={linkClass}>
            <Mail className="h-4 w-4 shrink-0" />
            Contact Us
          </NavLink>
        </div>
      )}

      {user ? (
        <button
          type="button"
          onClick={onLogout}
          className="w-full cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10"
        >
          Log out
        </button>
      ) : (
        <div className="flex gap-2 pt-2">
          <Link
            to="/login"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-700 py-2.5 text-center text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            onClick={onClose}
            className="flex-1 rounded-xl bg-brand-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-brand-500"
          >
            Sign Up
          </Link>
        </div>
      )}
    </div>
  );
}
