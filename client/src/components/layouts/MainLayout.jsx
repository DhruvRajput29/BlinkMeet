import React from "react";
import { Navbar } from "../navigation/Navbar";
import { Footer } from "../navigation/Footer";

export function MainLayout({ children, backgroundImage }) {
  return (
    <div
      className="relative flex min-h-screen flex-col bg-slate-950 bg-cover bg-center bg-no-repeat text-slate-100"
      style={
        backgroundImage
          ? {
              backgroundImage: `linear-gradient(rgba(2, 6, 23, 0.65), rgba(2, 6, 23, 0.8)), url(${backgroundImage})`,
              backgroundAttachment: "fixed",
            }
          : undefined
      }
    >
      <Navbar />
      <main className="relative flex-1">{children}</main>
      <Footer />
    </div>
  );
}