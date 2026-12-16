import React from "react";

export function PublicLayout({
  kicker,
  title,
  description,
  maxWidth = "max-w-4xl",
  children,
}) {
  return (
    <div className={`mx-auto w-full ${maxWidth} px-4 py-10 sm:px-6 sm:py-12`}>
      {(kicker || title || description) && (
        <header className="mb-8 border-b border-slate-800/80 pb-6">
          {kicker && (
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
              {kicker}
            </span>
          )}
          {title && (
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {title}
            </h1>
          )}
          {description && (
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              {description}
            </p>
          )}
        </header>
      )}
      {children}
    </div>
  );
}
