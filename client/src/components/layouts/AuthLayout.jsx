
import React from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Users } from "lucide-react";
import loginPageBg from "../../assets/login_page_bg.jpg";
const members = [
  ["A", "bg-pink-500"],
  ["M", "bg-amber-600"],
  ["J", "bg-violet-500"],
  ["S", "bg-sky-500"],
  ["R", "bg-emerald-600"],
  ["E", "bg-rose-500"],
  ["D", "bg-indigo-500"],
  ["L", "bg-orange-500"],
];

export function AuthLayout({
  activeTab,
  onTabChange,
  onGoogleClick,
  children,
}) {
  return (
    <main
      className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-slate-900 bg-cover bg-center px-4 py-8 sm:px-6"
      style={{
  backgroundImage: `linear-gradient(rgba(9,18,32,.42),rgba(9,18,32,.55)), url(${loginPageBg})`,
}}
    >
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[1fr_390px] lg:gap-16">

        {/* Left section */}
        <section className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <Link
            to="/"
            className="mb-7 inline-flex items-center gap-2 text-xl font-extrabold text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600">
              <MessageSquare size={19} />
            </span>
            Blink<span className="text-violet-300">Meet</span>
          </Link>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            Free Online Chat
          </h1>

          <p className="mt-3 text-sm font-medium text-white/85 sm:text-base">
            Meet New Friends, Free Dating, Chat Rooms
          </p>

          <button
            type="button"
            onClick={onGoogleClick}
            className="mt-6 inline-flex items-center gap-3 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-lg transition hover:bg-slate-100"
          >
            <svg viewBox="0 0 48 48" className="h-5 w-5">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.25 5.47-4.73 7.16l7.3 5.66c4.26-3.93 7.5-9.75 7.5-17.29Z" />
              <path fill="#FBBC05" d="M10.54 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.89.93 7.57 2.56 10.78l7.98-6.19Z" />
              <path fill="#34A853" d="M24 48c6.47 0 11.9-2.13 15.86-5.81l-7.3-5.66c-2.03 1.36-4.63 2.17-8.56 2.17-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
            </svg>
            Continue with Google
          </button>

          <div className="mt-10 hidden max-w-xl flex-wrap gap-3 lg:flex">
            {members.map(([initial, color], index) => (
              <div
                key={index}
                className={`flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-white/30 ${color} text-xl font-bold text-white shadow-lg`}
              >
                {initial}
              </div>
            ))}
          </div>

          <p className="mt-5 hidden items-center gap-2 text-sm text-white/80 lg:flex">
            <Users size={16} />
            Meet and connect with people around the world
          </p>
        </section>

        {/* Right authentication panel */}
        <section className="mx-auto w-full max-w-[390px]">
          <div className="mb-2 grid grid-cols-2 rounded-xl bg-slate-950/75 p-1.5 shadow-xl backdrop-blur-md">
            <button
              type="button"
              onClick={() => onTabChange("register")}
              className={`rounded-lg px-4 py-3 text-sm font-bold transition ${
                activeTab === "register"
                  ? "bg-slate-950 text-pink-400 shadow-md"
                  : "text-white/65 hover:text-white"
              }`}
            >
              Sign Up
            </button>

            <button
              type="button"
              onClick={() => onTabChange("login")}
              className={`rounded-lg px-4 py-3 text-sm font-bold transition ${
                activeTab === "login"
                  ? "bg-slate-950 text-pink-400 shadow-md"
                  : "text-white/65 hover:text-white"
              }`}
            >
              Login
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#171717]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
            {children}

            <div className="mt-4 border-t border-white/10 pt-4 text-center text-[10px] text-slate-500">
              Your information is protected and secure.
            </div>
          </div>
        </section>

        {/* Mobile member placeholders */}
        <div className="flex flex-wrap justify-center gap-3 lg:hidden">
          {members.slice(0, 6).map(([initial, color], index) => (
            <div
              key={index}
              className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/30 ${color} text-sm font-bold text-white`}
            >
              {initial}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
