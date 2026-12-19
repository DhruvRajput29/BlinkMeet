
import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Users,
  UserPlus,
  UserCheck,
  UserMinus,
  MessageCircle,
  Search,
  RefreshCw,
  MapPin,
  Inbox,
  Send,
  Check,
  X,
  Clock,
  Copy,
  CheckCheck,
  Hash,
} from "lucide-react";

import { UserLayout } from "../components/layouts/UserLayout";
import { apiRequest } from "../lib/api";

function PersonAvatar({ person, size = "h-14 w-14" }) {
  return (
    <div className="relative shrink-0">
      {person?.avatarUrl ? (
        <img
          src={person.avatarUrl}
          alt={person.name || "Member"}
          className={`${size} rounded-2xl border border-white/10 object-cover`}
        />
      ) : (
        <div
          className={`flex ${size} items-center justify-center rounded-2xl text-lg font-bold text-white`}
          style={{ backgroundColor: person?.avatarColor || "#7047d7" }}
        >
          {person?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
      )}

      {size === "h-14 w-14" && (
        <span
          className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-[3px] border-[#111827] ${
            person?.online ? "bg-emerald-400" : "bg-slate-500"
          }`}
        />
      )}
    </div>
  );
}

function FriendsPage() {
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(
    location.pathname === "/friend-requests" ? "requests" : "friends"
  );
  const [requestTab, setRequestTab] = useState("incoming");

  const [friends, setFriends] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);

  const [friendCode, setFriendCode] = useState("");
  const [lookupCode, setLookupCode] = useState("");
  const [foundUser, setFoundUser] = useState(null);
  const [friendStatus, setFriendStatus] = useState("none");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  const [processingId, setProcessingId] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [sendingRequest, setSendingRequest] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setError("");

      const [friendsRes, requestsRes] = await Promise.all([
        apiRequest("/friends"),
        apiRequest("/friends/requests"),
      ]);

      setFriends(friendsRes.friends || []);
      setIncoming(
        requestsRes.incoming || requestsRes.incomingRequests || []
      );
      setOutgoing(
        requestsRes.outgoing || requestsRes.outgoingRequests || []
      );

      // Load the current user's permanent Friend ID separately.
      try {
        const codeRes = await apiRequest("/friends/my-code");
        setFriendCode(codeRes.friendCode || "");
      } catch (err) {
        console.error("Unable to load Friend ID:", err);
      }
    } catch (err) {
      setError(err.message || "Unable to load friends data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setActiveTab(
      location.pathname === "/friend-requests" ? "requests" : "friends"
    );
  }, [location.pathname]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Copy the user's Friend ID.
  const handleCopyCode = async () => {
    if (!friendCode) return;

    try {
      await navigator.clipboard.writeText(friendCode);
      setCopied(true);
      setNotice("Your Friend ID has been copied.");
      setError("");

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy Friend ID. Please copy it manually.");
    }
  };

  // Find a user using their Friend ID.
  const handleFindUser = async (event) => {
    event.preventDefault();

    const code = lookupCode.trim().toUpperCase();

    if (!code) {
      setError("Please enter a Friend ID.");
      return;
    }

    setLookupLoading(true);
    setError("");
    setNotice("");
    setFoundUser(null);
    setFriendStatus("none");

    try {
      const response = await apiRequest(
        `/friends/find/${encodeURIComponent(code)}`
      );

      setFoundUser(response.user || null);
      setFriendStatus(response.friendStatus || "none");

      if (response.user) {
        setNotice("Member found successfully.");
      }
    } catch (err) {
      setError(err.message || "Unable to find this member.");
    } finally {
      setLookupLoading(false);
    }
  };

  // Send a friend request to the found user.
  const handleSendRequest = async () => {
    if (!foundUser?.id || sendingRequest) return;

    try {
      setSendingRequest(true);
      setError("");
      setNotice("");

      await apiRequest("/friends/requests", {
        method: "POST",
        body: JSON.stringify({
          recipientId: foundUser.id,
        }),
      });

      setFriendStatus("request_sent");
      setNotice(`Friend request sent to ${foundUser.name}.`);

      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to send friend request.");
    } finally {
      setSendingRequest(false);
    }
  };

  // Remove friend.
  const handleRemoveFriend = async (friend) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${friend.name} from your friends?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(friend.id);
      setError("");
      setNotice("");

      await apiRequest(`/friends/${friend.id}`, {
        method: "DELETE",
      });

      setFriends((previous) =>
        previous.filter((item) => item.id !== friend.id)
      );
    } catch (err) {
      setError(err.message || "Unable to remove friend.");
    } finally {
      setProcessingId(null);
    }
  };

  // Accept, reject or cancel request.
  const handleRequestAction = async (request, action) => {
    try {
      setProcessingId(request.id);
      setError("");
      setNotice("");

      if (action === "accept" || action === "reject") {
        await apiRequest(
          `/friends/requests/${request.id}/${action}`,
          { method: "PATCH" }
        );

        setIncoming((previous) =>
          previous.filter((item) => item.id !== request.id)
        );

        if (action === "accept") {
          await fetchData();
        }
      }

      if (action === "cancel") {
        await apiRequest(`/friends/requests/${request.id}`, {
          method: "DELETE",
        });

        setOutgoing((previous) =>
          previous.filter((item) => item.id !== request.id)
        );
      }
    } catch (err) {
      setError(err.message || "Unable to update friend request.");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredFriends = friends.filter((friend) =>
    friend.name?.toLowerCase().includes(search.toLowerCase())
  );

  const onlineFriends = friends.filter((friend) => friend.online).length;

  const currentRequests =
    requestTab === "incoming" ? incoming : outgoing;

  const getRequestPerson = (request) =>
    requestTab === "incoming"
      ? request.sender || request.from || {}
      : request.recipient || request.to || {};

  const formatDate = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getFriendStatusContent = () => {
    switch (friendStatus) {
      case "friends":
        return (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300">
            <UserCheck className="h-4 w-4" />
            Already Friends
          </div>
        );

      case "request_sent":
        return (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-300">
            <Clock className="h-4 w-4" />
            Friend Request Sent
          </div>
        );

      case "request_received":
        return (
          <Link
            to="/friend-requests"
            onClick={() => setActiveTab("requests")}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-500"
          >
            <Inbox className="h-4 w-4" />
            Respond to Friend Request
          </Link>
        );

      default:
        return (
          <button
            type="button"
            onClick={handleSendRequest}
            disabled={sendingRequest}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sendingRequest ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {sendingRequest ? "Sending Request..." : "Send Friend Request"}
          </button>
        );
    }
  };

  return (
    <UserLayout showNavbar={false}>
      <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-300">
              <Users className="h-3.5 w-3.5" />
              Your Community
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Friends & Connections
            </h1>

            <p className="mt-2 text-sm text-slate-400 sm:text-base">
              Manage your friends and stay connected with people on BlinkMeet.
            </p>
          </div>

          <Link
            to="/talk-to-strangers"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500"
          >
            <UserPlus className="h-4 w-4" />
            Find People
          </Link>
        </div>

        {/* FRIEND ID SECTION */}
        <div className="mb-7 grid gap-5 lg:grid-cols-2">

          {/* MY FRIEND ID */}
          <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/70 to-slate-900/90 p-5 sm:p-6">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />

            <div className="relative">
              <div className="mb-4 flex items-center gap-2 text-violet-300">
                <Hash className="h-5 w-5" />
                <span className="text-sm font-bold">Your BlinkMeet Friend ID</span>
              </div>

              <p className="text-sm text-slate-400">
                Share this permanent ID with others so they can find and connect with you.
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <div className="flex min-h-14 flex-1 items-center rounded-xl border border-white/10 bg-black/20 px-4">
                  <span className="text-xl font-extrabold tracking-[0.16em] text-white sm:text-2xl">
                    {friendCode || "Loading..."}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  disabled={!friendCode}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-500 disabled:opacity-50"
                >
                  {copied ? (
                    <CheckCheck className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied ? "Copied" : "Copy ID"}
                </button>
              </div>
            </div>
          </div>

          {/* FIND USER BY ID */}
          <div className="rounded-2xl border border-white/[0.08] bg-slate-900/70 p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 text-white">
              <Search className="h-5 w-5 text-violet-300" />
              <h2 className="font-bold">Find Someone by Friend ID</h2>
            </div>

            <p className="mb-5 text-sm text-slate-400">
              Enter someone's BlinkMeet Friend ID to find their profile and send a friend request.
            </p>

            <form onSubmit={handleFindUser} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => {
                  setLookupCode(e.target.value.toUpperCase());
                  setFoundUser(null);
                  setError("");
                  setNotice("");
                }}
                placeholder="Example: BM-8K4P2X"
                maxLength={9}
                className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm font-semibold tracking-wider text-white outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-500 focus:border-violet-500"
              />

              <button
                type="submit"
                disabled={lookupLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-500 disabled:opacity-50"
              >
                {lookupLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                Find User
              </button>
            </form>
          </div>
        </div>

        {/* LOOKUP FEEDBACK */}
        {error && (
          <div className="mb-5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {notice && !error && (
          <div className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {notice}
          </div>
        )}

        {/* FOUND USER */}
        {foundUser && (
          <div className="mb-7 rounded-2xl border border-violet-500/25 bg-slate-900/80 p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <CheckCheck className="h-5 w-5 text-emerald-400" />
              <h2 className="font-bold text-white">Member Found</h2>
            </div>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <PersonAvatar person={foundUser} />

              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold text-white">
                  {foundUser.name}
                </h3>

                {foundUser.friendCode && (
                  <p className="mt-1 text-xs font-semibold tracking-wider text-violet-300">
                    {foundUser.friendCode}
                  </p>
                )}

                {(foundUser.city || foundUser.country) && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5" />
                    {[foundUser.city, foundUser.country]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}

                {foundUser.bio && (
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {foundUser.bio}
                  </p>
                )}
              </div>

              <div className="w-full sm:w-56">
                {getFriendStatusContent()}
              </div>
            </div>
          </div>
        )}

        {/* STATISTICS */}
        <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
          {[
            {
              label: "Friends",
              value: friends.length,
              icon: Users,
              color: "violet",
            },
            {
              label: "Online",
              value: onlineFriends,
              icon: UserCheck,
              color: "emerald",
            },
            {
              label: "Received",
              value: incoming.length,
              icon: Inbox,
              color: "rose",
            },
            {
              label: "Sent",
              value: outgoing.length,
              icon: Send,
              color: "sky",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            const colorClasses = {
              violet: "bg-violet-500/15 text-violet-300",
              emerald: "bg-emerald-500/15 text-emerald-300",
              rose: "bg-rose-500/15 text-rose-300",
              sky: "bg-sky-500/15 text-sky-300",
            };

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/[0.08] bg-slate-900/70 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colorClasses[stat.color]}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">{stat.label}</p>
                    <p className="text-2xl font-extrabold text-white">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* MAIN TABS */}
        <div className="mb-6 flex gap-2 rounded-xl border border-white/[0.07] bg-slate-900/60 p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("friends")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
              activeTab === "friends"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-950/30"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Users className="h-4 w-4" />
            My Friends
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px]">
              {friends.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("requests")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
              activeTab === "requests"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-950/30"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Friend Requests
            {incoming.length > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {incoming.length}
              </span>
            )}
          </button>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center rounded-2xl border border-white/[0.08] bg-slate-900/60">
            <div className="text-center">
              <RefreshCw className="mx-auto h-7 w-7 animate-spin text-violet-400" />
              <p className="mt-3 text-sm text-slate-400">
                Loading your connections...
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* MY FRIENDS TAB */}
            {activeTab === "friends" && (
              <>
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Your Connections
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      People you've connected with.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1 sm:w-64">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search friends..."
                        className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-500"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={fetchData}
                      title="Refresh"
                      className="rounded-xl border border-slate-700 bg-slate-900/80 px-3 text-slate-300 transition hover:border-violet-500 hover:text-white"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {filteredFriends.length === 0 ? (
                  <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-5 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                      <Users className="h-8 w-8" />
                    </div>

                    <h3 className="text-lg font-bold text-white">
                      {friends.length === 0
                        ? "No friends yet"
                        : "No friends found"}
                    </h3>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                      {friends.length === 0
                        ? "Meet new people, send friend requests, and build your community on BlinkMeet."
                        : "Try searching with a different name."}
                    </p>

                    {friends.length === 0 && (
                      <Link
                        to="/talk-to-strangers"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-500"
                      >
                        <UserPlus className="h-4 w-4" />
                        Discover Members
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filteredFriends.map((friend) => {
                      const locationText = [
                        friend.city,
                        friend.country,
                      ].filter(Boolean).join(", ");

                      return (
                        <div
                          key={friend.id}
                          className="group rounded-2xl border border-white/[0.08] bg-slate-900/70 p-5 transition duration-200 hover:-translate-y-1 hover:border-violet-500/30 hover:bg-slate-900"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <PersonAvatar person={friend} />

                              <div className="min-w-0">
                                <h3 className="truncate font-bold text-white">
                                  {friend.name}
                                </h3>

                                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                                  <span className={`h-1.5 w-1.5 rounded-full ${
                                    friend.online
                                      ? "bg-emerald-400"
                                      : "bg-slate-500"
                                  }`} />
                                  {friend.online ? "Online now" : "Offline"}
                                </p>
                              </div>
                            </div>

                            <span className="shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                              Friend
                            </span>
                          </div>

                          {locationText && (
                            <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
                              <MapPin className="h-3.5 w-3.5" />
                              {locationText}
                            </p>
                          )}

                          <div className="mt-5 flex gap-2 border-t border-white/[0.06] pt-4">
                            <Link
                              to={`/messages?user=${friend.id}`}
                              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-violet-500"
                            >
                              <MessageCircle className="h-4 w-4" />
                              Message
                            </Link>

                            <button
                              type="button"
                              disabled={processingId === friend.id}
                              onClick={() => handleRemoveFriend(friend)}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
                            >
                              {processingId === friend.id ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                              ) : (
                                <UserMinus className="h-4 w-4" />
                              )}
                              <span className="hidden sm:inline">Remove</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* FRIEND REQUESTS TAB */}
            {activeTab === "requests" && (
              <>
                <div className="mb-5 flex gap-2 rounded-xl border border-white/[0.07] bg-slate-900/60 p-1.5">
                  <button
                    type="button"
                    onClick={() => setRequestTab("incoming")}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      requestTab === "incoming"
                        ? "bg-slate-700 text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Inbox className="h-4 w-4" />
                    Received ({incoming.length})
                  </button>

                  <button
                    type="button"
                    onClick={() => setRequestTab("outgoing")}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      requestTab === "outgoing"
                        ? "bg-slate-700 text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Send className="h-4 w-4" />
                    Sent ({outgoing.length})
                  </button>
                </div>

                {currentRequests.length === 0 ? (
                  <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-5 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                      {requestTab === "incoming" ? (
                        <Inbox className="h-8 w-8" />
                      ) : (
                        <Send className="h-8 w-8" />
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-white">
                      {requestTab === "incoming"
                        ? "No pending requests"
                        : "No sent requests"}
                    </h3>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                      {requestTab === "incoming"
                        ? "When someone sends you a friend request, it will appear here."
                        : "Friend requests you send to other members will appear here."}
                    </p>

                    <Link
                      to="/talk-to-strangers"
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-500"
                    >
                      <UserPlus className="h-4 w-4" />
                      Find People
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {currentRequests.map((request) => {
                      const person = getRequestPerson(request);

                      const locationText = [
                        person.city,
                        person.country,
                      ].filter(Boolean).join(", ");

                      const isProcessing = processingId === request.id;

                      return (
                        <div
                          key={request.id}
                          className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-slate-900/70 p-4 transition hover:border-violet-500/30 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                        >
                          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                            <PersonAvatar
                              person={person}
                              size="h-12 w-12"
                            />

                            <div className="min-w-0 flex-1">
                              <h3 className="truncate font-bold text-white">
                                {person.name || "BlinkMeet Member"}
                              </h3>

                              {locationText && (
                                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                                  {locationText}
                                </p>
                              )}

                              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                                <Clock className="h-3 w-3" />
                                {requestTab === "incoming" ? "Received" : "Sent"}{" "}
                                {formatDate(request.createdAt)}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 gap-2 sm:justify-end">
                            {requestTab === "incoming" ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleRequestAction(request, "accept")
                                  }
                                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50 sm:flex-none"
                                >
                                  {isProcessing ? (
                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Check className="h-4 w-4" />
                                  )}
                                  Accept
                                </button>

                                <button
                                  type="button"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleRequestAction(request, "reject")
                                  }
                                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50 sm:flex-none"
                                >
                                  <X className="h-4 w-4" />
                                  Reject
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() =>
                                  handleRequestAction(request, "cancel")
                                }
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50 sm:flex-none"
                              >
                                {isProcessing ? (
                                  <RefreshCw className="h-4 w-4 animate-spin" />
                                ) : (
                                  <X className="h-4 w-4" />
                                )}
                                Cancel Request
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* FOOTER */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
          <Link
            to="/talk-to-strangers"
            className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 transition hover:text-violet-200"
          >
            <UserPlus className="h-4 w-4" />
            Discover Members
          </Link>

          <button
            type="button"
            onClick={fetchData}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>
    </UserLayout>
  );
}

export default FriendsPage;
