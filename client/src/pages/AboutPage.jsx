import React from "react";
import { Link } from "react-router-dom";
import { Compass, Shield, Cpu } from "lucide-react";
import { PublicLayout } from "../components/layouts/PublicLayout";

export function AboutPage() {
  return (
    <PublicLayout
      kicker="About Us"
      title="Simple, Privacy-First Random Conversations"
      description="BlinkMeet is a web-based random chatting platform that allows users to connect and communicate through instant real-time messaging without exposing sensitive personal details."
    >
      <div className="space-y-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <Compass className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-2 font-bold text-white">Our Vision</h2>
            <p className="text-sm leading-relaxed text-slate-400">
              To create a modern social communication platform that makes meeting new people online
              simple, accessible, and genuinely engaging.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <Shield className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-2 font-bold text-white">Safety at the Core</h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Built-in reporting, instant user blocking, rate limiting, and dedicated admin
              moderation help keep every session respectful.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <Cpu className="mb-3 h-6 w-6 text-violet-400" />
            <h2 className="mb-2 font-bold text-white">Modern Architecture</h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Powered by React, Tailwind CSS, Node.js, Express, JWT authentication, and Socket.IO
              for low-latency messaging.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-white">Have questions for our team?</h3>
            <p className="text-sm text-slate-400">Reach out anytime via our contact page.</p>
          </div>
          <Link
            to="/contact"
            className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
