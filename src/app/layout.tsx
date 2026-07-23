import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ToastProvider } from "@/components/toaster";
import { DbGate } from "@/components/db-gate";

export const metadata: Metadata = {
  title: "Fables & Savoir — Plateforme éducative du français au primaire tunisien",
  description: "Apprends le français avec les fables. Compréhension, grammaire, vocabulaire, conjugaison et dictées pour les élèves tunisiens du primaire.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30 text-slate-900 antialiased min-h-screen">
        <ToastProvider>
          <DbGate>{children}</DbGate>
        </ToastProvider>
      </body>
    </html>
  );
}
