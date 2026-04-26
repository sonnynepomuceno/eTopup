import { createClient } from "@/lib/supabase/server";
import { createCheckoutSession } from "@/lib/paymongo";
import { calculateCheckout } from "@/lib/points";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { productId, gameId, playerId, serverId, usePoints } = body;

    if (!productId || !gameId || !playerId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Fetch product
    const { data: product } = await supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .eq("is_active", true)
      .single();

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // Fetch user profile for points
    const { data: profile } = await supabase
      .from("profiles")
      .select("points_balance")
      .eq("id", user.id)
      .single();

    const pointsBalance = profile?.points_balance ?? 0;
    const checkout = calculateCheckout(
      Number(product.price_php),
      usePoints ? pointsBalance : 0
    );

    // Validate player ID format
    const { data: game } = await supabase
      .from("games")
      .select("player_id_format, server_id_required")
      .eq("id", gameId)
      .single();

    if (game?.player_id_format) {
      const regex = new RegExp(game.player_id_format);
      if (!regex.test(playerId)) {
        return NextResponse.json(
          { error: "Invalid Player ID format" },
          { status: 400 }
        );
      }
    }

    if (game?.server_id_required && !serverId) {
      return NextResponse.json(
        { error: "Server ID is required" },
        { status: 400 }
      );
    }

    // Create order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        product_id: productId,
        game_id: gameId,
        player_id: playerId,
        server_id: serverId || null,
        base_price_php: checkout.basePrice,
        points_discount_php: checkout.pointsDiscount,
        final_price_php: checkout.finalPrice,
        points_earned: checkout.pointsEarned,
        points_redeemed: checkout.pointsUsed,
        status: "pending_payment",
      })
      .select()
      .single();

    if (orderError || !order) {
      console.error("Order creation error:", orderError);
      return NextResponse.json(
        { error: "Failed to create order" },
        { status: 500 }
      );
    }

    // Redeem points if applicable
    if (checkout.pointsUsed > 0) {
      const { error: rpcError } = await supabase.rpc("redeem_points", {
        p_user_id: user.id,
        p_order_id: order.id,
        p_amount: checkout.pointsUsed,
        p_description: `Redeemed on order ${order.order_number}`,
      });

      if (rpcError) {
        console.error("Points redemption error:", rpcError);
        // Delete the order if points redemption fails
        await supabase.from("orders").delete().eq("id", order.id);
        return NextResponse.json(
          { error: "Failed to redeem points" },
          { status: 500 }
        );
      }
    }

    // Create PayMongo checkout session
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const session = await createCheckoutSession({
      amount: Math.round(checkout.finalPrice * 100), // convert to centavos
      description: `${product.name} - Mobile Legends`,
      orderNumber: order.order_number,
      orderId: order.id,
      successUrl: `${appUrl}/order/${order.id}?status=success`,
      cancelUrl: `${appUrl}/games/${body.gameSlug || "mobile-legends"}?status=cancelled`,
    });

    // Update order with payment session ID
    await supabase
      .from("orders")
      .update({
        payment_session_id: session.data.id,
      })
      .eq("id", order.id);

    return NextResponse.json({
      checkoutUrl: session.data.attributes.checkout_url,
      orderId: order.id,
    });
  } catch (error) {
    console.error("Payment creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
