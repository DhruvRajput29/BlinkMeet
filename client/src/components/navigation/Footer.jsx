import React from "react";
import { Link, NavLink } from "react-router-dom";
import { MessageSquare, Shield, ClipboardList } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { canAccessPage } from "../../config/navigation";

export function Footer() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        {/* Brand */}
        <div>
          <div className="mb-3 flex items-center gap-2 text-lg font-bold text-white">
            <MessageSquare className="h-4 w-4 text-violet-400" />
            BlinkMeet
          </div>
          <p className="text-sm leading-relaxed text-slate-400">
            A modern random chatting and real-time communication platform built for instant
            one-to-one connections with privacy and safety controls.
          </p>
        </div>

        {/* Chat & Discovery */}
        {!isAdmin && (
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Chat &amp; Discovery
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to={canAccessPage(user, "randomChat") ? "/random-chat" : "/login"}
                  className="transition-colors hover:text-white"
                >
                  Random Chat
                </Link>
              </li>
              <li>
                <Link to="/talk-to-strangers" className="transition-colors hover:text-white">
                  Talk to Strangers
                </Link>
              </li>
              <li>
                <Link to="/chat-rooms" className="transition-colors hover:text-white">
                  Chat Rooms
                </Link>
              </li>
              <li>
                <Link
                  to={canAccessPage(user, "members") ? "/members" : "/login"}
                  className="transition-colors hover:text-white"
                >
                  Members Directory
                </Link>
              </li>
            </ul>
          </div>
        )}

        {/* Safety & Policies */}
        {!isAdmin && (
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Safety &amp; Legal
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/safety" className="transition-colors hover:text-white">
                  Safety Guidelines
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="transition-colors hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="transition-colors hover:text-white">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-of-use" className="transition-colors hover:text-white">
                  Terms Of Use
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="transition-colors hover:text-white">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        )}

        {/* Company / Account */}
        <div className={isAdmin ? "md:col-span-3" : ""}>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {isAdmin ? "Administration" : "Support & Account"}
          </h3>
          <ul className="space-y-2 text-sm">
            {!isAdmin && (
              <>
                <li>
                  <Link to="/about" className="transition-colors hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition-colors hover:text-white">
                    Contact Us
                  </Link>
                </li>
              </>
            )}

            {!user && (
              <>
                <li>
                  <Link to="/login" className="transition-colors hover:text-white">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition-colors hover:text-white">
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link to="/forgot-password" className="transition-colors hover:text-white">
                    Forgot Password
                  </Link>
                </li>
              </>
            )}

            {canAccessPage(user, "dashboard") && (
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-white">
                  User Dashboard
                </Link>
              </li>
            )}

            {isAdmin && (
              <>
                <li>
                  <NavLink
                    to="/admin"
                    end
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 transition-colors ${
                        isActive ? "text-violet-400" : "text-slate-300 hover:text-white"
                      }`
                    }
                  >
                    <Shield className="h-3.5 w-3.5" />
                    Admin Panel
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/admin/activity-logs"
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 transition-colors ${
                        isActive ? "text-violet-400" : "text-slate-300 hover:text-white"
                      }`
                    }
                  >
                    <ClipboardList className="h-3.5 w-3.5" />
                    Activity Logs
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        BlinkMeet &bull; Real-Time Random Chatting Platform &bull; Version 1.0
      </div>
    </footer>
  );
}
