import React from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  User,
  Settings,
  Shield,
  MessageSquare,
  Users,
  Eye,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { UserLayout } from "../components/layouts/UserLayout";

export function DashboardPage() {
  const { user, onlineCount } = useAuth();
  const location = [user?.city, user?.country].filter(Boolean).join(", ");

  return (
    <UserLayout>
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-800 bg-gradient-to-r from-brand-900 to-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-white/20 text-xl font-extrabold text-white"
              style={{ backgroundColor: user?.avatarColor || "#53429b" }}
            >
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
              <p className="mt-0.5 text-sm text-slate-300">
                {location ? `${location} • ` : ""}
                Preferred Topic:{" "}
                <span className="font-semibold text-white">
                  {user?.preferences?.topic || "Any"}
                </span>
                {onlineCount > 0 && ` • ${onlineCount} user(s) online right now`}
              </p>
            </div>
          </div>

          <Link
            to="/random-chat"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-brand-500"
          >
            <Sparkles className="h-4 w-4" />
            Start Random Chat
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/random-chat"
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-violet-500/50"
          >
            <MessageSquare className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-1 font-bold text-white">Random Chat Queue</h2>
            <p className="text-sm text-slate-400">
              Jump into real-time one-to-one matching or test live messaging with BlinkBot.
            </p>
          </Link>

          <Link
            to="/members"
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-violet-500/50"
          >
            <Users className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-1 font-bold text-white">Members Directory</h2>
            <p className="text-sm text-slate-400">
              Browse online members, filter by location or topic, and start a conversation.
            </p>
          </Link>

          <Link
            to="/messages"
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-violet-500/50"
          >
            <MessageCircle className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-1 font-bold text-white">Direct Messages</h2>
            <p className="text-sm text-slate-400">
              Open your private message inbox and continue conversations with members.
            </p>
          </Link>

          <Link
            to="/profile-views"
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-violet-500/50"
          >
            <Eye className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-1 font-bold text-white">Profile Visitors</h2>
            <p className="text-sm text-slate-400">
              Check who viewed your profile recently and reach out directly.
            </p>
          </Link>

          <Link
            to="/profile"
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-violet-500/50"
          >
            <User className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-1 font-bold text-white">Profile Management</h2>
            <p className="text-sm text-slate-400">
              Update your display name, location, avatar badge color, bio, and matching topic.
            </p>
          </Link>

          <Link
            to="/settings"
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-violet-500/50"
          >
            <Settings className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-1 font-bold text-white">Account &amp; Privacy</h2>
            <p className="text-sm text-slate-400">
              Manage privacy toggles, blocked users ({user?.blockedUsers?.length || 0}), and
              password.
            </p>
          </Link>

          <Link
            to="/safety"
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-violet-500/50 sm:col-span-2 lg:col-span-3"
          >
            <Shield className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-1 font-bold text-white">Safety Guidelines</h2>
            <p className="text-sm text-slate-400">
              Review community rules, reporting workflows, and privacy tips.
            </p>
          </Link>
        </div>
      </div>
    </UserLayout>
  );
}
