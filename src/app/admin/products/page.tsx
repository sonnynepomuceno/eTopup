import { createClient } from "@/lib/supabase/server";
import { CURRENCY_SYMBOL } from "@/lib/constants";
import { AdminProductForm } from "@/components/admin/product-form";

export default async function AdminProductsPage() {
  const supabase = await createClient();

  const { data: games } = await supabase
    .from("games")
    .select("*")
    .order("sort_order");

  const { data: products } = await supabase
    .from("products")
    .select("*, games(name)")
    .order("sort_order");

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Products Management</h2>
      </div>

      {/* Add Product Form */}
      <div className="mb-8 rounded-xl border border-border bg-card p-6">
        <h3 className="mb-4 font-medium">Add New Product</h3>
        <AdminProductForm games={games ?? []} />
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Game
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Product
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Diamonds
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Price
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {products?.map((product) => (
              <tr
                key={product.id}
                className="border-b border-border last:border-0"
              >
                <td className="px-4 py-3 text-muted-foreground">
                  {(product as any).games?.name ?? "N/A"}
                </td>
                <td className="px-4 py-3 font-medium">{product.name}</td>
                <td className="px-4 py-3">{product.diamonds}</td>
                <td className="px-4 py-3">
                  {CURRENCY_SYMBOL}
                  {Number(product.price_php).toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      product.is_active
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                    }`}
                  >
                    {product.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))}
            {(!products || products.length === 0) && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No products yet. Add one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
