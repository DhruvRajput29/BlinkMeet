import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, Ban, Lock, Clock, CheckCircle2 } from "lucide-react";
import { PublicLayout } from "../components/layouts/PublicLayout";

const GUIDELINES = [
  {
    icon: CheckCircle2,
    title: "Be Respectful & Courteous",
    text: "Treat every conversation partner with respect. Harassment, hate speech, and abusive language are strictly prohibited.",
  },
  {
    icon: Lock,
    title: "Protect Your Personal Information",
    text: "Avoid sharing passwords, financial details, home addresses, or private contact information with strangers.",
  },
  {
    icon: Ban,
    title: "Use Block & Next Immediately",
    text: "If a conversation makes you uncomfortable, click End or Next at any time, or Block the user so you are never matched with them again.",
  },
  {
    icon: ShieldAlert,
    title: "Report Violations",
    text: "Use the in-chat Report button to flag spam, harassment, or suspicious behavior. Administrators review all submitted reports.",
  },
  {
    icon: Clock,
    title: "Automated Spam Protection",
    text: "Rate limiting and suspicious-activity monitoring prevent flooding and automated abuse across active chat rooms.",
  },
];

export function SafetyPage() {
  return (
    <PublicLayout
      kicker="Community & Safety"
      title="Safety Guidelines"
      description="BlinkMeet is designed for safe, privacy-conscious one-to-one communication. Please follow these guidelines whenever using the platform."
    >
      <div className="space-y-4">
        {GUIDELINES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/15 text-violet-300">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="mb-1 font-bold text-white">{item.title}</h2>
                <p className="text-sm leading-relaxed text-slate-400">{item.text}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap gap-3 text-sm">
        <Link
          to="/privacy-policy"
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 font-semibold text-slate-200 hover:bg-slate-800"
        >
          Privacy Policy
        </Link>
        <Link
          to="/terms-of-use"
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 font-semibold text-slate-200 hover:bg-slate-800"
        >
          Terms Of Use
        </Link>
        <Link
          to="/contact"
          className="rounded-xl bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-500"
        >
          Contact Support
        </Link>
      </div>
    </PublicLayout>
  );
}
