
import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Search,
  RefreshCw,
  Users,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  Clock,
  Globe,
  ClipboardList,
  CalendarDays,
  RotateCcw,
} from "lucide-react";

import { apiRequest } from "../lib/api";
import { AdminLayout } from "../components/layouts/AdminLayout";

const PAGE_SIZE = 10;

const initialFilters = {
  q: "",
  role: "all",
  category: "all",
  status: "all",
  from: "",
  to: "",
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "U";

const formatLabel = (value = "") =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const getStatusStyle = (status) => {
  switch ((status || "").toLowerCase()) {
    case "success":
      return {
        className:
          "border-emerald-500/15 bg-emerald-500/[0.08] text-emerald-400",
        icon: CheckCircle2,
      };

    case "failed":
    case "error":
      return {
        className: "border-red-500/15 bg-red-500/[0.08] text-red-400",
        icon: XCircle,
      };

    case "warning":
    case "blocked":
      return {
        className:
          "border-amber-500/15 bg-amber-500/[0.08] text-amber-400",
        icon: AlertTriangle,
      };

    default:
      return {
        className:
          "border-slate-500/15 bg-slate-500/[0.08] text-slate-400",
        icon: Activity,
      };
  }
};

const getRoleStyle = (role) => {
  switch ((role || "").toLowerCase()) {
    case "admin":
      return "bg-violet-500/10 text-violet-400 border-violet-500/15";

    case "user":
      return "bg-blue-500/10 text-blue-400 border-blue-500/15";

    default:
      return "bg-slate-500/10 text-slate-400 border-slate-500/15";
  }
};

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-[#263044] bg-[#141c2b] p-5 transition-all duration-200 hover:border-[#394660] hover:bg-[#172132]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-slate-400">
            {title}
          </p>

          <h3 className="mt-3 text-[27px] font-semibold tracking-tight text-white">
            {Number(value || 0).toLocaleString("en-IN")}
          </h3>

          <p className="mt-1.5 text-[11px] text-slate-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.04] ${color}`}
        >
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full cursor-pointer rounded-lg border border-[#2a3548] bg-[#101827] px-3 text-[12px] font-medium text-slate-300 outline-none transition hover:border-[#3b4961] focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10"
      >
        {children}
      </select>
    </label>
  );
}

function ActivityLogPage() {
  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState({});

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [filters, setFilters] = useState(initialFilters);
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const updateFilter = (key, value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const fetchActivities = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        });

        Object.entries(filters).forEach(([key, value]) => {
          if (value && value !== "all") {
            params.set(key, value);
          }
        });

        const response = await apiRequest(
          `/admin/activities?${params.toString()}`
        );

        const data = response?.data ?? response;

        setActivities(
          Array.isArray(data.activities) ? data.activities : []
        );

        setSummary(data.summary || {});

        setPagination({
          page: data.pagination?.page || page,
          totalPages: data.pagination?.totalPages || 1,
          total: data.pagination?.total || 0,
        });
      } catch (err) {
        setActivities([]);
        setSummary({});

        setError(
          err?.message ||
            "Unable to load activity logs. Please check the API endpoint."
        );
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchActivities(1);
    }, 350);

    return () => clearTimeout(timeout);
  }, [fetchActivities]);

  useEffect(() => {
    setFilters((previous) => ({
      ...previous,
      q: searchInput.trim(),
    }));
  }, [searchInput]);

  const resetFilters = () => {
    setSearchInput("");
    setFilters(initialFilters);
  };

  const hasFilters =
    searchInput ||
    filters.role !== "all" ||
    filters.category !== "all" ||
    filters.status !== "all" ||
    filters.from ||
    filters.to;

  return (
    <AdminLayout
      title="Activity Logs"
      subtitle="Track and monitor user and administrator activities."
      action={
        <button
          type="button"
          onClick={() => fetchActivities(pagination.page)}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#303c50] bg-[#172235] px-4 text-[12px] font-semibold text-slate-300 transition hover:border-violet-500/40 hover:bg-[#202d43] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      }
    >
      <div className="space-y-6 pb-5">

        {/* Statistics */}

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-slate-200">
              Overview
            </h2>

            <span className="text-[11px] text-slate-500">
              Activity summary
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Activities"
              value={summary.total ?? pagination.total}
              description="Matching activity records"
              icon={ClipboardList}
              color="bg-violet-500/10 text-violet-400"
            />

            <StatCard
              title="User Activities"
              value={summary.userActivities ?? summary.user ?? 0}
              description="Actions performed by users"
              icon={Users}
              color="bg-blue-500/10 text-blue-400"
            />

            <StatCard
              title="Admin Activities"
              value={summary.adminActivities ?? summary.admin ?? 0}
              description="Actions performed by admins"
              icon={ShieldCheck}
              color="bg-indigo-500/10 text-indigo-400"
            />

            <StatCard
              title="Failed Activities"
              value={summary.failedActivities ?? summary.failed ?? 0}
              description="Failed or rejected actions"
              icon={AlertTriangle}
              color="bg-red-500/10 text-red-400"
            />
          </div>
        </section>

        {/* Filters */}

        <section className="rounded-xl border border-[#263044] bg-[#141c2b] p-4 sm:p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
                <Filter size={16} />
              </div>

              <div>
                <h2 className="text-[13px] font-semibold text-white">
                  Filters
                </h2>

                <p className="mt-0.5 text-[11px] text-slate-500">
                  Find specific activity records
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasFilters}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 transition hover:text-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw size={12} />
              Clear all
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">

            {/* Search */}

            <label className="flex min-w-0 flex-col gap-2 sm:col-span-2 xl:col-span-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                Search
              </span>

              <div className="flex h-10 items-center gap-2.5 rounded-lg border border-[#2a3548] bg-[#101827] px-3 transition focus-within:border-violet-500/60 focus-within:ring-2 focus-within:ring-violet-500/10">
                <Search
                  size={15}
                  className="shrink-0 text-slate-500"
                />

                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) =>
                    setSearchInput(event.target.value)
                  }
                  placeholder="Search user or activity..."
                  className="w-full min-w-0 bg-transparent text-[12px] text-white outline-none placeholder:text-slate-600"
                />
              </div>
            </label>

            <FilterSelect
              label="Role"
              value={filters.role}
              onChange={(value) => updateFilter("role", value)}
            >
              <option value="all">All roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
              <option value="guest">Guest</option>
            </FilterSelect>

            <FilterSelect
              label="Category"
              value={filters.category}
              onChange={(value) => updateFilter("category", value)}
            >
              <option value="all">All categories</option>
              <option value="authentication">Authentication</option>
              <option value="account">Account</option>
              <option value="profile">Profile</option>
              <option value="messages">Direct Messages</option>
              <option value="friends">Friends</option>
              <option value="notifications">Notifications</option>
              <option value="random_chat">Random Chat</option>
              <option value="safety">Safety</option>
              <option value="security">Security</option>
              <option value="presence">Presence</option>
              <option value="support">Support</option>
              <option value="admin">Admin</option>
              <option value="system">System</option>
            </FilterSelect>

            <FilterSelect
              label="Status"
              value={filters.status}
              onChange={(value) => updateFilter("status", value)}
            >
              <option value="all">All statuses</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="blocked">Blocked</option>
              <option value="warning">Warning</option>
            </FilterSelect>

            <label className="flex min-w-0 flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                From date
              </span>

              <input
                type="date"
                value={filters.from}
                onChange={(event) =>
                  updateFilter("from", event.target.value)
                }
                className="h-10 w-full min-w-0 rounded-lg border border-[#2a3548] bg-[#101827] px-2 text-[11px] text-slate-300 outline-none transition focus:border-violet-500/60"
              />
            </label>

            <label className="flex min-w-0 flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                To date
              </span>

              <input
                type="date"
                value={filters.to}
                min={filters.from || undefined}
                onChange={(event) =>
                  updateFilter("to", event.target.value)
                }
                className="h-10 w-full min-w-0 rounded-lg border border-[#2a3548] bg-[#101827] px-2 text-[11px] text-slate-300 outline-none transition focus:border-violet-500/60"
              />
            </label>
          </div>
        </section>

        {/* Activity Table */}

        <section className="overflow-hidden rounded-xl border border-[#263044] bg-[#141c2b]">

          {/* Table Header */}

          <div className="flex flex-col justify-between gap-3 border-b border-[#263044] px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[13px] font-semibold text-white">
                Recent Activities
              </h2>

              <p className="mt-1 text-[11px] text-slate-500">
                {pagination.total.toLocaleString("en-IN")} matching records
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/10 bg-emerald-500/[0.06] px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

              <span className="text-[10px] font-semibold tracking-wide text-emerald-400">
                SERVER DATA
              </span>
            </div>
          </div>

          {/* Error */}

          {error && (
            <div className="m-4 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/[0.06] p-4 text-[12px] text-red-300">
              <AlertTriangle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <div>
                <p className="font-semibold">
                  Activity logs could not be loaded
                </p>

                <p className="mt-1 text-red-300/70">
                  {error}
                </p>
              </div>
            </div>
          )}

          {/* Table */}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">

              <thead className="border-b border-[#263044] bg-[#101827]">
                <tr>
                  {[
                    "User",
                    "Activity",
                    "Category",
                    "Status",
                    "IP Address",
                    "Date & Time",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#253044]/70">

                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-20 text-center">
                      <RefreshCw
                        size={22}
                        className="mx-auto animate-spin text-violet-400"
                      />

                      <p className="mt-3 text-[12px] text-slate-400">
                        Loading activities...
                      </p>
                    </td>
                  </tr>
                ) : activities.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-20 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#303c50] bg-[#1b2638] text-slate-500">
                        <Activity size={21} />
                      </div>

                      <p className="mt-3 text-[13px] font-semibold text-slate-300">
                        No activities found
                      </p>

                      <p className="mt-1 text-[11px] text-slate-500">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  activities.map((item) => {
                    const status = getStatusStyle(item.status);
                    const StatusIcon = status.icon;

                    return (
                      <tr
                        key={item.id || item._id}
                        className="group transition-colors duration-150 hover:bg-[#1b2638]/70"
                      >

                        {/* User */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-violet-500/15 bg-violet-500/[0.09] text-[11px] font-bold text-violet-300">
                              {getInitials(item.actorName)}
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[170px] truncate text-[12px] font-semibold text-slate-200">
                                {item.actorName || "Unknown visitor"}
                              </p>

                              <p className="mt-1 max-w-[170px] truncate text-[11px] text-slate-500">
                                {item.actorEmail || "No email"}
                              </p>

                              <span
                                className={`mt-1.5 inline-flex rounded border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${getRoleStyle(item.actorRole)}`}
                              >
                                {item.actorRole || "guest"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Activity */}

                        <td className="px-5 py-4">
                          <p className="text-[12px] font-semibold text-slate-200">
                            {formatLabel(item.action || "activity")}
                          </p>

                          <p className="mt-1 max-w-[260px] text-[11px] leading-[1.6] text-slate-500">
                            {item.description || "No description available"}
                          </p>

                          {item.targetUserName && (
                            <p className="mt-1.5 text-[10px] font-medium text-violet-400">
                              Target: {item.targetUserName}
                            </p>
                          )}
                        </td>

                        {/* Category */}

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center rounded-md border border-[#303c50] bg-[#1b2638] px-2.5 py-1 text-[10px] font-medium text-slate-400">
                            {formatLabel(item.category || "other")}
                          </span>
                        </td>

                        {/* Status */}

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-[10px] font-semibold ${status.className}`}
                          >
                            <StatusIcon size={12} />
                            {item.status || "Unknown"}
                          </span>
                        </td>

                        {/* IP Address */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 whitespace-nowrap text-[11px] text-slate-400">
                            <Globe
                              size={13}
                              className="shrink-0 text-slate-600"
                            />

                            {item.ipAddress || "Unavailable"}
                          </div>
                        </td>

                        {/* Date */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 whitespace-nowrap text-[11px] text-slate-400">
                            <Clock
                              size={13}
                              className="shrink-0 text-slate-600"
                            />

                            {formatDate(item.createdAt)}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}

          <div className="flex flex-col justify-between gap-3 border-t border-[#263044] px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-medium text-slate-400">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <p className="mt-1 text-[10px] text-slate-600">
                {pagination.total.toLocaleString("en-IN")} total activities
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchActivities(pagination.page - 1)}
                disabled={loading || pagination.page <= 1}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#303c50] bg-[#101827] px-3 text-[11px] font-medium text-slate-400 transition hover:border-violet-500/30 hover:bg-[#1b2638] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              <button
                type="button"
                onClick={() => fetchActivities(pagination.page + 1)}
                disabled={
                  loading || pagination.page >= pagination.totalPages
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#303c50] bg-[#101827] px-3 text-[11px] font-medium text-slate-400 transition hover:border-violet-500/30 hover:bg-[#1b2638] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}

        <div className="flex items-center justify-center gap-2 pb-2 text-[10px] text-slate-600">
          <CalendarDays size={12} />
          BlinkMeet Admin · Activity Monitoring
        </div>
      </div>
    </AdminLayout>
  );
}

export default ActivityLogPage;
