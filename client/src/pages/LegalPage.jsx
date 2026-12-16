import React from "react";
import { Link } from "react-router-dom";
import { PublicLayout } from "../components/layouts/PublicLayout";

const POLICIES = {
  privacy: {
    kicker: "Legal & Privacy",
    title: "Privacy Policy",
    description:
      "How BlinkMeet collects, uses, and safeguards account and real-time session data.",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "When you register an account on BlinkMeet, we store your display name, email address, city, country, hashed password, and optional profile preferences (bio, avatar badge color, and preferred chat topic).",
      },
      {
        heading: "2. Session & Chat Handling",
        body: "Random Chat sessions are delivered in real time over Socket.IO. Activity logs record security and moderation events without exposing private chat message content.",
      },
      {
        heading: "3. Safety Controls & User Rights",
        body: "You can update your profile, manage privacy toggles, block or unblock users, and permanently delete your account from your Account & Privacy Settings page at any time.",
      },
    ],
  },
  cookies: {
    kicker: "Legal & Privacy",
    title: "Cookie Policy",
    description: "How BlinkMeet uses browser storage for authentication and user preferences.",
    sections: [
      {
        heading: "1. Essential Session Storage",
        body: "BlinkMeet stores your signed JWT session token in browser storage so you remain authenticated across page reloads and WebSocket connections.",
      },
      {
        heading: "2. Managing Browser Storage",
        body: "Logging out clears your active session token immediately. You can also clear site data or disable storage from your browser settings, though authenticated chat features require an active session.",
      },
    ],
  },
  terms: {
    kicker: "Legal & Safety",
    title: "Terms Of Use",
    description: "Rules and acceptable conduct guidelines for participating on BlinkMeet.",
    sections: [
      {
        heading: "1. Respectful Conduct",
        body: "Users must not send spam, harassment, hate speech, or unsafe links. Rate limits apply automatically to protect platform stability.",
      },
      {
        heading: "2. Moderation & Account Enforcement",
        body: "Administrators may suspend or ban accounts that violate community guidelines or receive verified moderation reports.",
      },
    ],
  },
  refund: {
    kicker: "Platform Policy",
    title: "Refund Policy",
    description: "Billing and refund information for BlinkMeet services.",
    sections: [
      {
        heading: "1. Free Platform Access",
        body: "BlinkMeet is currently provided free of charge for standard random chatting, member discovery, and direct messaging. No paid subscriptions or virtual currency purchases are processed.",
      },
      {
        heading: "2. Support Inquiries",
        body: "If you have questions regarding platform access or policies, please contact our team via the Contact Us page.",
      },
    ],
  },
};

export function LegalPage({ type = "privacy" }) {
  const policy = POLICIES[type] || POLICIES.privacy;

  return (
    <PublicLayout
      kicker={policy.kicker}
      title={policy.title}
      description={policy.description}
    >
      <div className="space-y-4">
        {policy.sections.map((sec) => (
          <section
            key={sec.heading}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <h2 className="mb-2 text-lg font-bold text-white">{sec.heading}</h2>
            <p className="text-sm leading-relaxed text-slate-300">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold">
        <Link
          to="/privacy-policy"
          className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 hover:text-white"
        >
          Privacy Policy
        </Link>
        <Link
          to="/cookie-policy"
          className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 hover:text-white"
        >
          Cookie Policy
        </Link>
        <Link
          to="/terms-of-use"
          className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 hover:text-white"
        >
          Terms Of Use
        </Link>
        <Link
          to="/refund-policy"
          className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 hover:text-white"
        >
          Refund Policy
        </Link>
      </div>
    </PublicLayout>
  );
}
