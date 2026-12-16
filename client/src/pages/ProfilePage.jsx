import React, { useState } from "react";
import { Save, MapPin } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { UserLayout } from "../components/layouts/UserLayout";
import { StatusBanner } from "../components/common/StatusBanner";

const COLORS = ["#3b2d7d", "#4f46e5", "#0d9488", "#2563eb", "#7c3aed", "#db2777"];
const TOPICS = ["Any", "Technology", "Music & Movies", "Gaming", "Design", "Casual"];

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [country, setCountry] = useState(user?.country || "");
  const [city, setCity] = useState(user?.city || "");
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor || COLORS[0]);
  const [topic, setTopic] = useState(user?.preferences?.topic || "Any");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus("");
    setError("");
    try {
      const data = await apiRequest("/users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          bio,
          country,
          city,
          avatarColor,
          preferences: { ...user?.preferences, topic },
        }),
      });
      setUser(data.user);
      setStatus("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const locationLabel = [city, country].filter(Boolean).join(", ");

  return (
    <UserLayout
      title="Profile Management"
      subtitle="Customize how you appear in Random Chat and set your matching preference."
      maxWidth="max-w-4xl"
    >
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-4 border-b border-slate-800 pb-6">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-sm"
            style={{ backgroundColor: avatarColor }}
          >
            {name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <p className="font-bold text-white">{name || "User"}</p>
            <p className="text-xs text-slate-400">{user?.email}</p>
            {locationLabel && (
              <p className="mt-1 flex items-center gap-1 text-xs text-violet-300">
                <MapPin className="h-3.5 w-3.5" />
                {locationLabel}
              </p>
            )}
          </div>
        </div>

        <StatusBanner type="success" message={status} className="mb-4" />
        <StatusBanner type="error" message={error} className="mb-4" />

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-300">Display Name</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-300">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="Country"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-300">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="City"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-300">Short Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="Tell chat partners a little about your interests..."
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-300">
              Avatar Badge Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAvatarColor(c)}
                  className={`h-8 w-8 cursor-pointer rounded-full transition-transform ${
                    avatarColor === c
                      ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900"
                      : ""
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-300">
              Preferred Chat Topic
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </UserLayout>
  );
}
