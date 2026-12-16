import React, { useState } from "react";
import { Flag, Ban, SkipForward, PhoneOff, Smile, Send } from "lucide-react";

const EMOJIS = ["👋", "😄", "🔥", "🎉", "❤️", "👍", "😂", "✨"];

export function ChatHeaderActions({
  showSafetyActions = false,
  canEnd = false,
  onReport,
  onBlock,
  onNext,
  onEnd,
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {showSafetyActions && (
        <>
          <button
            type="button"
            onClick={onReport}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-amber-500/15 hover:text-amber-300"
          >
            <Flag className="h-3.5 w-3.5" />
            <span className="hidden xs:inline sm:inline">Report</span>
          </button>
          <button
            type="button"
            onClick={onBlock}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-rose-500/15 hover:text-rose-300"
          >
            <Ban className="h-3.5 w-3.5" />
            <span className="hidden xs:inline sm:inline">Block</span>
          </button>
        </>
      )}

      {onNext && (
        <button
          type="button"
          onClick={onNext}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-500"
        >
          <SkipForward className="h-3.5 w-3.5" />
          Next
        </button>
      )}

      {canEnd && onEnd && (
        <button
          type="button"
          onClick={onEnd}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500"
        >
          <PhoneOff className="h-3.5 w-3.5" />
          End
        </button>
      )}
    </div>
  );
}

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  placeholder = "Type a message...",
  disabled = false,
  enableEmojis = true,
}) {
  const [showEmojis, setShowEmojis] = useState(false);

  const handleSend = (e) => {
    e.preventDefault();
    setShowEmojis(false);
    onSubmit(e);
  };

  return (
    <div className="relative">
      {enableEmojis && showEmojis && (
        <div className="absolute bottom-14 left-0 z-20 flex flex-wrap gap-1.5 rounded-xl border border-slate-700 bg-slate-800 p-2 shadow-lg">
          {EMOJIS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => onChange(`${value}${em}`)}
              className="cursor-pointer rounded p-1 text-lg hover:bg-slate-700"
            >
              {em}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSend} className="flex items-center gap-2">
        {enableEmojis && (
          <button
            type="button"
            onClick={() => setShowEmojis((prev) => !prev)}
            className="shrink-0 cursor-pointer rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-slate-300 transition hover:bg-slate-700"
            aria-label="Emoji picker"
          >
            <Smile className="h-5 w-5" />
          </button>
        )}

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={disabled}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-60 sm:px-4"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
