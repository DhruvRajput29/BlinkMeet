import React, { useCallback, useEffect, useState } from "react";
import { Users, MessageSquare, Flag, Settings, Search, RefreshCw } from "lucide-react";
import { apiRequest } from "../lib/api";
import { AdminLayout } from "../components/layouts/AdminLayout";
import { StatusBanner } from "../components/common/StatusBanner";

export function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [settings, setSettings] = useState(null);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const loadAll = useCallback(async () => {
    try {
      const [ov, us, rp] = await Promise.all([
        apiRequest("/admin/overview"),
        apiRequest(`/admin/users?q=${encodeURIComponent(search)}`),
        apiRequest("/admin/reports"),
      ]);
      setOverview(ov);
      setSettings(ov.settings);
      setUsers(us.users || []);
      setReports(rp.reports || []);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  }, [search]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateUserStatus = async (id, status) => {
    try {
      await apiRequest(`/admin/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      loadAll();
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const resolveReport = async (id, status, actionTaken) => {
    try {
      await apiRequest(`/admin/reports/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, actionTaken }),
      });
      loadAll();
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest("/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(settings),
      });
      setSettings(res.settings);
      setNotice({ type: "success", text: "Platform settings updated." });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  return (
    <AdminLayout
      title="Admin Dashboard"
      subtitle="Monitor users, active sessions, moderation reports, and platform settings."
      action={
        <button
          type="button"
          onClick={loadAll}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      }
    >
      <div className="space-y-8">
        <StatusBanner type={notice.type || "info"} message={notice.text} />

        {/* Analytics Cards */}
        {overview && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Registered Users", value: overview.stats.registeredUsers, icon: Users },
              { label: "Online Now", value: overview.stats.onlineUsers, icon: Users },
              {
                label: "Active Conversations",
                value: overview.stats.activeConversations,
                icon: MessageSquare,
              },
              { label: "Open Reports", value: overview.stats.openReports, icon: Flag },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
                    {stat.label}
                    <Icon className="h-4 w-4 text-violet-400" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-white">{stat.value}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* User Management */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-white">User Management</h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, location..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-800/70 text-xs uppercase text-slate-300">
                <tr>
                  <th className="px-3 py-2.5">User</th>
                  <th className="px-3 py-2.5">Role</th>
                  <th className="px-3 py-2.5">Presence</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-xs text-slate-400">{u.email}</div>
                    </td>
                    <td className="px-3 py-3 capitalize text-slate-300">{u.role}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          u.online
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {u.online ? "Online" : "Offline"}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-medium capitalize text-slate-200">{u.status}</td>
                    <td className="space-x-2 px-3 py-3 text-right">
                      {u.role !== "admin" && (
                        <>
                          {u.status !== "active" && (
                            <button
                              type="button"
                              onClick={() => updateUserStatus(u.id, "active")}
                              className="cursor-pointer text-xs font-semibold text-emerald-400 hover:underline"
                            >
                              Activate
                            </button>
                          )}
                          {u.status !== "suspended" && (
                            <button
                              type="button"
                              onClick={() => updateUserStatus(u.id, "suspended")}
                              className="cursor-pointer text-xs font-semibold text-amber-400 hover:underline"
                            >
                              Suspend
                            </button>
                          )}
                          {u.status !== "banned" && (
                            <button
                              type="button"
                              onClick={() => updateUserStatus(u.id, "banned")}
                              className="cursor-pointer text-xs font-semibold text-rose-400 hover:underline"
                            >
                              Ban
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Moderation Reports */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-4 font-bold text-white">Moderation Reports</h2>
            {reports.length === 0 ? (
              <p className="text-sm text-slate-400">No reports submitted.</p>
            ) : (
              <div className="space-y-3">
                {reports.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">
                        {r.reportedUserName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                          r.status === "open"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                    <p className="mb-1 text-xs text-slate-400">
                      Reported by {r.reporterName} •{" "}
                      <span className="font-medium text-slate-300">{r.reason}</span>
                    </p>
                    {r.details && <p className="mb-2 text-xs text-slate-500">{r.details}</p>}
                    {r.status === "open" && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => resolveReport(r.id, "resolved", "Warning issued")}
                          className="cursor-pointer rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          Mark Resolved
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveReport(r.id, "dismissed", "No violation")}
                          className="cursor-pointer rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-300"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Administrative Settings */}
          {settings && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 flex items-center gap-2 font-bold text-white">
                <Settings className="h-5 w-5 text-violet-400" />
                Administrative Settings
              </div>
              <form onSubmit={saveSettings} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-300">
                    Rate Limit (max messages / minute)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={120}
                    value={settings.maxMessagesPerMinute}
                    onChange={(e) =>
                      setSettings({ ...settings, maxMessagesPerMinute: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <label className="flex cursor-pointer items-center justify-between py-1">
                  <span className="text-sm font-medium text-slate-200">
                    Allow New Registrations
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.allowNewRegistrations}
                    onChange={(e) =>
                      setSettings({ ...settings, allowNewRegistrations: e.target.checked })
                    }
                    className="h-4 w-4 accent-brand-500"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between py-1">
                  <span className="text-sm font-medium text-slate-200">Profanity Filter</span>
                  <input
                    type="checkbox"
                    checked={settings.profanityFilterEnabled}
                    onChange={(e) =>
                      setSettings({ ...settings, profanityFilterEnabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-brand-500"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between py-1">
                  <span className="text-sm font-medium text-slate-200">Maintenance Mode</span>
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) =>
                      setSettings({ ...settings, maintenanceMode: e.target.checked })
                    }
                    className="h-4 w-4 accent-brand-500"
                  />
                </label>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
                >
                  Save Platform Settings
                </button>
              </form>
            </section>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
