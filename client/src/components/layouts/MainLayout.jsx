import React from "react";
import { Navbar } from "../navigation/Navbar";
import { Footer } from "../navigation/Footer";

export function MainLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
