
import React from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { MainLayout } from "./components/layouts/MainLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";

// Background images
import browsePageBg from "./assets/browse_page_bg.jpg";
import chatRoomBg from "./assets/chat_room_bg.png";
import memberBg from "./assets/members_bg.jpg";
import overviewBg from "./assets/overview_bg.jpg";
import friendBg from "./assets/friend_bg.png";

import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { SafetyPage } from "./pages/SafetyPage";
import { ContactPage } from "./pages/ContactPage";
import { LegalPage } from "./pages/LegalPage";
import { TalkToStrangersPage } from "./pages/TalkToStrangersPage";
import { ChatRoomsPage } from "./pages/ChatRoomsPage";
import { LoginPage } from "./pages/LoginPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { DashboardPage } from "./pages/DashboardPage";
import { MembersPage } from "./pages/MembersPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SettingsPage } from "./pages/SettingsPage";
import { RandomChatPage } from "./pages/RandomChatPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { ProfileViewsPage } from "./pages/ProfileViewsPage";
import { MessagesPage } from "./pages/MessagesPage";

import ActivityLogPage from "./pages/ActivityLogPage";
import NotFoundPage from "./pages/NotFoundPage";
import FriendsPage from "./pages/FriendsPage";

// Redirect authenticated users away from auth pages
function AuthRedirect({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-400">
        Loading session...
      </div>
    );
  }

  if (user) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/talk-to-strangers"}
        replace
      />
    );
  }

  return children;
}

// Default landing route
function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-400">
        Loading session...
      </div>
    );
  }

  return (
    <Navigate
      to={
        user
          ? user.role === "admin"
            ? "/admin"
            : "/talk-to-strangers"
          : "/login"
      }
      replace
    />
  );
}

// Main application layout with route-specific backgrounds
function AppLayout() {
  const location = useLocation();

  const backgroundImages = {
    "/talk-to-strangers": browsePageBg,
    "/home": browsePageBg,
    "/members": memberBg,
    "/chat-rooms": chatRoomBg,
    "/dashboard": overviewBg,
    "/messages": overviewBg,
    "/profile-views": overviewBg,
    "/profile": overviewBg,
    "/settings": overviewBg,
    "/friends": friendBg
  };

  const backgroundImage = backgroundImages[location.pathname];

  return (
    <MainLayout backgroundImage={backgroundImage}>
      <Routes>
        {/* DEFAULT ROUTE */}
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/home" element={<HomePage />} />

        {/* PUBLIC INFORMATION PAGES */}
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/safety" element={<SafetyPage />} />

        <Route
          path="/privacy-policy"
          element={<LegalPage type="privacy" />}
        />

        <Route
          path="/cookie-policy"
          element={<LegalPage type="cookies" />}
        />

        <Route
          path="/terms-of-use"
          element={<LegalPage type="terms" />}
        />

        <Route
          path="/refund-policy"
          element={<LegalPage type="refund" />}
        />

        {/* AUTH ROUTES */}
        <Route
          path="/login"
          element={
            <AuthRedirect>
              <LoginPage />
            </AuthRedirect>
          }
        />

        <Route
          path="/register"
          element={
            <AuthRedirect>
              <LoginPage />
            </AuthRedirect>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <AuthRedirect>
              <ForgotPasswordPage />
            </AuthRedirect>
          }
        />

        <Route
          path="/admin/login"
          element={<Navigate to="/login" replace />}
        />

        {/* REGULAR USER ROUTES */}
        <Route
          path="/talk-to-strangers"
          element={
            <ProtectedRoute userOnly>
              <TalkToStrangersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/chat-rooms"
          element={
            <ProtectedRoute userOnly>
              <ChatRoomsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute userOnly>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/members"
          element={
            <ProtectedRoute userOnly>
              <MembersPage />
            </ProtectedRoute>
          }
        />

        {/* FRIEND ROUTES */}
        <Route
          path="/friends"
          element={
            <ProtectedRoute userOnly>
              <FriendsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/friend-requests"
          element={
            <ProtectedRoute userOnly>
              <FriendsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute userOnly>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile-views"
          element={
            <ProtectedRoute userOnly>
              <ProfileViewsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/messages"
          element={
            <ProtectedRoute userOnly>
              <MessagesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute userOnly>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/random-chat"
          element={
            <ProtectedRoute userOnly>
              <RandomChatPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/chat"
          element={<Navigate to="/random-chat" replace />}
        />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/activity-logs"
          element={
            <ProtectedRoute adminOnly>
              <ActivityLogPage />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </MainLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </BrowserRouter>
  );
}
