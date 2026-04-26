import { createClient } from "@/lib/supabase/server";
import { GameCard } from "@/components/games/game-card";
import { APP_NAME } from "@/lib/constants";
import { Zap, Shield, Coins, Gamepad2, CreditCard, Star } from "lucide-react";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: games } = await supabase
    .from("games")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        {/* Background layers */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a1040] via-[#151825] to-[#0d1925]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(124,58,237,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_80%,rgba(6,182,212,0.1),transparent_50%)]" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300">
            <Zap className="h-4 w-4" />
            <span className="font-medium">Trusted by Filipino Gamers</span>
          </div>

          <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
            <span className="block">Instant Game</span>
            <span className="bg-gradient-to-r from-violet-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
              Top-Ups
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg text-slate-400 leading-relaxed">
            Top up your favorite games instantly. Pay with GCash, Maya, Card, or
            Bank. Fast, secure, and earn reward points on every purchase!
          </p>

          {/* CTA */}
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <a
              href="#games"
              className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-8 py-3.5 text-base font-bold text-white shadow-xl shadow-violet-500/25 transition-all hover:shadow-violet-500/40 hover:scale-105"
            >
              Browse Games
            </a>
          </div>

          {/* Trust badges */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
            <div className="flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-emerald-400" />
              Secure Payments
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-400" />
              Instant Delivery
            </div>
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 text-violet-400" />
              Earn Rewards
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-[#2e3450]/60 bg-[#191d30]/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-2 text-sm text-slate-500">Three simple steps to power up</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {/* Step 1 */}
            <div className="group flex flex-col items-center text-center rounded-2xl border border-[#2e3450] bg-[#1c2035] p-8 transition-all hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-violet-500/5 text-violet-400 ring-1 ring-violet-500/20">
                <Gamepad2 className="h-8 w-8" />
              </div>
              <div className="mb-1 text-xs font-bold uppercase tracking-widest text-violet-400">Step 1</div>
              <h3 className="text-lg font-bold text-white">Select & Top Up</h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                Choose your game and select the amount of diamonds you want.
              </p>
            </div>

            {/* Step 2 */}
            <div className="group flex flex-col items-center text-center rounded-2xl border border-[#2e3450] bg-[#1c2035] p-8 transition-all hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/5">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 text-cyan-400 ring-1 ring-cyan-500/20">
                <CreditCard className="h-8 w-8" />
              </div>
              <div className="mb-1 text-xs font-bold uppercase tracking-widest text-cyan-400">Step 2</div>
              <h3 className="text-lg font-bold text-white">Pay Securely</h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                Pay with GCash, Maya, Card, or Bank. Fast and hassle-free.
              </p>
            </div>

            {/* Step 3 */}
            <div className="group flex flex-col items-center text-center rounded-2xl border border-[#2e3450] bg-[#1c2035] p-8 transition-all hover:border-amber-500/30 hover:shadow-lg hover:shadow-amber-500/5">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 text-amber-400 ring-1 ring-amber-500/20">
                <Coins className="h-8 w-8" />
              </div>
              <div className="mb-1 text-xs font-bold uppercase tracking-widest text-amber-400">Step 3</div>
              <h3 className="text-lg font-bold text-white">Earn Points</h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                Earn reward points on every purchase and redeem them for
                discounts!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Game Catalog */}
      <section id="games" className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Available Games
              </h2>
              <p className="mt-1 text-sm text-slate-500">Choose your game and start topping up</p>
            </div>
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
              </span>
              All games available
            </div>
          </div>

          {games && games.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {games.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#2e3450] bg-[#1c2035] p-16 text-center">
              <Gamepad2 className="mx-auto h-12 w-12 text-slate-600 mb-4" />
              <p className="text-slate-500">No games available yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
