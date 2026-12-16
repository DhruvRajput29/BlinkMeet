import React from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

const STYLES = {
  success: {
    box: "bg-emerald-500/10 border-emerald-500/30 text-emerald-300",
    icon: CheckCircle2,
  },
  error: {
    box: "bg-rose-500/10 border-rose-500/30 text-rose-300",
    icon: AlertCircle,
  },
  warning: {
    box: "bg-amber-500/10 border-amber-500/30 text-amber-300",
    icon: AlertTriangle,
  },
  info: {
    box: "bg-violet-500/10 border-violet-500/30 text-violet-200",
    icon: Info,
  },
};

export function StatusBanner({ type = "info", message, className = "" }) {
  if (!message) return null;
  const variant = STYLES[type] || STYLES.info;
  const Icon = variant.icon;

  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${variant.box} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">{message}</div>
    </div>
  );
}
