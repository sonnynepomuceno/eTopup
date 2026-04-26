import { createClient } from "@/lib/supabase/server";
import { CURRENCY_SYMBOL } from "@/lib/constants";
import { ShoppingBag, Users, Coins, AlertCircle } from "lucide-react";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch stats
  const [ordersRes, pendingRes, usersRes, revenueRes] = await Promise.all([
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "paid"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("final_price_php")
      .in("status", ["paid", "processing", "fulfilled"]),
  ]);

  const totalOrders = ordersRes.count ?? 0;
  const pendingFulfillment = pendingRes.count ?? 0;
  const totalUsers = usersRes.count ?? 0;
  const totalRevenue = (revenueRes.data ?? []).reduce(
    (sum, o) => sum + Number(o.final_price_php),
    0
  );

  const stats = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      color: "text-blue-500",
    },
    {
      label: "Pending Fulfillment",
      value: pendingFulfillment,
      icon: AlertCircle,
      color: "text-yellow-500",
    },
    {
      label: "Total Users",
      value: totalUsers,
      icon: Users,
      color: "text-green-500",
    },
    {
      label: "Total Revenue",
      value: `${CURRENCY_SYMBOL}${totalRevenue.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`,
      icon: Coins,
      color: "text-purple-500",
    },
  ];

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-card p-6"
          >
            <div className="flex items-center gap-3">
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">
                  {stat.value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {pendingFulfillment > 0 && (
        <div className="mt-6 rounded-lg bg-yellow-500/10 p-4 text-sm text-yellow-700 dark:text-yellow-300">
          You have {pendingFulfillment} order(s) waiting to be fulfilled.{" "}
          <a href="/admin/orders" className="font-medium underline">
            Go to Orders
          </a>
        </div>
      )}
    </div>
  );
}
