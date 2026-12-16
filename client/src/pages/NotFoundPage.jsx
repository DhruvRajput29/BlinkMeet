import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, ArrowLeft, Compass } from "lucide-react";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-5 py-16 text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-violet-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-2xl text-center">
        <div className="relative mb-6">
          <h1 className="select-none text-[110px] font-black leading-none tracking-tighter text-violet-500/15 sm:text-[170px]">
            404
          </h1>

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-400/20 bg-violet-500/10 text-violet-400 shadow-2xl shadow-violet-950/40 sm:h-24 sm:w-24">
              <Compass size={44} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-violet-400">
            Page not found
          </p>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Looks like you&apos;re lost!
          </h2>
          <p className="mx-auto max-w-md text-sm leading-7 text-slate-400 sm:text-base">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s
            get you back to connecting with people.
          </p>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            <Home size={17} />
            Back to Home
          </Link>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-violet-500 hover:text-white"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>
        </div>
      </div>
    </section>
  );
}

export default NotFoundPage;
