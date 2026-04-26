"use client";

import Link from "next/link";
import { useUser } from "@/hooks/use-user";
import { createClient } from "@/lib/supabase/client";
import { APP_NAME } from "@/lib/constants";
import { Menu, X, User, LogOut, Shield, Coins, Gamepad2 } from "lucide-react";
import { useState } from "react";

export function Header() {
  const { user, profile, loading } = useUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#2e3450]/60 bg-[#191d30]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-lg shadow-violet-500/25 transition-all group-hover:shadow-violet-500/40 group-hover:scale-105">
            <Gamepad2 className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold bg-gradient-to-r from-violet-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent tracking-tight">
            {APP_NAME}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-3 md:flex">
          {!loading && user && profile ? (
            <>
              <div className="flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3.5 py-1.5 text-sm text-amber-300">
                <Coins className="h-4 w-4" />
                <span className="font-bold">{profile.points_balance} pts</span>
              </div>

              {profile.role === "admin" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-400 transition-all hover:text-violet-300 hover:bg-violet-500/10"
                >
                  <Shield className="h-4 w-4" />
                  Admin
                </Link>
              )}

              <Link
                href="/profile"
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-400 transition-all hover:text-cyan-300 hover:bg-cyan-500/10"
              >
                <User className="h-4 w-4" />
                Profile
              </Link>

              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-400 transition-all hover:text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </>
          ) : !loading ? (
            <Link
              href="/login"
              className="rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition-all hover:shadow-violet-500/40 hover:scale-105"
            >
              Sign In
            </Link>
          ) : null}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-slate-400 hover:text-white transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-[#2e3450]/60 bg-[#191d30] px-4 py-4 md:hidden">
          {!loading && user && profile ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1.5 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-2.5 text-sm text-amber-300">
                <Coins className="h-4 w-4" />
                <span className="font-bold">
                  {profile.points_balance} points
                </span>
              </div>
              {profile.role === "admin" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:text-violet-300 hover:bg-violet-500/10"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Shield className="h-4 w-4" />
                  Admin Dashboard
                </Link>
              )}
              <Link
                href="/profile"
                className="flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-4 w-4" />
                Profile
              </Link>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm text-left text-slate-400 hover:text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : !loading ? (
            <Link
              href="/login"
              className="block rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2.5 text-center text-sm font-bold text-white"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sign In
            </Link>
          ) : null}
        </div>
      )}
    </header>
  );
}
