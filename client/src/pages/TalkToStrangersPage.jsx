
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Globe,
  Sparkles,
  Users,
  ArrowRight,
  MapPin,
  MessageCircle,
  RefreshCw,
  UserRound,
  UserPlus,
  UserCheck,
  Clock,
} from "lucide-react";

import { PublicLayout } from "../components/layouts/PublicLayout";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";

export function TalkToStrangersPage() {
  const { user, onlineCount, socket } = useAuth();

  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [memberError, setMemberError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [actionError, setActionError] = useState("");

  const loadMembers = async () => {
    if (!user) return;

    try {
      setLoadingMembers(true);
      setMemberError("");

      const data = await apiRequest("/users/directory");

      const memberList = Array.isArray(data)
        ? data
        : data.users || data.members || [];

      setMembers(memberList);
    } catch (error) {
      setMemberError(error.message || "Unable to load online members.");
    } finally {
      setLoadingMembers(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setMembers([]);
      return;
    }

    loadMembers();

    if (!socket) return;

    const handlePresenceChange = ({ userId, online }) => {
      setMembers((previous) =>
        previous.map((member) =>
          String(member.id) === String(userId)
            ? { ...member, online }
            : member
        )
      );
    };

    const handleReconnect = () => {
      loadMembers();
    };

    socket.on("presence:changed", handlePresenceChange);
    socket.on("connect", handleReconnect);

    return () => {
      socket.off("presence:changed", handlePresenceChange);
      socket.off("connect", handleReconnect);
    };
  }, [user, socket]);

  const handleAddFriend = async (memberId) => {
    try {
      setActionLoadingId(memberId);
      setActionError("");

      await apiRequest("/friends/requests", {
        method: "POST",
        body: JSON.stringify({
          recipientId: memberId,
        }),
      });

      setMembers((previous) =>
        previous.map((member) =>
          String(member.id) === String(memberId)
            ? { ...member, friendStatus: "request_sent" }
            : member
        )
      );
    } catch (error) {
      setActionError(error.message || "Unable to send friend request.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const onlineMembers = useMemo(
    () =>
      members.filter(
        (member) =>
          member.online === true &&
          String(member.id) !== String(user?.id)
      ),
    [members, user]
  );

  const renderFriendAction = (member) => {
    const status = member.friendStatus || "none";
    const isLoading = actionLoadingId === member.id;

    if (status === "friends") {
      return (
        <div className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5 text-sm font-semibold text-emerald-400">
          <UserCheck className="h-4 w-4" />
          Friends
        </div>
      );
    }

    if (status === "request_sent") {
      return (
        <div className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2.5 text-sm font-semibold text-amber-300">
          <Clock className="h-4 w-4" />
          Request Sent
        </div>
      );
    }

    if (status === "request_received") {
      return (
        <Link
          to="/friend-requests"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 py-2.5 text-sm font-semibold text-brand-300 transition hover:bg-brand-600 hover:text-white"
        >
          <UserCheck className="h-4 w-4" />
          Respond to Request
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handleAddFriend(member.id)}
        disabled={isLoading}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-brand-500/30 bg-brand-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <RefreshCw className="h-4 w-4 animate-spin" />
        ) : (
          <UserPlus className="h-4 w-4" />
        )}
        {isLoading ? "Sending..." : "Add Friend"}
      </button>
    );
  };

  return (
    <PublicLayout
      kicker="1-on-1 Discovery"
      title="Talk to Strangers Safely"
      description="Connect instantaneously with people across topics and cities while keeping your personal details private."
      maxWidth="max-w-5xl"
    >
      <div className="space-y-8">

        {/* Main Hero Section */}
        <section className="rounded-2xl border border-slate-700/70 bg-gradient-to-br from-brand-900/80 via-slate-900/90 to-slate-900/90 p-6 backdrop-blur-sm sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Globe className="h-3.5 w-3.5" />
                {onlineCount > 0
                  ? `${onlineCount} user(s) online now`
                  : "Real-time text matching"}
              </span>

              <h2 className="text-2xl font-bold text-white">
                Start a spontaneous conversation
              </h2>

              <p className="max-w-xl text-sm text-slate-300">
                Prefer random pairing or want to browse who is online first?
                Choose either path below.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to={user ? "/random-chat" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-500"
              >
                <Sparkles className="h-4 w-4" />
                Start Random Chat
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to={user ? "/members" : "/login"}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                <Users className="h-4 w-4" />
                {user ? "Browse Members" : "Sign In"}
              </Link>
            </div>
          </div>
        </section>

        {/* People Online Now Section */}
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>

                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Live Community
                </span>
              </div>

              <h2 className="text-2xl font-bold text-white">
                People Online Now
              </h2>

              <p className="mt-1 text-sm text-slate-300">
                Discover people who are currently online and ready to connect.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm font-semibold text-emerald-400">
                {onlineCount} Online
              </span>

              {user && (
                <button
                  type="button"
                  onClick={loadMembers}
                  disabled={loadingMembers}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${
                      loadingMembers ? "animate-spin" : ""
                    }`}
                  />
                  Refresh
                </button>
              )}
            </div>
          </div>

          {actionError && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {actionError}
              <button
                type="button"
                onClick={() => setActionError("")}
                className="ml-2 font-semibold text-red-200 underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {!user ? (
            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/85 px-6 py-10 text-center backdrop-blur-sm">
              <Users className="mx-auto mb-3 h-10 w-10 text-slate-500" />

              <h3 className="text-lg font-bold text-white">
                Discover who's online
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                Sign in to explore the community and see members who are
                currently online.
              </p>

              <Link
                to="/login"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-500"
              >
                Sign In
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : loadingMembers && members.length === 0 ? (
            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/85 px-6 py-12 text-center backdrop-blur-sm">
              <RefreshCw className="mx-auto mb-3 h-7 w-7 animate-spin text-brand-400" />
              <p className="text-sm text-slate-400">
                Finding people online...
              </p>
            </div>
          ) : memberError && members.length === 0 ? (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-8 text-center backdrop-blur-sm">
              <p className="text-sm text-red-300">{memberError}</p>

              <button
                type="button"
                onClick={loadMembers}
                className="mt-4 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Try Again
              </button>
            </div>
          ) : onlineMembers.length === 0 ? (
            <div className="rounded-2xl border border-slate-700/70 bg-slate-900/85 px-6 py-10 text-center backdrop-blur-sm">
              <Globe className="mx-auto mb-3 h-9 w-9 text-slate-500" />

              <h3 className="font-bold text-white">
                No other members online right now
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Check back soon. New people are joining the community.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {onlineMembers.slice(0, 6).map((member) => {
                const initials = (member.name || "U")
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase();

                return (
                  <div
                    key={member.id}
                    className="group rounded-2xl border border-slate-700/70 bg-slate-900/85 p-4 backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-brand-500/50 hover:bg-slate-800/90"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-violet-500/20 bg-violet-500/15 text-base font-bold text-violet-300">
                        {member.avatarUrl ? (
                          <img
                            src={member.avatarUrl}
                            alt={member.name || "Member"}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          initials || <UserRound className="h-5 w-5" />
                        )}

                        <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-slate-900 bg-emerald-500" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-bold text-white">
                          {member.name || "Member"}
                        </h3>

                        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Online now
                        </span>
                      </div>
                    </div>

                    {(member.city || member.country) && (
                      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {[member.city, member.country]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </div>
                    )}

                    <div className="mt-4 space-y-2">
                      {renderFriendAction(member)}

                      <Link
                        to={`/messages?user=${encodeURIComponent(member.id)}`}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-brand-500 hover:bg-brand-600 hover:text-white"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Send Message
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {user && onlineMembers.length > 6 && (
            <div className="text-center">
              <Link
                to="/members"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition hover:border-brand-500 hover:bg-slate-700"
              >
                View All Online Members
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {user && memberError && members.length > 0 && (
            <p className="text-center text-xs text-amber-400">
              {memberError}
            </p>
          )}
        </section>
      </div>
    </PublicLayout>
  );
}
