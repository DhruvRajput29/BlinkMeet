import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { MainLayout } from "./components/layouts/MainLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";

import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { SafetyPage } from "./pages/SafetyPage";
import { ContactPage } from "./pages/ContactPage";
import { LegalPage } from "./pages/LegalPage";
import { TalkToStrangersPage } from "./pages/TalkToStrangersPage";
import { ChatRoomsPage } from "./pages/ChatRoomsPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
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

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MainLayout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/talk-to-strangers" element={<TalkToStrangersPage />} />
            <Route path="/chat-rooms" element={<ChatRoomsPage />} />
            <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
            <Route path="/cookie-policy" element={<LegalPage type="cookies" />} />
            <Route path="/terms-of-use" element={<LegalPage type="terms" />} />
            <Route path="/refund-policy" element={<LegalPage type="refund" />} />

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin/login" element={<Navigate to="/login" replace />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* User-Only Routes */}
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
            <Route path="/chat" element={<Navigate to="/random-chat" replace />} />

            {/* Admin-Only Routes */}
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

            {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </MainLayout>
      </AuthProvider>
    </BrowserRouter>
  );
}
