import React from "react";
import { MapPin } from "lucide-react";

import avatar1 from "../../assets/avtar/avatar1.png";
import avatar2 from "../../assets/avtar/avatar2.png";
import avatar3 from "../../assets/avtar/avatar3.png";
import avatar4 from "../../assets/avtar/avatar4.png";
import avatar5 from "../../assets/avtar/avatar5.png";
import avatar6 from "../../assets/avtar/avatar6.png";
import avatar7 from "../../assets/avtar/avatar7.png";
import avatar8 from "../../assets/avtar/avatar8.png";
import avatar9 from "../../assets/avtar/avatar9.png";
import avatar10 from "../../assets/avtar/avatar10.png";
import avatar11 from "../../assets/avtar/avatar11.png";
import avatar12 from "../../assets/avtar/avatar12.png";
import avatar13 from "../../assets/avtar/avatar13.png";

const AVATARS = {
  "avatar1.png": avatar1,
  "avatar2.png": avatar2,
  "avatar3.png": avatar3,
  "avatar4.png": avatar4,
  "avatar5.png": avatar5,
  "avatar6.png": avatar6,
  "avatar7.png": avatar7,
  "avatar8.png": avatar8,
  "avatar9.png": avatar9,
  "avatar10.png": avatar10,
  "avatar11.png": avatar11,
  "avatar12.png": avatar12,
  "avatar13.png": avatar13,
};

export function UserProfileCard({
  person,
  subtitle,
  meta,
  actions,
  className = "",
}) {
  if (!person) return null;
  const location = [person.city, person.country].filter(Boolean).join(", ");
  const imageSrc =
    person.avatarUrl || (person.avatar ? AVATARS[person.avatar] : null);

  return (
    <div
      className={`flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 transition-colors hover:border-violet-500/40 ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={person.name || "Member"}
              className="h-11 w-11 rounded-full border border-slate-700 object-cover shadow-sm"
            />
          ) : (
            <div
              className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm"
              style={{ backgroundColor: person.avatarColor || "#53429b" }}
            >
              {person.name?.[0]?.toUpperCase() || "U"}
            </div>
          )}
          {person.online && (
            <span
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-400"
              title="Online"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-bold text-white">{person.name}</h3>
            {person.topic && person.topic !== "Any" && (
              <span className="rounded-md border border-violet-500/30 bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                {person.topic}
              </span>
            )}
          </div>

          {location && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-400">
              <MapPin className="h-3 w-3 shrink-0 text-slate-500" />
              <span className="truncate">{location}</span>
            </p>
          )}

          {subtitle && (
            <p className="mt-1 line-clamp-2 text-xs text-slate-400">{subtitle}</p>
          )}

          {meta && <p className="mt-1.5 text-[11px] text-slate-500">{meta}</p>}
        </div>
      </div>

      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
