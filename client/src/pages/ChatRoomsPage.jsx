
import React from "react";
import { Link } from "react-router-dom";
import {
  Hash,
  Cpu,
  Music,
  Gamepad2,
  Palette,
  Coffee,
  Globe,
  ArrowRight,
} from "lucide-react";

import { PublicLayout } from "../components/layouts/PublicLayout";
import { useAuth } from "../context/AuthContext";

const CHANNELS = [
  {
    topic: "Any",
    title: "General Lounge",
    desc: "Open matching across all topics—great for meeting anyone online right now.",
    icon: Globe,
  },
  {
    topic: "Technology",
    title: "Technology & Builders",
    desc: "Discuss coding, AI, gadgets, startups, and software ideas one-on-one.",
    icon: Cpu,
  },
  {
    topic: "Music & Movies",
    title: "Music & Movies",
    desc: "Share favorite playlists, film recommendations, and concert stories.",
    icon: Music,
  },
  {
    topic: "Gaming",
    title: "Gaming Room",
    desc: "Find fellow gamers to talk co-op, esports, indie titles, and hardware.",
    icon: Gamepad2,
  },
  {
    topic: "Design",
    title: "Design & Creative",
    desc: "Connect with UI/UX designers, illustrators, photographers, and creators.",
    icon: Palette,
  },
  {
    topic: "Casual",
    title: "Casual Coffee Chat",
    desc: "Relaxed everyday conversations, travel stories, and chill hangouts.",
    icon: Coffee,
  },
];

export function ChatRoomsPage() {
  const { user } = useAuth();

  return (
    <PublicLayout
      kicker="Topic Channels"
      title="Chat Rooms by Interest"
      description="Select a topic channel below to launch 1-on-1 random matching pre-filtered to that interest."
      maxWidth="max-w-5xl"
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((ch) => {
          const Icon = ch.icon;

          const target = user
            ? `/random-chat?topic=${encodeURIComponent(ch.topic)}`
            : "/register";

          return (
            <div
              key={ch.topic}
              className="flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-slate-900/85 p-6 shadow-lg backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-violet-500/60 hover:bg-slate-800/90"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/15 text-violet-300">
                    <Icon className="h-5 w-5" />
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                    <Hash className="h-3 w-3 text-violet-400" />
                    {ch.topic}
                  </span>
                </div>

                <h2 className="mb-1.5 text-lg font-bold text-white">
                  {ch.title}
                </h2>

                <p className="text-sm leading-relaxed text-slate-300">
                  {ch.desc}
                </p>
              </div>

              <Link
                to={target}
                className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-500"
              >
                {user ? "Match in Channel" : "Sign Up to Join"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </PublicLayout>
  );
}
