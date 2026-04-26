"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Game } from "@/types";
import { Plus, Loader2 } from "lucide-react";

export function AdminProductForm({ games }: { games: Game[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [gameId, setGameId] = useState(games[0]?.id ?? "");
  const [name, setName] = useState("");
  const [diamonds, setDiamonds] = useState("");
  const [price, setPrice] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameId || !name || !diamonds || !price) return;

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("products").insert({
        game_id: gameId,
        name,
        diamonds: parseInt(diamonds),
        price_php: parseFloat(price),
        sort_order: parseInt(diamonds),
      });

      if (error) {
        alert(error.message);
      } else {
        setName("");
        setDiamonds("");
        setPrice("");
        router.refresh();
      }
    } catch {
      alert("Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Game
        </label>
        <select
          value={gameId}
          onChange={(e) => setGameId(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          {games.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. 86 Diamonds"
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Diamonds
        </label>
        <input
          type="number"
          value={diamonds}
          onChange={(e) => setDiamonds(e.target.value)}
          placeholder="86"
          className="w-24 rounded-lg border border-input bg-background px-3 py-2 text-sm"
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Price (PHP)
        </label>
        <input
          type="number"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="150.00"
          className="w-28 rounded-lg border border-input bg-background px-3 py-2 text-sm"
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
        Add Product
      </button>
    </form>
  );
}
