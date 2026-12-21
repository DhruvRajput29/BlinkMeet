
import React, { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  LogIn,
  UserRound,
  Mail,
  LockKeyhole,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  RefreshCw,
} from "lucide-react";

import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../config/firebase";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { AuthLayout } from "../components/layouts/AuthLayout";
import { StatusBanner } from "../components/common/StatusBanner";

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "India",
  "Australia",
  "Germany",
  "France",
  "Japan",
  "Brazil",
  "Singapore",
];

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950/70 py-2.5 pl-10 pr-3 text-xs text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";

export function LoginPage() {
  const {
    user,
    login,
    loginWithGoogle,
    sendSignupCode,
    register,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(
    location.pathname === "/register" ? "register" : "login"
  );

  // Registration state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [registerStep, setRegisterStep] = useState("form");
  const [verificationCode, setVerificationCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // Authentication state
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActiveTab(location.pathname === "/register" ? "register" : "login");
  }, [location.pathname]);

  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = setTimeout(
      () => setResendCooldown((current) => current - 1),
      1000
    );

    return () => clearTimeout(timer);
  }, [resendCooldown]);

  if (user) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/dashboard"}
        replace
      />
    );
  }

  const switchTab = (tab) => {
    setActiveTab(tab);
    setRegisterStep("form");
    setVerificationCode("");
    setDevCodeHint("");
    setError("");
    setNotice("");
  };

  const redirectAfterLogin = (signedInUser) => {
    if (signedInUser.role === "admin") {
      navigate("/admin", { replace: true });
    } else {
      const from = location.state?.from?.pathname;

      const safeDestination =
        from && !from.startsWith("/admin")
          ? from
          : "/dashboard";

      navigate(safeDestination, { replace: true });
    }
  };

  // Firebase Google Authentication
  const handleGoogle = async () => {
    if (googleLoading) return;

    setError("");
    setNotice("");
    setGoogleLoading(true);

    try {
      // Open Google's account selection popup.
      const result = await signInWithPopup(auth, googleProvider);

      // Get Firebase ID token.
      const credential = await result.user.getIdToken();

      // Send Firebase ID token to BlinkMeet backend.
      const signedInUser = await loginWithGoogle(credential);

      // Redirect after successful BlinkMeet authentication.
      redirectAfterLogin(signedInUser);
    } catch (err) {
      console.error("Firebase Google sign-in error:", err);

      if (err.code === "auth/popup-closed-by-user") {
        setError("Google sign-in was cancelled.");
      } else if (err.code === "auth/popup-blocked") {
        setError(
          "Your browser blocked the Google popup. Please allow popups and try again."
        );
      } else if (err.code === "auth/unauthorized-domain") {
        setError(
          "This domain is not authorized in Firebase. Add your website domain in Firebase Authentication settings."
        );
      } else {
        setError(
          err.message || "Google sign-in failed. Please try again."
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const signedInUser = await login(email.trim(), password, rememberMe);
      redirectAfterLogin(signedInUser);
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword) => {
    if (loading) return;

    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const signedInUser = await login(demoEmail, demoPassword);
      redirectAfterLogin(signedInUser);
    } catch (err) {
      setError(err.message || "Demo login failed.");
    } finally {
      setLoading(false);
    }
  };
  const handleSendSignupCode = async (e) => {
    e?.preventDefault?.();

    if (loading) return;

    setLoading(true);
    setError("");
    setNotice("");
    setDevCodeHint("");

    try {
      const res = await sendSignupCode(
        name.trim(),
        email.trim().toLowerCase(),
        password,
        country.trim(),
        city.trim()
      );

      setRegisterStep("verify");
      setVerificationCode("");
      setResendCooldown(60);

      setNotice(
        res.message ||
        `We sent a 6-digit verification code to ${email.trim()}.`
      );

      if (res.devVerificationCode) {
        setDevCodeHint(res.devVerificationCode);
      }
    } catch (err) {
      setError(err.message || "Unable to send verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setNotice("");

    try {
      await register(
        name.trim(),
        email.trim(),
        password,
        country.trim(),
        city.trim(),
        verificationCode.trim()
      );

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.message || "Verification failed. Please check the code."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthLayout
        activeTab={activeTab}
        onTabChange={switchTab}
        onGoogleClick={handleGoogle}
        googleLoading={googleLoading}
      >
        <div className="space-y-4">
          <div>
            <h2 className="text-sm font-bold text-white">
              {activeTab === "register"
                ? registerStep === "verify"
                  ? "Verify your email"
                  : "Create your account"
                : "Welcome back"}
            </h2>

            <p className="mt-1 text-[11px] text-slate-400">
              {activeTab === "register"
                ? registerStep === "verify"
                  ? `Enter the 6-digit verification code sent to ${email.trim()}.`
                  : "Join BlinkMeet and meet new people."
                : "Sign in to continue connecting with people."}
            </p>
          </div>

          {error && (
            <StatusBanner type="error" message={error} />
          )}

          {notice && (
            <div
              role="status"
              className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300"
            >
              <p>{notice}</p>

              {devCodeHint && (
                <p className="mt-1 font-mono font-bold text-amber-300">
                  SMTP not configured — Dev verification code:{" "}
                  {devCodeHint}
                </p>
              )}
            </div>
          )}

          {activeTab === "register" ? (
            registerStep === "form" ? (
              <form
                onSubmit={handleSendSignupCode}
                className="space-y-3"
              >
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-300">
                    Display name
                  </label>

                  <div className="relative">
                    <UserRound className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />

                    <input
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                      placeholder="Enter your name"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-300">
                    Email address
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />

                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-300">
                      Country
                    </label>

                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />

                      <input
                        type="text"
                        list="country-suggestions"
                        required
                        autoComplete="country-name"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className={inputClass}
                        placeholder="Country"
                      />

                      <datalist id="country-suggestions">
                        {COUNTRIES.map((item) => (
                          <option key={item} value={item} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-300">
                      City
                    </label>

                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />

                      <input
                        type="text"
                        required
                        autoComplete="address-level2"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className={inputClass}
                        placeholder="Your city"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-300">
                    Password
                  </label>

                  <div className="relative">
                    <LockKeyhole className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />

                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-10`}
                      placeholder="At least 6 characters"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={14} />
                      ) : (
                        <Eye size={14} />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-[10px] leading-relaxed text-slate-500">
                  We&apos;ll send a 6-digit verification code to your
                  email before activating your account.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-pink-500 py-2.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-60"
                >
                  {loading ? "Sending code..." : "Send Verification Code"}
                  {!loading && <ArrowRight size={14} />}
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleVerifyAndRegister}
                className="space-y-3"
              >
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-300">
                    6-Digit Verification Code
                  </label>

                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />

                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      value={verificationCode}
                      onChange={(e) =>
                        setVerificationCode(
                          e.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      className={`${inputClass} font-mono tracking-[0.3em]`}
                      placeholder="123456"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || verificationCode.length !== 6}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-pink-500 py-2.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-60"
                >
                  {loading
                    ? "Verifying..."
                    : "Verify & Create Account"}
                  {!loading && <ArrowRight size={14} />}
                </button>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterStep("form");
                      setError("");
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white"
                  >
                    <ArrowLeft size={12} />
                    Edit details
                  </button>

                  <button
                    type="button"
                    disabled={loading || resendCooldown > 0}
                    onClick={handleSendSignupCode}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-violet-400 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw size={12} />
                    {resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : "Resend code"}
                  </button>
                </div>
              </form>
            )
          ) : (
            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-300">
                  Email address
                </label>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />

                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[11px] font-medium text-slate-300">
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-[10px] font-semibold text-violet-400 hover:text-violet-300"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />

                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputClass} pr-10`}
                    placeholder="Enter your password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={14} />
                    ) : (
                      <Eye size={14} />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-400">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 accent-violet-500"
                />
                Remember me
              </label>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-pink-500 py-2.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Login"}
                {!loading && <LogIn size={14} />}
              </button>

              <div className="border-t border-white/10 pt-3">
                <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Demo accounts
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      handleDemoLogin("alex@blinkmeet.app", "User123!")
                    }
                    className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800/60 px-2 py-2 text-[10px] font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                  >
                    {loading ? "Please wait..." : "Demo: Alex"}
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      handleDemoLogin("maya@blinkmeet.app", "User123!")
                    }
                    className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800/60 px-2 py-2 text-[10px] font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                  >
                    {loading ? "Please wait..." : "Demo: Maya"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </AuthLayout>
    </>
  );
}
