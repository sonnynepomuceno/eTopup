import { APP_NAME } from "@/lib/constants";
import { Gamepad2, Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#2e3450]/60 bg-[#151825]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400">
              <Gamepad2 className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-extrabold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              {APP_NAME}
            </span>
          </div>

          {/* Tagline */}
          <p className="flex items-center gap-1.5 text-sm text-slate-500">
            <Zap className="h-3.5 w-3.5 text-violet-400" />
            Instant game top-ups for Filipino gamers
          </p>

          {/* Links */}
          <div className="flex gap-8 text-sm">
            <a href="#" className="text-slate-500 hover:text-violet-400 transition-colors">
              Terms
            </a>
            <a href="#" className="text-slate-500 hover:text-violet-400 transition-colors">
              Privacy
            </a>
            <a href="#" className="text-slate-500 hover:text-violet-400 transition-colors">
              Contact
            </a>
          </div>

          {/* Copyright */}
          <div className="text-xs text-slate-600">
            &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
