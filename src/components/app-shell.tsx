"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { Avatar } from "./ui";
import { getMascotImage } from "@/lib/mascots";

type User = {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "director" | "teacher" | "student";
  avatar: string | null;
  level: string | null;
  xp: number;
  totalPoints: number;
};

const EMOJI_MAP: Record<string, string> = {
  fox: "🦊", rabbit: "🐰", bear: "🐻", cat: "🐱", dog: "🐶", bird: "🐦",
  owl: "🦉", lion: "🦁", panda: "🐼", tiger: "🐯", teacher: "👩‍🏫",
};

export function AppShell({ children, initialUser }: { children: ReactNode; initialUser: User | null }) {
  const [user, setUser] = useState<User | null>(initialUser);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setUser(data.user);
        else if (!pathname.startsWith("/login") && !pathname.startsWith("/register") && pathname !== "/") {
          router.push("/login");
        }
      })
      .catch(() => {});
  }, []);

  const navItems = user
    ? user.role === "student"
      ? [
          { href: "/dashboard", label: "Tableau de bord", icon: "🏠" },
          { href: "/fables", label: "Mes fables", icon: "📖" },
          { href: "/badges", label: "Récompenses", icon: "🏆" },
          { href: "/leaderboard", label: "Classement", icon: "🥇" },
        ]
      : [
          { href: "/dashboard", label: "Tableau de bord", icon: "🏠" },
          { href: "/teacher/fables/new", label: "+ Nouvelle fable", icon: "➕" },
        ]
    : [];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-72 bg-white border-r border-slate-200 md:min-h-screen flex-shrink-0">
        <div className="p-5 border-b border-slate-100">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl shadow-md">
              📖
            </div>
            <div>
              <div className="font-extrabold text-lg text-slate-900 leading-tight">Fables & Savoir</div>
              <div className="text-xs text-slate-500">Primaire tunisien</div>
            </div>
          </Link>
        </div>

        {user && (
          <div className="p-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <Avatar
                name={user.fullName}
                emoji={EMOJI_MAP[user.avatar || ""] || user.fullName[0]}
                image={getMascotImage(user.avatar)}
              />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm text-slate-900 truncate">{user.fullName}</div>
                <div className="text-xs text-slate-500 capitalize">{user.role === "student" ? "Élève" : user.role === "teacher" ? "Enseignant" : user.role === "director" ? "Directeur" : "Administrateur"}</div>
                {user.role === "student" && (
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-amber-500 text-xs">⭐</span>
                    <span className="text-xs font-semibold text-slate-700">{user.xp} XP</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <nav className="p-3 space-y-1 flex md:block overflow-x-auto md:overflow-x-visible">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap ${
                  active
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {user && (
          <div className="p-3 mt-auto md:mt-6">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
            >
              <span>🚪</span>
              Se déconnecter
            </button>
          </div>
        )}
      </aside>

      <main className="flex-1 min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
