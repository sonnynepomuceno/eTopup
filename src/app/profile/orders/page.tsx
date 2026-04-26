import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { CURRENCY_SYMBOL } from "@/lib/constants";
import Link from "next/link";

const statusColors: Record<string, string> = {
  pending_payment: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  paid: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  processing: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  fulfilled: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  failed: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  refunded: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
};

export default async function OrderHistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?redirect=/profile/orders");

  const { data: orders } = await supabase
    .from("orders")
    .select("*, products(name, diamonds), games(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold text-foreground">Order History</h1>

      {orders && orders.length > 0 ? (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/order/${order.id}`}
              className="block rounded-lg border border-border bg-card p-5 transition-colors hover:bg-muted/50"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium">
                    {(order as any).products?.name ?? "Unknown"}
                  </div>
                  <div className="mt-0.5 text-sm text-muted-foreground">
                    {(order as any).games?.name ?? ""} &middot; Player ID:{" "}
                    {order.player_id}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {order.order_number} &middot;{" "}
                    {new Date(order.created_at).toLocaleDateString("en-PH")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">
                    {CURRENCY_SYMBOL}
                    {Number(order.final_price_php).toFixed(2)}
                  </div>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[order.status] || ""}`}
                  >
                    {order.status.replace("_", " ")}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground">
          No orders yet. Start topping up your favorite games!
        </div>
      )}
    </div>
  );
}
