import React from "react";

export function ChatLayout({
  header,
  banner,
  composer,
  children,
  sidebar,
  className = "",
}) {
  return (
    <div
      className={`flex h-[calc(100dvh-13.5rem)] min-h-[460px] max-h-[780px] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg ${
        sidebar ? "grid md:grid-cols-3" : "flex-col"
      } ${className}`}
    >
      {sidebar}

      <div className={`flex min-h-0 flex-col bg-slate-950 ${sidebar ? "md:col-span-2" : "flex-1"}`}>
        {header && (
          <div className="shrink-0 border-b border-slate-800 bg-slate-900 px-3.5 py-3 sm:px-5">
            {header}
          </div>
        )}

        {banner && (
          <div className="shrink-0 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-medium text-amber-300">
            {banner}
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-5">{children}</div>

        {composer && (
          <div className="relative shrink-0 border-t border-slate-800 bg-slate-900 p-3 sm:p-4">
            {composer}
          </div>
        )}
      </div>
    </div>
  );
}
