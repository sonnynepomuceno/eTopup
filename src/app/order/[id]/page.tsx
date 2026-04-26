import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { CURRENCY_SYMBOL } from "@/lib/constants";
import { CheckCircle, Clock, Package, CreditCard } from "lucide-react";

type Props = { params: Promise<{ id: string }> };

const statusConfig: Record<
  string,
  { label: string; color: string; step: number }
> = {
  pending_payment: { label: "Pending Payment", color: "text-amber-400", step: 0 },
  paid: { label: "Paid", color: "text-cyan-400", step: 1 },
  processing: { label: "Processing", color: "text-violet-400", step: 2 },
  fulfilled: { label: "Fulfilled", color: "text-emerald-400", step: 3 },
  failed: { label: "Failed", color: "text-red-400", step: -1 },
  refunded: { label: "Refunded", color: "text-slate-400", step: -1 },
};

export default async function OrderPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: order } = await supabase
    .from("orders")
    .select("*, products(name, diamonds), games(name)")
    .eq("id", id)
    .single();

  if (!order || order.user_id !== user.id) notFound();

  const status = statusConfig[order.status] ?? statusConfig.pending_payment;
  const steps = [
    { label: "Payment", icon: CreditCard },
    { label: "Paid", icon: CheckCircle },
    { label: "Processing", icon: Clock },
    { label: "Fulfilled", icon: Package },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-white">Order Status</h1>
      <p className="mt-1 text-sm text-slate-500">
        Order #{order.order_number}
      </p>

      {/* Status Stepper */}
      {status.step >= 0 && (
        <div className="mt-8 flex items-center justify-between">
          {steps.map((step, i) => (
            <div key={step.label} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 transition-all ${
                    i <= status.step
                      ? "border-violet-500 bg-violet-500/20 text-violet-400 shadow-lg shadow-violet-500/15"
                      : "border-[#2e3450] bg-[#1c2035] text-slate-600"
                  }`}
                >
                  <step.icon className="h-5 w-5" />
                </div>
                <span
                  className={`mt-2 text-xs font-semibold ${
                    i <= status.step
                      ? "text-white"
                      : "text-slate-600"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`mx-2 h-0.5 flex-1 rounded-full ${
                    i < status.step ? "bg-violet-500" : "bg-[#2e3450]"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Order Details Card */}
      <div className="mt-8 rounded-2xl border border-[#2e3450] bg-[#1c2035] p-6">
        <div className="mb-5 flex items-center gap-2">
          <span className={`text-lg font-bold ${status.color}`}>
            {status.label}
          </span>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Game</span>
            <span className="font-semibold text-white">
              {(order as any).games?.name ?? "N/A"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Product</span>
            <span className="font-semibold text-white">
              {(order as any).products?.name ?? "N/A"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Player ID</span>
            <span className="font-medium text-slate-300">
              {order.player_id}
              {order.server_id ? ` (${order.server_id})` : ""}
            </span>
          </div>
          <div className="border-t border-[#2e3450] pt-3">
            <div className="flex justify-between">
              <span className="text-slate-500">Base Price</span>
              <span className="text-slate-300">
                {CURRENCY_SYMBOL}
                {Number(order.base_price_php).toFixed(2)}
              </span>
            </div>
            {Number(order.points_discount_php) > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Points Discount</span>
                <span>
                  -{CURRENCY_SYMBOL}
                  {Number(order.points_discount_php).toFixed(2)}
                </span>
              </div>
            )}
            <div className="mt-2 flex justify-between text-base font-extrabold">
              <span className="text-white">Total Paid</span>
              <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                {CURRENCY_SYMBOL}
                {Number(order.final_price_php).toFixed(2)}
              </span>
            </div>
          </div>
          {order.points_earned > 0 && (
            <div className="flex justify-between text-xs text-amber-400/80">
              <span>Points Earned</span>
              <span className="font-semibold">+{order.points_earned} pts</span>
            </div>
          )}
          <div className="flex justify-between text-xs text-slate-600">
            <span>Order Date</span>
            <span>{new Date(order.created_at).toLocaleString("en-PH")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
