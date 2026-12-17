
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  MessageCircle,
  Search,
  Users,
  RefreshCw,
  Wifi,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { UserLayout } from "../components/layouts/UserLayout";
import { UserProfileCard } from "../components/common/UserProfileCard";
import { StatusBanner } from "../components/common/StatusBanner";

export function MembersPage() {
  const { user, socket } = useAuth();
  const navigate = useNavigate();

  const [members, setMembers] = useState([]);
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: "", text: "" });

  // ==================== Load Members ====================

  const loadMembers = useCallback(async () => {
    setLoading(true);

    try {
      const res = await apiRequest("/users/directory");
      setMembers(res.users || []);
      setNotice({ type: "", text: "" });
    } catch (err) {
      setNotice({
        type: "error",
        text: err.message || "Unable to load members.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== Live Online Presence ====================

  useEffect(() => {
    loadMembers();

    if (!socket) return;

    const handlePresenceChange = ({ userId, online }) => {
      setMembers((currentMembers) =>
        currentMembers.map((member) =>
          String(member.id) === String(userId)
            ? { ...member, online: Boolean(online) }
            : member
        )
      );
    };

    // Refresh directory after reconnecting.
    const handleReconnect = () => {
      loadMembers();
    };

    socket.on("presence:changed", handlePresenceChange);
    socket.on("connect", handleReconnect);

    return () => {
      socket.off("presence:changed", handlePresenceChange);
      socket.off("connect", handleReconnect);
    };
  }, [loadMembers, socket]);

  // ==================== View Profile ====================

  const handleViewProfile = async (member) => {
    try {
      await apiRequest(`/profile-views/${member.id}`, {
        method: "POST",
      });

      setNotice({
        type: "success",
        text: `Viewed ${member.name}'s profile — they received a notification.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err.message || "Unable to view this profile.",
      });
    }
  };

  // ==================== Filter Members ====================

  const onlineCount = useMemo(
    () => members.filter((member) => member.online).length,
    [members]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return members.filter((member) => {
      // Online filter
      if (tab === "online" && !member.online) {
        return false;
      }

      // Same country filter
      if (
        tab === "nearby" &&
        user?.country &&
        (member.country || "").toLowerCase() !==
          user.country.toLowerCase()
      ) {
        return false;
      }

      // Search filter
      if (!query) return true;

      return (
        String(member.name || "").toLowerCase().includes(query) ||
        String(member.city || "").toLowerCase().includes(query) ||
        String(member.country || "").toLowerCase().includes(query) ||
        String(member.topic || "").toLowerCase().includes(query)
      );
    });
  }, [members, tab, search, user?.country]);

  // ==================== Render ====================

  return (
    <UserLayout
      title="Discover Members"
      subtitle="Connect with people, discover new conversations, and find members who are online."
      showNavbar={false}
    >
      <div className="space-y-6">

        {/* Status Message */}
        {notice.text && (
          <StatusBanner
            type={notice.type || "info"}
            message={notice.text}
          />
        )}

        {/* Discovery Overview */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          {/* Total Members */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">
                  Total Members
                </p>

                <h3 className="mt-2 text-2xl font-bold text-white">
                  {members.length}
                </h3>
              </div>

              <div className="rounded-xl bg-brand-500/10 p-3">
                <Users className="h-6 w-6 text-brand-400" />
              </div>
            </div>
          </div>

          {/* Online Members */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">
                  Online Now
                </p>

                <h3 className="mt-2 text-2xl font-bold text-white">
                  {onlineCount}
                </h3>
              </div>

              <div className="rounded-xl bg-emerald-500/10 p-3">
                <Wifi className="h-6 w-6 text-emerald-400" />
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>

              <span className="text-xs text-emerald-400">
                Live presence updates
              </span>
            </div>
          </div>

          {/* Matching Country */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">
                  Same Country
                </p>

                <h3 className="mt-2 text-2xl font-bold text-white">
                  {
                    members.filter(
                      (member) =>
                        user?.country &&
                        (member.country || "").toLowerCase() ===
                          user.country.toLowerCase()
                    ).length
                  }
                </h3>
              </div>

              <div className="rounded-xl bg-purple-500/10 p-3">
                <Users className="h-6 w-6 text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Filter and Search */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                {
                  id: "all",
                  label: "All Members",
                  count: members.length,
                },
                {
                  id: "online",
                  label: "Online Now",
                  count: onlineCount,
                },
                {
                  id: "nearby",
                  label: "Same Country",
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    tab === item.id
                      ? "bg-brand-600 text-white shadow-lg shadow-brand-600/20"
                      : "border border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-700"
                  }`}
                >
                  {item.label}

                  {item.count !== undefined && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                        tab === item.id
                          ? "bg-white/20 text-white"
                          : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Search and Refresh */}
            <div className="flex w-full gap-2 lg:w-auto">
              <div className="relative min-w-0 flex-1 lg:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search members..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <button
                type="button"
                onClick={loadMembers}
                disabled={loading}
                title="Refresh members"
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    loading ? "animate-spin" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Members Heading */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">
              {tab === "online"
                ? "Members Online Now"
                : tab === "nearby"
                  ? "Members in Your Country"
                  : "Explore Members"}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filtered.length}{" "}
              {filtered.length === 1 ? "member" : "members"} found
            </p>
          </div>

          {tab === "online" && (
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Live members
            </span>
          )}
        </div>

        {/* Members Grid */}
        {loading ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center">
            <RefreshCw className="mx-auto mb-3 h-7 w-7 animate-spin text-brand-400" />

            <p className="text-sm font-medium text-slate-300">
              Loading members...
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Finding people on BlinkMeet.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 px-5 py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800">
              <Users className="h-7 w-7 text-slate-500" />
            </div>

            <h3 className="font-semibold text-slate-200">
              {tab === "online"
                ? "No members online right now"
                : "No members found"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500">
              {search
                ? "Try another search term or clear your search."
                : "Try switching categories to discover more BlinkMeet members."}
            </p>

            {(search || tab !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTab("all");
                }}
                className="mt-5 cursor-pointer rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-500"
              >
                Show All Members
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((member) => (
              <UserProfileCard
                key={member.id}
                person={member}
                subtitle={
                  member.bio || "Ready to chat on BlinkMeet."
                }
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => handleViewProfile(member)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-700"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Profile
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/messages?user=${member.id}`)
                      }
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-500"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Message
                    </button>
                  </>
                }
              />
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  );
}
