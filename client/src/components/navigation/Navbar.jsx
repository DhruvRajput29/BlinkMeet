
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  MessageSquare,
  Menu,
  X,
  Shield,
  LogOut,
  Bell,
  Eye,
  MessageCircle,
  CheckCheck,
  LayoutDashboard,
  ClipboardList,
  Globe,
  Hash,
  Users,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../lib/api";
import { canAccessPage } from "../../config/navigation";
import { MobileNavigation } from "./MobileNavigation";

import avatar1 from "../../assets/avtar/avatar1.png";
import avatar2 from "../../assets/avtar/avatar2.png";
import avatar3 from "../../assets/avtar/avatar3.png";
import avatar4 from "../../assets/avtar/avatar4.png";
import avatar5 from "../../assets/avtar/avatar5.png";
import avatar6 from "../../assets/avtar/avatar6.png";
import avatar7 from "../../assets/avtar/avatar7.png";
import avatar8 from "../../assets/avtar/avatar8.png";
import avatar9 from "../../assets/avtar/avatar9.png";
import avatar10 from "../../assets/avtar/avatar10.png";
import avatar11 from "../../assets/avtar/avatar11.png";
import avatar12 from "../../assets/avtar/avatar12.png";
import avatar13 from "../../assets/avtar/avatar13.png";

const AVATARS = {
  "avatar1.png": avatar1,
  "avatar2.png": avatar2,
  "avatar3.png": avatar3,
  "avatar4.png": avatar4,
  "avatar5.png": avatar5,
  "avatar6.png": avatar6,
  "avatar7.png": avatar7,
  "avatar8.png": avatar8,
  "avatar9.png": avatar9,
  "avatar10.png": avatar10,
  "avatar11.png": avatar11,
  "avatar12.png": avatar12,
  "avatar13.png": avatar13,
};

export function Navbar({
  showAdminNav = true,
  showUserNav = true,
}) {
  const { user, logout, onlineCount } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [unreadNotifs, setUnreadNotifs] = useState(0);

  const [profileViews, setProfileViews] = useState([]);
  const [messagePeers, setMessagePeers] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState(0);

  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const isVisitor = !user;
  const isAdmin = user?.role === "admin";
  const isRegularUser = Boolean(user) && !isAdmin;

  // Fetch user navbar data
  const fetchNavbarData = useCallback(async () => {
    if (!isRegularUser) return;

    try {
      const [notifRes, viewsRes, msgRes] = await Promise.all([
        apiRequest("/notifications"),
        apiRequest("/profile-views"),
        apiRequest("/messages"),
      ]);

      setNotifications(notifRes.notifications || []);
      setUnreadNotifs(notifRes.unreadCount || 0);

      setProfileViews(viewsRes.views || []);

      setMessagePeers(msgRes.peers || []);
      setUnreadMessages(msgRes.unreadTotal || 0);
    } catch {
      // Ignore transient errors
    }
  }, [isRegularUser]);

  useEffect(() => {
    fetchNavbarData();
  }, [fetchNavbarData]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleOutside);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
    };
  }, []);

  const toggleDropdown = (name) => {
    setOpenDropdown((prev) => {
      const next = prev === name ? null : name;

      if (next) fetchNavbarData();

      return next;
    });
  };

  const markAllNotificationsRead = async () => {
    try {
      await apiRequest("/notifications/read-all", {
        method: "PATCH",
      });

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read: true }))
      );

      setUnreadNotifs(0);
    } catch {
      // Ignore errors
    }
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setOpenDropdown(null);
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold tracking-tight transition-all xl:px-3 xl:text-sm ${
      isActive
        ? "bg-violet-500/15 text-violet-300 shadow-sm shadow-violet-950/30"
        : "text-slate-300 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0b1120]/95 shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur-xl">

      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5 xl:px-6">

        {/* BRAND */}
        <Link
          to={
            isAdmin
              ? "/admin"
              : isRegularUser
              ? "/talk-to-strangers"
              : "/login"
          }
          className="group flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-900/30 transition duration-200 group-hover:-translate-y-0.5">
            <MessageSquare className="h-4 w-4" strokeWidth={2.2} />
          </div>

          <span className="text-lg font-extrabold tracking-tight text-white xl:text-xl">
            Blink<span className="text-violet-400">Meet</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {/* REGULAR USER NAVIGATION */}
          {isRegularUser && showUserNav && (
            <>
              <NavLink
                to="/talk-to-strangers"
                className={navLinkClass}
              >
                <Globe className="h-3.5 w-3.5" />
                Browse
              </NavLink>

              {canAccessPage(user, "chatRooms") && (
                <NavLink
                  to="/chat-rooms"
                  className={navLinkClass}
                >
                  <Hash className="h-3.5 w-3.5" />
                  Chat Rooms
                </NavLink>
              )}

              {canAccessPage(user, "members") ? (
                <NavLink
                  to="/members"
                  className={navLinkClass}
                >
                  <Users className="h-3.5 w-3.5" />
                  Members
                </NavLink>
              ) : (
                <NavLink
                  to="/safety"
                  className={navLinkClass}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Safety
                </NavLink>
              )}

              {/* FRIENDS */}
              <NavLink
                to="/friends"
                className={navLinkClass}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Friends
              </NavLink>

              {canAccessPage(user, "dashboard") && (
                <NavLink
                  to="/dashboard"
                  className={navLinkClass}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Overview
                </NavLink>
              )}
              <NavLink
                to="/home"
                className={navLinkClass}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Home
              </NavLink>
            </>
          )}

          {/* ADMIN NAVIGATION */}
          {isAdmin && showAdminNav && (
            <>
              <NavLink
                to="/admin"
                end
                className={navLinkClass}
              >
                <Shield className="h-3.5 w-3.5" />
                Admin Panel
              </NavLink>

              <NavLink
                to="/admin/activity-logs"
                className={navLinkClass}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                Activity Logs
              </NavLink>
            </>
          )}
        </nav>

        {/* DESKTOP ACTIONS */}
        <div
          className="hidden shrink-0 items-center gap-2 lg:flex"
          ref={dropdownRef}
        >
          {/* ONLINE COUNT */}
          {!isVisitor && onlineCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              {onlineCount} online
            </span>
          )}

          {/* ADMIN ACTIONS */}
          {isAdmin ? (
            <div className="flex items-center gap-2">
              <span className="rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200">
                {user.name} (Admin)
              </span>

              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : isRegularUser ? (
            <div className="relative flex items-center gap-1.5">

              {/* NOTIFICATIONS */}
              <button
                type="button"
                onClick={() => toggleDropdown("notifications")}
                title="Notifications"
                className="relative rounded-lg border border-slate-700 bg-slate-800/70 p-2 text-slate-300 hover:text-white"
              >
                <Bell className="h-4 w-4" />

                {unreadNotifs > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              {/* PROFILE VIEWS */}
              <button
                type="button"
                onClick={() => toggleDropdown("views")}
                title="Profile views"
                className="relative rounded-lg border border-slate-700 bg-slate-800/70 p-2 text-slate-300 hover:text-white"
              >
                <Eye className="h-4 w-4" />

                {profileViews.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-600 px-1 text-[9px] font-bold text-white">
                    {profileViews.length}
                  </span>
                )}
              </button>

              {/* MESSAGES */}
              <button
                type="button"
                onClick={() => toggleDropdown("messages")}
                title="Messages"
                className="relative rounded-lg border border-slate-700 bg-slate-800/70 p-2 text-slate-300 hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />

                {unreadMessages > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[9px] font-bold text-slate-950">
                    {unreadMessages}
                  </span>
                )}
              </button>

              {/* PROFILE WITH SELECTED AVATAR */}
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                <img
                  src={AVATARS[user.avatar] || avatar1}
                  alt="Profile avatar"
                  className="h-6 w-6 rounded-full border border-slate-600 object-cover"
                />

                <span className="max-w-[92px] truncate">
                  {user.name}
                </span>
              </Link>

              {/* LOGOUT */}
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>

              {/* NOTIFICATION DROPDOWN */}
              {openDropdown === "notifications" && (
                <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                    <span className="text-sm font-bold text-white">
                      Notifications
                    </span>

                    {unreadNotifs > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400 hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 divide-y divide-slate-800 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-400">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setOpenDropdown(null);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full p-3.5 text-left hover:bg-slate-800/70 ${
                            !n.read ? "bg-violet-500/5" : ""
                          }`}
                        >
                          <span className="text-xs font-bold text-white">
                            {n.title}
                          </span>

                          <p className="mt-0.5 text-xs text-slate-300">
                            {n.body}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-500">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* PROFILE VIEWS DROPDOWN */}
              {openDropdown === "views" && (
                <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                    <span className="text-sm font-bold text-white">
                      Viewed Your Profile
                    </span>

                    <Link
                      to="/profile-views"
                      onClick={() => setOpenDropdown(null)}
                      className="text-xs font-semibold text-violet-400 hover:underline"
                    >
                      See all
                    </Link>
                  </div>

                  <div className="max-h-72 divide-y divide-slate-800 overflow-y-auto">
                    {profileViews.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-400">
                        No one has viewed your profile yet.
                      </p>
                    ) : (
                      profileViews.slice(0, 6).map((item) => {
                        const loc = [
                          item.viewer.city,
                          item.viewer.country,
                        ].filter(Boolean).join(", ");

                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 p-3.5 hover:bg-slate-800/60"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <div
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                                style={{
                                  backgroundColor:
                                    item.viewer.avatarColor || "#53429b",
                                }}
                              >
                                {item.viewer.name?.[0]?.toUpperCase() || "U"}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-white">
                                  {item.viewer.name}
                                </p>

                                <p className="truncate text-[11px] text-slate-400">
                                  {loc || "BlinkMeet Member"}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setOpenDropdown(null);
                                navigate(`/messages?user=${item.viewer.id}`);
                              }}
                              className="rounded-lg bg-brand-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-brand-500"
                            >
                              Message
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* MESSAGES DROPDOWN */}
              {openDropdown === "messages" && (
                <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                    <span className="text-sm font-bold text-white">
                      Messages
                    </span>

                    <Link
                      to="/messages"
                      onClick={() => setOpenDropdown(null)}
                      className="text-xs font-semibold text-violet-400 hover:underline"
                    >
                      Open Inbox
                    </Link>
                  </div>

                  <div className="max-h-72 divide-y divide-slate-800 overflow-y-auto">
                    {messagePeers.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-400">
                        No conversations yet.
                      </p>
                    ) : (
                      messagePeers.slice(0, 6).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setOpenDropdown(null);
                            navigate(`/messages?user=${p.id}`);
                          }}
                          className="flex w-full items-center gap-2.5 p-3.5 text-left hover:bg-slate-800/70"
                        >
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{
                              backgroundColor: p.avatarColor || "#53429b",
                            }}
                          >
                            {p.name?.[0]?.toUpperCase() || "U"}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <span className="truncate text-xs font-bold text-white">
                                {p.name}
                              </span>

                              {p.unreadCount > 0 && (
                                <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                                  {p.unreadCount}
                                </span>
                              )}
                            </div>

                            <p className="truncate text-[11px] text-slate-400">
                              {p.lastMessage?.text || "Click to send a message"}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* MOBILE TOGGLE */}
        {!isVisitor && (
          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white lg:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X className="h-[18px] w-[18px]" />
            ) : (
              <Menu className="h-[18px] w-[18px]" />
            )}
          </button>
        )}
      </div>

      {/* MOBILE NAVIGATION */}
      {!isVisitor && (
        <MobileNavigation
          open={menuOpen}
          user={user}
          unreadMessages={unreadMessages}
          profileViewsCount={profileViews.length}
          onClose={() => setMenuOpen(false)}
          onLogout={handleLogout}
        />
      )}
    </header>
  );
}
