import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { CURRENCY_SYMBOL } from "@/lib/constants";
import { pointsToDiscount } from "@/lib/points";
import Link from "next/link";
import { Coins, ShoppingBag, ChevronRight, Trophy, Sparkles } from "lucide-react";

const statusColors: Record<string, string> = {
  pending_payment: "border-amber-500/25 bg-amber-500/10 text-amber-400",
  paid: "border-cyan-500/25 bg-cyan-500/10 text-cyan-400",
  processing: "border-violet-500/25 bg-violet-500/10 text-violet-400",
  fulfilled: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
  failed: "border-red-500/25 bg-red-500/10 text-red-400",
  refunded: "border-slate-500/25 bg-slate-500/10 text-slate-400",
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/profile");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: recentOrders } = await supabase
    .from("orders")
    .select("*, products(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const { data: pointsHistory } = await supabase
    .from("points_transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const discountValue = profile
    ? pointsToDiscount(profile.points_balance)
    : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* User Info */}
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 ring-1 ring-violet-500/25">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt=""
              className="h-16 w-16 rounded-2xl object-cover"
            />
          ) : (
            <span className="text-2xl font-bold text-violet-400">
              {(profile?.full_name || user.email || "?").charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-white">
            {profile?.full_name || user.email}
          </h1>
          <p className="text-sm text-slate-500">{user.email}</p>
        </div>
      </div>

      {/* Points Card */}
      <div className="mb-10 relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-600 p-6 text-white shadow-xl shadow-violet-500/20">
        {/* Decorative circles */}
        <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-white/10 blur-2xl" />

        <div className="relative">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-300" />
            <span className="text-sm font-semibold text-white/80">Reward Points</span>
          </div>
          <div className="mt-3 text-5xl font-extrabold tracking-tight">
            {profile?.points_balance ?? 0}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-sm text-white/70">
            <Sparkles className="h-3.5 w-3.5" />
            Worth {CURRENCY_SYMBOL}
            {discountValue.toFixed(2)} in discounts
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent Orders */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-violet-400" />
              Recent Orders
            </h2>
            <Link
              href="/profile/orders"
              className="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
            >
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {recentOrders && recentOrders.length > 0 ? (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/order/${order.id}`}
                  className="block rounded-xl border border-[#2e3450] bg-[#1c2035] p-4 transition-all hover:border-violet-500/30 hover:bg-[#232845]"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-semibold text-white">
                        {(order as any).products?.name ?? "Unknown"}
                      </span>
                      <p className="text-xs text-slate-600">
                        {order.order_number}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-300">
                        {CURRENCY_SYMBOL}
                        {Number(order.final_price_php).toFixed(2)}
                      </span>
                      <div className="mt-1">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusColors[order.status] || ""}`}
                        >
                          {order.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#2e3450] bg-[#1c2035] p-10 text-center text-sm text-slate-600">
              No orders yet. Start topping up!
            </div>
          )}
        </div>

        {/* Points History */}
        <div>
          <h2 className="mb-4 text-lg font-bold text-white flex items-center gap-2">
            <Coins className="h-5 w-5 text-amber-400" />
            Points History
          </h2>
          {pointsHistory && pointsHistory.length > 0 ? (
            <div className="space-y-3">
              {pointsHistory.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-xl border border-[#2e3450] bg-[#1c2035] p-4"
                >
                  <div>
                    <span className="text-sm font-semibold capitalize text-white">
                      {tx.type}
                    </span>
                    {tx.description && (
                      <p className="text-xs text-slate-600">
                        {tx.description}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      tx.amount > 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {tx.amount > 0 ? "+" : ""}
                    {tx.amount} pts
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#2e3450] bg-[#1c2035] p-10 text-center text-sm text-slate-600">
              No points activity yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
