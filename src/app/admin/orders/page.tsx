import { createClient } from "@/lib/supabase/server";
import { CURRENCY_SYMBOL } from "@/lib/constants";
import { AdminOrderActions } from "@/components/admin/order-actions";

const statusColors: Record<string, string> = {
  pending_payment: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  paid: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  processing: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  fulfilled: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  failed: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  refunded: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
};

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*, products(name, diamonds), games(name), profiles!orders_user_id_fkey(email)")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold">Orders Management</h2>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Order
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Customer
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Product
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Player ID
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Amount
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Status
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {orders?.map((order) => (
              <tr key={order.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <div className="font-medium">{order.order_number}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString("en-PH")}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {(order as any).profiles?.email ?? "N/A"}
                </td>
                <td className="px-4 py-3">
                  {(order as any).products?.name ?? "N/A"}
                </td>
                <td className="px-4 py-3 font-mono text-xs">
                  {order.player_id}
                  {order.server_id ? ` (${order.server_id})` : ""}
                </td>
                <td className="px-4 py-3 font-medium">
                  {CURRENCY_SYMBOL}
                  {Number(order.final_price_php).toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[order.status] || ""}`}
                  >
                    {order.status.replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {(order.status === "paid" || order.status === "processing") && (
                    <AdminOrderActions orderId={order.id} />
                  )}
                </td>
              </tr>
            ))}
            {(!orders || orders.length === 0) && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
