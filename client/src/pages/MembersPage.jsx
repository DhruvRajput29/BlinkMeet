import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, MessageCircle, Search, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { UserLayout } from "../components/layouts/UserLayout";
import { UserProfileCard } from "../components/common/UserProfileCard";
import { StatusBanner } from "../components/common/StatusBanner";

export function MembersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [members, setMembers] = useState([]);
  const [tab, setTab] = useState("all"); // all | online | nearby
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/users/directory");
      setMembers(res.users || []);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleViewProfile = async (member) => {
    try {
      await apiRequest(`/profile-views/${member.id}`, { method: "POST" });
      setNotice({
        type: "success",
        text: `Viewed ${member.name}'s profile — they received a notification.`,
      });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (tab === "online" && !m.online) return false;
      if (
        tab === "nearby" &&
        user?.country &&
        (m.country || "").toLowerCase() !== user.country.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.city || "").toLowerCase().includes(q) ||
        (m.country || "").toLowerCase().includes(q) ||
        (m.topic || "").toLowerCase().includes(q)
      );
    });
  }, [members, tab, search, user?.country]);

  return (
    <UserLayout
      title="Members Discovery"
      subtitle="Browse active BlinkMeet members by status, location, or chat topic."
    >
      <div className="space-y-5">
        <StatusBanner type={notice.type || "info"} message={notice.text} />

        {/* Filter & Search Bar */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: `All Members (${members.length})` },
              {
                id: "online",
                label: `Online Now (${members.filter((m) => m.online).length})`,
              },
              { id: "nearby", label: "Same Country" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  tab === item.id
                    ? "bg-brand-600 text-white"
                    : "border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, city, topic..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Members Grid */}
        {loading ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-sm text-slate-400">
            Loading members...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
            <Users className="mx-auto mb-3 h-8 w-8 text-slate-600" />
            <p className="font-semibold text-slate-200">No members match your filter</p>
            <p className="mt-1 text-xs text-slate-500">
              Try switching category tabs or clearing your search query.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((m) => (
              <UserProfileCard
                key={m.id}
                person={m}
                subtitle={m.bio || "Ready to chat on BlinkMeet."}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => handleViewProfile(m)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/messages?user=${m.id}`)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-500"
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
