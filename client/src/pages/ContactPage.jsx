import React, { useState } from "react";
import { Mail, Send, ShieldCheck } from "lucide-react";
import { apiRequest } from "../lib/api";
import { PublicLayout } from "../components/layouts/PublicLayout";
import { StatusBanner } from "../components/common/StatusBanner";

export function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", text: "" });
    try {
      const res = await apiRequest("/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setStatus({ type: "success", text: res.message });
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout
      kicker="Support"
      title="Contact Us"
      description="Questions, feedback, or moderation inquiries? Send a message directly to the BlinkMeet team."
      maxWidth="max-w-5xl"
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <Mail className="mb-3 h-5 w-5 text-violet-400" />
            <h2 className="font-bold text-white">Direct Email</h2>
            <p className="mt-1 text-sm text-slate-400">
              Reach our support and moderation desk anytime:
            </p>
            <p className="mt-2 font-semibold text-violet-300">support@blinkmeet.app</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <ShieldCheck className="mb-3 h-5 w-5 text-violet-400" />
            <h2 className="font-bold text-white">Safety &amp; Abuse</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              For urgent in-chat incidents, please also use the in-chat Report and Block buttons so
              moderators receive the session reference immediately.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm sm:p-8 lg:col-span-2">
          <StatusBanner type={status.type || "info"} message={status.text} className="mb-5" />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-300">Your Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-300">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="jane@example.com"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-300">Subject</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="Feedback or support request"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-300">Message</label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="How can we help?"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </PublicLayout>
  );
}
