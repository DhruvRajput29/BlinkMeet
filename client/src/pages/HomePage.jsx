import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Users,
  MessageCircle,
  Lock,
  ArrowRight,
  Sliders,
  Globe,
  Hash,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const TOPICS = ["Any", "Technology", "Music & Movies", "Gaming", "Design", "Casual"];

const CHAT_MODES = [
  {
    icon: Sparkles,
    title: "Random Chat",
    desc: "Instant 1-on-1 matching with online people worldwide using topic preferences.",
    toAuth: "/random-chat",
    toGuest: "/register",
    cta: "Match Now",
  },
  {
    icon: Globe,
    title: "Talk to Strangers",
    desc: "Jump into anonymous-friendly text sessions with built-in skip, block, and report tools.",
    toAuth: "/talk-to-strangers",
    toGuest: "/talk-to-strangers",
    cta: "Explore Portal",
  },
  {
    icon: Hash,
    title: "Topic Chat Rooms",
    desc: "Pick an interest channel—Technology, Gaming, Music, or Casual—and start matching.",
    toAuth: "/chat-rooms",
    toGuest: "/chat-rooms",
    cta: "Browse Channels",
  },
];

const FEATURES = [
  {
    icon: Zap,
    title: "Instant Random Matching",
    desc: "Connect one-to-one with eligible online users based on availability and topic preferences.",
  },
  {
    icon: MessageCircle,
    title: "Real-Time Messaging",
    desc: "Low-latency Socket.IO delivery with typing indicators, timestamps, and emoji support.",
  },
  {
    icon: ShieldCheck,
    title: "Built-In Safety & Moderation",
    desc: "Report inappropriate behavior, block users instantly, and stay protected with rate limits.",
  },
  {
    icon: Lock,
    title: "Privacy-Conscious Design",
    desc: "Start meaningful conversations while limiting the personal information you need to share.",
  },
  {
    icon: Sliders,
    title: "Customizable Preferences",
    desc: "Set your chat topics, online visibility, and privacy controls from your personal dashboard.",
  },
  {
    icon: Users,
    title: "Members Directory",
    desc: "Discover active members by location or topic, see who viewed your profile, and message directly.",
  },
];

export function HomePage() {
  const { user, onlineCount } = useAuth();
  const navigate = useNavigate();
  const [selectedTopic, setSelectedTopic] = useState("Any");

  const isAdmin = user?.role === "admin";

  const handleQuickStart = (e) => {
    e.preventDefault();
    if (isAdmin) {
      navigate("/admin");
      return;
    }
    if (user) {
      navigate(`/random-chat?topic=${encodeURIComponent(selectedTopic)}`);
    } else {
      navigate("/register");
    }
  };

  return (
    <div>
      {/* Hero & Instant Launcher */}
      <section className="relative overflow-hidden border-b border-slate-800 bg-gradient-to-br from-slate-950 via-brand-900 to-slate-900 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_top_right,_#8b78e6,_transparent_45%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-12">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-violet-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Real-Time Random Chat {onlineCount > 0 ? `• ${onlineCount} Online Now` : ""}
            </div>

            <h1 className="mb-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Meet new people in a blink, safely and instantly.
            </h1>

            <p className="mb-7 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Choose a topic to start 1-on-1 random chat, explore topic channels, or connect with
              online members—backed by real-time Socket.IO messaging and built-in moderation.
            </p>

            {isAdmin ? (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-brand-500"
              >
                Open Admin Panel
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <form
                onSubmit={handleQuickStart}
                className="flex max-w-xl flex-col gap-3 rounded-2xl border border-white/15 bg-slate-950/60 p-3 backdrop-blur sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <label htmlFor="heroTopic" className="sr-only">
                    Choose a topic
                  </label>
                  <select
                    id="heroTopic"
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    {TOPICS.map((t) => (
                      <option key={t} value={t}>
                        Topic: {t}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-brand-500"
                >
                  <Sparkles className="h-4 w-4" />
                  Start Random Chat
                </button>

                <Link
                  to={user ? "/dashboard" : "/login"}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
                >
                  {user ? "Dashboard" : "Sign In"}
                </Link>
              </form>
            )}
          </div>

          {/* Live Chat Preview */}
          <div className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4 shadow-2xl backdrop-blur-md sm:p-5">
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100">
              <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                    M
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-none text-white">Maya Lin</p>
                    <p className="mt-0.5 text-[11px] font-medium text-emerald-400">
                      Online • London, UK
                    </p>
                  </div>
                </div>
                <span className="rounded-md border border-violet-500/30 bg-violet-500/15 px-2.5 py-1 text-xs font-semibold text-violet-300">
                  Topic: Technology
                </span>
              </div>
              <div className="space-y-3 bg-slate-950 p-4 text-sm">
                <div className="flex justify-start">
                  <div className="max-w-[82%] rounded-2xl rounded-tl-sm border border-slate-700 bg-slate-800 px-3.5 py-2 text-slate-100">
                    Hey! Looks like we both picked Technology. Working on anything fun?
                  </div>
                </div>
                <div className="flex justify-end">
                  <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-brand-600 px-3.5 py-2 text-white">
                    Yes! Just trying out BlinkMeet's real-time Socket.IO chat.
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs italic text-slate-400">
                    Maya is typing...
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ways to Connect (ChatBlink-style discovery entry points) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
              Ways to Connect
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Choose How You Want to Chat
            </h2>
          </div>
          <p className="text-sm text-slate-400">
            Jump into instant matching, browse topic channels, or discover online members.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {CHAT_MODES.map((mode) => {
            const Icon = mode.icon;
            const target = isAdmin ? "/admin" : user ? mode.toAuth : mode.toGuest;
            return (
              <Link
                key={mode.title}
                to={target}
                className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-violet-500/50"
              >
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/15 text-violet-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-white">{mode.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-400">{mode.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 group-hover:text-violet-200">
                  {mode.cta}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="mb-3 text-3xl font-bold text-white">How BlinkMeet Works</h2>
          <p className="text-slate-400">
            Minimal steps to start a real-time conversation with someone new.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Create Your Account",
              text: "Sign up in seconds with your display name and location, then pick your chat topic.",
            },
            {
              step: "02",
              title: "Click Start Random Chat",
              text: "Our matching queue pairs you with an available user while filtering out blocked contacts.",
            },
            {
              step: "03",
              title: "Chat, Skip, or Connect",
              text: "Exchange real-time messages with typing indicators and emojis, or click Next anytime.",
            },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <span className="mb-4 inline-block rounded-md border border-violet-500/30 bg-violet-500/15 px-2.5 py-1 text-xs font-extrabold tracking-wider text-violet-300">
                STEP {item.step}
              </span>
              <h3 className="mb-2 text-lg font-bold text-white">{item.title}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Features */}
      <section className="border-y border-slate-800 bg-slate-900/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-3 text-3xl font-bold text-white">
              Designed for Connection &amp; Safety
            </h2>
            <p className="text-slate-400">
              Every module in BlinkMeet is crafted for fast, responsive, and respectful one-to-one
              conversations.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-violet-500/40"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/15 text-violet-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-1.5 font-bold text-white">{feat.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-400">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Safety CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-800 bg-gradient-to-r from-brand-900 to-slate-900 p-8 text-white sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="mb-2 text-2xl font-bold sm:text-3xl">
              Ready to start your first conversation?
            </h2>
            <p className="max-w-xl text-sm text-slate-300 sm:text-base">
              Review our Community &amp; Safety Guidelines or jump straight into the matching queue.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/safety"
              className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-700"
            >
              Safety Guidelines
            </Link>
            <Link
              to={isAdmin ? "/admin" : user ? "/random-chat" : "/register"}
              className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-500"
            >
              {isAdmin ? "Open Admin Panel" : user ? "Start Random Chat" : "Join BlinkMeet"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
