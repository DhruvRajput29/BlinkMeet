import React, { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthLayout } from "../components/layouts/AuthLayout";
import { StatusBanner } from "../components/common/StatusBanner";

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
  }

  const submitLogin = async (targetEmail, targetPassword) => {
    setLoading(true);
    setError("");
    try {
      const signedInUser = await login(targetEmail, targetPassword);
      if (signedInUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        const safeUserDest = from && !from.startsWith("/admin") ? from : "/dashboard";
        navigate(safeUserDest, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  return (
    <AuthLayout
      title="Sign In to BlinkMeet"
      subtitle="Sign in to your BlinkMeet account to continue."
      icon={LogIn}
      footer={
        <>
          New to BlinkMeet?{" "}
          <Link to="/register" className="font-semibold text-violet-400 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <StatusBanner type="error" message={error} className="mb-4" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-300">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="block text-sm font-semibold text-slate-300">Password</label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-violet-400 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-5 border-t border-slate-800 pt-5">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Quick Prototype Demo Accounts
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => submitLogin("alex@blinkmeet.app", "User123!")}
            className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            Demo: Alex
          </button>
          <button
            type="button"
            onClick={() => submitLogin("maya@blinkmeet.app", "User123!")}
            className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            Demo: Maya
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
