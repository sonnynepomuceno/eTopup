"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/use-user";
import { calculateCheckout } from "@/lib/points";
import { CURRENCY_SYMBOL } from "@/lib/constants";
import type { Game, Product } from "@/types";
import { Diamond, Loader2, Sparkles, ShieldCheck } from "lucide-react";

interface TopUpFormProps {
  game: Game;
  products: Product[];
}

export function TopUpForm({ game, products }: TopUpFormProps) {
  const { user, profile, loading: authLoading } = useUser();
  const router = useRouter();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [playerId, setPlayerId] = useState("");
  const [serverId, setServerId] = useState("");
  const [usePoints, setUsePoints] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pointsBalance = profile?.points_balance ?? 0;
  const checkout = selectedProduct
    ? calculateCheckout(
        Number(selectedProduct.price_php),
        usePoints ? pointsBalance : 0
      )
    : null;

  const validatePlayerId = () => {
    if (!game.player_id_format) return true;
    return new RegExp(game.player_id_format).test(playerId);
  };

  const handleSubmit = async () => {
    if (!user) {
      router.push(`/login?redirect=/games/${game.slug}`);
      return;
    }

    if (!selectedProduct || !playerId) {
      setError("Please select a product and enter your Player ID.");
      return;
    }

    if (!validatePlayerId()) {
      setError("Invalid Player ID format. Please check and try again.");
      return;
    }

    if (game.server_id_required && !serverId) {
      setError("Please enter your Server ID.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          gameId: game.id,
          playerId,
          serverId: game.server_id_required ? serverId : null,
          usePoints,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      // Redirect to PayMongo checkout
      window.location.href = data.checkoutUrl;
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Step 1: Select Denomination */}
      <div>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/20 text-sm font-bold text-violet-400 ring-1 ring-violet-500/25">
            1
          </div>
          <h2 className="text-lg font-bold text-white">Select Amount</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <button
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className={`relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 ${
                selectedProduct?.id === product.id
                  ? "border-violet-500 bg-violet-500/10 shadow-lg shadow-violet-500/15 pulse-selected"
                  : "border-[#2e3450] bg-[#1c2035] hover:border-violet-500/40 hover:bg-[#232845]"
              }`}
            >
              <Diamond
                className={`h-6 w-6 ${
                  selectedProduct?.id === product.id
                    ? "text-violet-400"
                    : "text-cyan-400/60"
                }`}
              />
              <span className="text-sm font-bold text-white">
                {product.name}
              </span>
              <span className={`text-lg font-extrabold ${
                selectedProduct?.id === product.id ? "text-violet-400" : "text-slate-300"
              }`}>
                {CURRENCY_SYMBOL}
                {Number(product.price_php).toFixed(0)}
              </span>
              {selectedProduct?.id === product.id && (
                <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-500 text-white">
                  <Sparkles className="h-3 w-3" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: Enter Player ID */}
      <div>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-sm font-bold text-cyan-400 ring-1 ring-cyan-500/25">
            2
          </div>
          <h2 className="text-lg font-bold text-white">
            Enter {game.player_id_label}
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-300">
              {game.player_id_label}
            </label>
            <input
              type="text"
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              placeholder="e.g. 123456789"
              className="w-full rounded-xl border border-[#2e3450] bg-[#1c2035] px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
            />
          </div>
          {game.server_id_required && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Server ID
              </label>
              <input
                type="text"
                value={serverId}
                onChange={(e) => setServerId(e.target.value)}
                placeholder="e.g. 1234"
                className="w-full rounded-xl border border-[#2e3450] bg-[#1c2035] px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
              />
            </div>
          )}
        </div>
      </div>

      {/* Step 3: Points Redemption + Summary */}
      {selectedProduct && checkout && (
        <div>
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-sm font-bold text-amber-400 ring-1 ring-amber-500/25">
              3
            </div>
            <h2 className="text-lg font-bold text-white">Order Summary</h2>
          </div>
          <div className="rounded-2xl border border-[#2e3450] bg-[#1c2035] p-6">
            {/* Points toggle */}
            {user && pointsBalance > 0 && (
              <label className="mb-5 flex cursor-pointer items-center gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3.5 transition-colors hover:bg-amber-400/10">
                <input
                  type="checkbox"
                  checked={usePoints}
                  onChange={(e) => setUsePoints(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 accent-violet-500"
                />
                <span className="text-sm text-amber-300 font-medium">
                  Use {pointsBalance} points ({CURRENCY_SYMBOL}
                  {(pointsBalance / 100).toFixed(2)} discount)
                </span>
              </label>
            )}

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Product</span>
                <span className="font-semibold text-white">{selectedProduct.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Base Price</span>
                <span className="text-slate-300">
                  {CURRENCY_SYMBOL}
                  {checkout.basePrice.toFixed(2)}
                </span>
              </div>
              {checkout.pointsDiscount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Points Discount ({checkout.pointsUsed} pts)</span>
                  <span>
                    -{CURRENCY_SYMBOL}
                    {checkout.pointsDiscount.toFixed(2)}
                  </span>
                </div>
              )}
              <div className="border-t border-[#2e3450] pt-3">
                <div className="flex justify-between text-base font-extrabold">
                  <span className="text-white">Total</span>
                  <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                    {CURRENCY_SYMBOL}
                    {checkout.finalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between text-xs text-amber-400/80">
                <span>Points you will earn</span>
                <span className="font-semibold">+{checkout.pointsEarned} pts</span>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting || authLoading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-base font-bold text-white shadow-xl shadow-violet-500/20 transition-all hover:shadow-violet-500/35 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : !user ? (
                "Sign in to Continue"
              ) : (
                <>
                  <ShieldCheck className="h-5 w-5" />
                  Proceed to Payment — {CURRENCY_SYMBOL}{checkout.finalPrice.toFixed(2)}
                </>
              )}
            </button>

            {/* Trust line */}
            <p className="mt-3 text-center text-xs text-slate-600">
              Secured by PayMongo. GCash, Maya, Card & Bank accepted.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
