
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
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  Clock,
  Globe,
  User,
  Mail,
  Monitor,
  ClipboardList,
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

const getCategoryLabel = (category = "") =>
  category
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const getActionLabel = (action = "") =>
  action
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const getStatusStyle = (status) => {
  switch ((status || "").toLowerCase()) {
    case "success":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "failed":
    case "error":
      return "bg-red-500/10 text-red-400 border-red-500/20";
    case "warning":
    case "blocked":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    default:
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
  }
};

const getRoleStyle = (role) => {
  if (role === "admin") {
    return "bg-violet-500/10 text-violet-400 border-violet-500/20";
  }

  if (role === "user") {
    return "bg-blue-500/10 text-blue-400 border-blue-500/20";
  }

  return "bg-slate-500/10 text-slate-400 border-slate-500/20";
};

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#151923] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <h3 className="mt-3 text-2xl font-bold text-white">
            {Number(value || 0).toLocaleString("en-IN")}
          </h3>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-white/10 bg-[#10141d] px-3 text-sm text-slate-200 outline-none transition focus:border-violet-500"
      >
        {children}
      </select>
    </label>
  );
}

export default function ActivityLogPage() {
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

        setActivities(Array.isArray(data.activities) ? data.activities : []);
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

  return (
    <AdminLayout
      title="Activity Logs"
      subtitle="Monitor user and administrator activity across BlinkMeet."
      action={
        <button
          type="button"
          onClick={() => fetchActivities(pagination.page)}
          disabled={loading}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#181e2a] px-4 text-sm font-medium text-slate-200 transition hover:border-violet-500/40 hover:bg-[#202738] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      }
    >
      <div className="space-y-6">
        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

        {/* Filters */}
        <section className="rounded-2xl border border-white/[0.07] bg-[#151923] p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter size={17} className="text-violet-400" />
              <h2 className="font-semibold text-white">Filter Activities</h2>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-violet-400 transition hover:text-violet-300"
            >
              Clear filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <label className="flex min-w-0 flex-col gap-2 sm:col-span-2 xl:col-span-2">
              <span className="text-xs font-medium text-slate-400">
                Search user or activity
              </span>
              <div className="flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-[#10141d] px-3 focus-within:border-violet-500">
                <Search size={16} className="shrink-0 text-slate-500" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Name, email, or action..."
                  className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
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
              <span className="text-xs font-medium text-slate-400">
                From date
              </span>
              <input
                type="date"
                value={filters.from}
                onChange={(event) => updateFilter("from", event.target.value)}
                className="h-10 w-full min-w-0 rounded-lg border border-white/10 bg-[#10141d] px-2 text-sm text-slate-300 outline-none focus:border-violet-500"
              />
            </label>

            <label className="flex min-w-0 flex-col gap-2">
              <span className="text-xs font-medium text-slate-400">
                To date
              </span>
              <input
                type="date"
                value={filters.to}
                min={filters.from || undefined}
                onChange={(event) => updateFilter("to", event.target.value)}
                className="h-10 w-full min-w-0 rounded-lg border border-white/10 bg-[#10141d] px-2 text-sm text-slate-300 outline-none focus:border-violet-500"
              />
            </label>
          </div>
        </section>

        {/* Activity table */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#151923]">
          <div className="flex flex-col justify-between gap-2 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-white">Recent Activities</h2>
              <p className="mt-1 text-xs text-slate-500">
                {pagination.total.toLocaleString("en-IN")} matching records
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Live data from server
            </div>
          </div>

          {error && (
            <div className="m-4 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Activity logs could not be loaded</p>
                <p className="mt-1 text-red-300/80">{error}</p>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#10141d] text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">User</th>
                  <th className="px-5 py-4 font-semibold">Activity</th>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">IP Address</th>
                  <th className="px-5 py-4 font-semibold">Date & Time</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.05]">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-16 text-center">
                      <RefreshCw
                        size={22}
                        className="mx-auto animate-spin text-violet-400"
                      />
                      <p className="mt-3 text-sm text-slate-400">
                        Loading activities...
                      </p>
                    </td>
                  </tr>
                ) : activities.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-16 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-slate-500">
                        <Activity size={22} />
                      </div>
                      <p className="mt-3 font-medium text-slate-300">
                        No activities found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  activities.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-xs font-bold text-violet-300">
                            {getInitials(item.actorName)}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[180px] truncate text-sm font-medium text-slate-200">
                              {item.actorName || "Unknown visitor"}
                            </p>
                            <p className="max-w-[180px] truncate text-xs text-slate-500">
                              {item.actorEmail || "No email"}
                            </p>
                            <span
                              className={`mt-1 inline-flex rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${getRoleStyle(item.actorRole)}`}
                            >
                              {item.actorRole || "guest"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-200">
                          {getActionLabel(item.action || "activity")}
                        </p>
                        <p className="mt-1 max-w-[280px] text-xs leading-5 text-slate-500">
                          {item.description || "No description available"}
                        </p>
                        {item.targetUserName && (
                          <p className="mt-1 text-xs text-violet-400">
                            Target: {item.targetUserName}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300">
                          {getCategoryLabel(item.category || "other")}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium capitalize ${getStatusStyle(item.status)}`}
                        >
                          {item.status === "success" ? (
                            <CheckCircle2 size={12} />
                          ) : (
                            <XCircle size={12} />
                          )}
                          {item.status || "unknown"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <Globe size={13} className="shrink-0 text-slate-600" />
                          {item.ipAddress || "Unavailable"}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 whitespace-nowrap text-xs text-slate-400">
                          <Clock size={13} className="shrink-0 text-slate-600" />
                          {formatDate(item.createdAt)}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col justify-between gap-3 border-t border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              Page {pagination.page} of {pagination.totalPages}
              {" · "}
              {pagination.total.toLocaleString("en-IN")} activities
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchActivities(pagination.page - 1)}
                disabled={loading || pagination.page <= 1}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/10 bg-[#10141d] px-3 text-xs text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              <button
                type="button"
                onClick={() => fetchActivities(pagination.page + 1)}
                disabled={
                  loading || pagination.page >= pagination.totalPages
                }
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/10 bg-[#10141d] px-3 text-xs text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </section>

        <p className="pb-2 text-center text-xs text-slate-600">
          BlinkMeet Admin · Activity monitoring
        </p>
      </div>
    </AdminLayout>
  );
}