import React, { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound } from "lucide-react";
import { apiRequest } from "../lib/api";
import { AuthLayout } from "../components/layouts/AuthLayout";
import { StatusBanner } from "../components/common/StatusBanner";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [demoCode, setDemoCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(res.message);
      if (res.demoResetCode) {
        setDemoCode(res.demoResetCode);
      }
      setStep(2);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await apiRequest("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email, code, newPassword }),
      });
      setMessage(res.message);
      setStep(3);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthLayout
      title="Password Recovery"
      subtitle="Request a verification code to reset your BlinkMeet password."
      icon={KeyRound}
      footer={
        <>
          Remember your password?{" "}
          <Link to="/login" className="font-semibold text-violet-400 hover:underline">
            Back to Sign In
          </Link>
        </>
      }
    >
      <StatusBanner type="error" message={error} className="mb-4" />
      <StatusBanner
        type="success"
        message={
          message ? (
            <>
              <div>{message}</div>
              {demoCode && (
                <div className="mt-1 font-mono font-bold">Prototype Reset Code: {demoCode}</div>
              )}
            </>
          ) : (
            ""
          )
        }
        className="mb-4"
      />

      {step === 1 && (
        <form onSubmit={handleRequestCode} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-300">
              Account Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="you@example.com"
            />
          </div>
          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
          >
            Send Reset Code
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-300">Reset Code</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="6-digit code"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-300">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="At least 6 characters"
            />
          </div>
          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
          >
            Update Password
          </button>
        </form>
      )}

      {step === 3 && (
        <Link
          to="/login"
          className="block w-full rounded-xl bg-brand-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-brand-500"
        >
          Return to Login
        </Link>
      )}
    </AuthLayout>
  );
}
