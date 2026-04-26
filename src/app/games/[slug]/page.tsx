import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { TopUpForm } from "@/components/games/topup-form";
import Image from "next/image";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: game } = await supabase
    .from("games")
    .select("name, description")
    .eq("slug", slug)
    .single();

  return {
    title: game ? `${game.name} Top Up - eTopup` : "Game Not Found",
    description: game?.description ?? "",
  };
}

export default async function GamePage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: game } = await supabase
    .from("games")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!game) notFound();

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("game_id", game.id)
    .eq("is_active", true)
    .order("sort_order");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Game Header */}
      <div className="mb-10 flex items-center gap-5">
        {game.image_url && (
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-[#2e3450] shadow-lg shadow-violet-500/10">
            <Image
              src={game.image_url}
              alt={game.name}
              fill
              className="object-cover"
            />
          </div>
        )}
        <div>
          <h1 className="text-3xl font-extrabold text-white">{game.name}</h1>
          {game.description && (
            <p className="mt-1 text-sm text-slate-500">{game.description}</p>
          )}
        </div>
      </div>

      {/* Top Up Form */}
      <TopUpForm game={game} products={products ?? []} />
    </div>
  );
}
