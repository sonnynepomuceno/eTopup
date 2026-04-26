import Link from "next/link";
import Image from "next/image";
import type { Game } from "@/types";
import { ChevronRight, Sparkles } from "lucide-react";

export function GameCard({ game }: { game: Game }) {
  return (
    <Link
      href={`/games/${game.slug}`}
      className="group relative overflow-hidden rounded-2xl border border-[#2e3450] bg-[#1c2035] transition-all duration-300 hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-500/10 hover:-translate-y-1"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {game.image_url ? (
          <Image
            src={game.image_url}
            alt={game.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-violet-800/50 to-cyan-800/50">
            <span className="text-5xl font-bold text-white/30">
              {game.name.charAt(0)}
            </span>
          </div>
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1c2035] via-[#1c2035]/20 to-transparent" />

        {/* "Popular" badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-violet-500/90 px-2.5 py-1 text-[10px] font-bold text-white uppercase tracking-wider shadow-lg">
          <Sparkles className="h-3 w-3" />
          Popular
        </div>
      </div>

      {/* Content */}
      <div className="p-4 pt-2">
        <h3 className="font-bold text-white text-lg group-hover:text-violet-300 transition-colors">
          {game.name}
        </h3>
        {game.description && (
          <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {game.description}
          </p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-slate-600">Instant delivery</span>
          <span className="flex items-center gap-1 text-xs font-semibold text-violet-400 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0 -translate-x-2">
            Top Up Now <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>

      {/* Corner glow on hover */}
      <div className="absolute -top-12 -right-12 h-24 w-24 rounded-full bg-violet-500/15 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="absolute -bottom-8 -left-8 h-16 w-16 rounded-full bg-cyan-500/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    </Link>
  );
}
