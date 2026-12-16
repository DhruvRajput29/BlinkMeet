import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Shield, Trash2, UserX } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { UserLayout } from "../components/layouts/UserLayout";
import { StatusBanner } from "../components/common/StatusBanner";
import { ConfirmModal } from "../components/common/ConfirmModal";

export function SettingsPage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [showOnlineStatus, setShowOnlineStatus] = useState(
    user?.preferences?.showOnlineStatus ?? true
  );
  const [allowTypingIndicator, setAllowTypingIndicator] = useState(
    user?.preferences?.allowTypingIndicator ?? true
  );
  const [blocked, setBlocked] = useState([]);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    apiRequest("/users/blocked")
      .then((res) => setBlocked(res.blocked || []))
      .catch(() => {});
  }, []);

  const savePrivacy = async () => {
    setFeedback({ type: "", text: "" });
    try {
      const res = await apiRequest("/users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          preferences: {
            ...user?.preferences,
            showOnlineStatus,
            allowTypingIndicator,
          },
        }),
      });
      setUser(res.user);
      setFeedback({ type: "success", text: "Privacy settings saved." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    try {
      const res = await apiRequest("/users/password", {
        method: "PATCH",
        body: JSON.stringify(passwords),
      });
      setPasswords({ currentPassword: "", newPassword: "" });
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const unblockUser = async (id) => {
    try {
      const res = await apiRequest(`/users/block/${id}`, { method: "DELETE" });
      setUser(res.user);
      setBlocked((prev) => prev.filter((b) => b.id !== id));
      setFeedback({ type: "success", text: "User unblocked." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const deleteAccount = async () => {
    try {
      await apiRequest("/users/account", { method: "DELETE" });
      setConfirmDeleteOpen(false);
      logout();
      navigate("/");
    } catch (err) {
      setConfirmDeleteOpen(false);
      setFeedback({ type: "error", text: err.message });
    }
  };

  return (
    <UserLayout
      title="Account & Privacy Settings"
      subtitle="Control chat privacy, manage blocked users, and update your password."
      maxWidth="max-w-4xl"
    >
      <div className="space-y-6">
        <StatusBanner type={feedback.type || "info"} message={feedback.text} />

        {/* Privacy Toggles */}
        <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center gap-2 font-bold text-white">
            <Shield className="h-5 w-5 text-violet-400" />
            Privacy Preferences
          </div>
          <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
            <div>
              <p className="text-sm font-semibold text-slate-200">Show Online Status</p>
              <p className="text-xs text-slate-400">
                Allow matched partners to see when you are online.
              </p>
            </div>
            <input
              type="checkbox"
              checked={showOnlineStatus}
              onChange={(e) => setShowOnlineStatus(e.target.checked)}
              className="h-4 w-4 accent-brand-500"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
            <div>
              <p className="text-sm font-semibold text-slate-200">Typing Indicators</p>
              <p className="text-xs text-slate-400">
                Broadcast when you are actively typing a message.
              </p>
            </div>
            <input
              type="checkbox"
              checked={allowTypingIndicator}
              onChange={(e) => setAllowTypingIndicator(e.target.checked)}
              className="h-4 w-4 accent-brand-500"
            />
          </label>
          <button
            type="button"
            onClick={savePrivacy}
            className="cursor-pointer rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
          >
            Save Privacy Settings
          </button>
        </section>

        {/* Blocked Users */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-3 flex items-center gap-2 font-bold text-white">
            <UserX className="h-5 w-5 text-violet-400" />
            Blocked Users ({blocked.length})
          </div>
          {blocked.length === 0 ? (
            <p className="text-sm text-slate-400">You have not blocked any users.</p>
          ) : (
            <ul className="divide-y divide-slate-800">
              {blocked.map((b) => (
                <li key={b.id} className="flex items-center justify-between py-2.5">
                  <span className="text-sm font-medium text-slate-200">{b.name}</span>
                  <button
                    type="button"
                    onClick={() => unblockUser(b.id)}
                    className="cursor-pointer text-xs font-semibold text-violet-400 hover:underline"
                  >
                    Unblock
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Password Update */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-4 flex items-center gap-2 font-bold text-white">
            <Lock className="h-5 w-5 text-violet-400" />
            Update Password
          </div>
          <form onSubmit={changePassword} className="max-w-sm space-y-3">
            <input
              type="password"
              required
              placeholder="Current password"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="New password (6+ chars)"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Change Password
            </button>
          </form>
        </section>

        {/* Danger Zone */}
        {user?.role !== "admin" && (
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-500/30 bg-rose-950/30 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-rose-200">Delete Account</h2>
              <p className="text-xs text-rose-300/80">
                Permanently remove your profile and settings from BlinkMeet.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500"
            >
              <Trash2 className="h-4 w-4" />
              Delete Account
            </button>
          </section>
        )}
      </div>

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete your BlinkMeet account?"
        description="This action permanently deletes your profile, preferences, and session access. You cannot undo this."
        confirmLabel="Yes, Delete Account"
        danger
        onConfirm={deleteAccount}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </UserLayout>
  );
}
