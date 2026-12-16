import React from "react";
import { Link } from "react-router-dom";
import { Globe, ShieldCheck, Sparkles, Users, SkipForward, ArrowRight } from "lucide-react";
import { PublicLayout } from "../components/layouts/PublicLayout";
import { useAuth } from "../context/AuthContext";

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "Instant 1-on-1 Pairing",
    desc: "Join the real-time Socket.IO queue and get matched automatically with an eligible online member.",
  },
  {
    icon: SkipForward,
    title: "Skip Anytime with Next",
    desc: "Click Next to leave your current session cleanly and search for a brand-new conversation partner.",
  },
  {
    icon: ShieldCheck,
    title: "Block & Report Built In",
    desc: "Blocked users are automatically excluded from future matches, and reports go straight to moderators.",
  },
];

export function TalkToStrangersPage() {
  const { user, onlineCount } = useAuth();

  return (
    <PublicLayout
      kicker="1-on-1 Discovery"
      title="Talk to Strangers Safely"
      description="Connect instantaneously with people across topics and cities while keeping your personal details private."
      maxWidth="max-w-5xl"
    >
      <div className="space-y-8">
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-brand-900/80 via-slate-900 to-slate-900 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Globe className="h-3.5 w-3.5" />
                {onlineCount > 0 ? `${onlineCount} user(s) online now` : "Real-time text matching"}
              </span>
              <h2 className="text-2xl font-bold text-white">Start a spontaneous conversation</h2>
              <p className="max-w-xl text-sm text-slate-300">
                Prefer random pairing or want to browse who is online first? Choose either path
                below.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to={user ? "/random-chat" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-500"
              >
                <Sparkles className="h-4 w-4" />
                Start Random Chat
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={user ? "/members" : "/login"}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-700"
              >
                <Users className="h-4 w-4" />
                {user ? "Browse Members" : "Sign In"}
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/15 text-violet-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mb-1.5 font-bold text-white">{item.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </section>
      </div>
    </PublicLayout>
  );
}
