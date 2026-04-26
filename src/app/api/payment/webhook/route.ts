import { createAdminClient } from "@/lib/supabase/admin";
import { verifyWebhookSignature } from "@/lib/paymongo";
import { calculatePointsEarned } from "@/lib/points";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const payload = await request.text();
    const signature = request.headers.get("paymongo-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature" },
        { status: 400 }
      );
    }

    // Verify webhook signature
    const isValid = verifyWebhookSignature(
      payload,
      signature,
      process.env.PAYMONGO_WEBHOOK_SECRET!
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    const event = JSON.parse(payload);
    const eventType = event.data?.attributes?.type;

    if (eventType !== "checkout_session.payment.paid") {
      // Acknowledge but ignore other events
      return NextResponse.json({ received: true });
    }

    const checkoutData = event.data?.attributes?.data;
    const orderId = checkoutData?.attributes?.metadata?.order_id;
    const paymentIntentId = checkoutData?.attributes?.payment_intent?.id;
    const paymentMethod =
      checkoutData?.attributes?.payment_method_used ?? "gcash";

    if (!orderId) {
      console.error("Webhook missing order_id in metadata");
      return NextResponse.json(
        { error: "Missing order_id" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // Check idempotency — don't process if already paid
    const { data: existingOrder } = await supabase
      .from("orders")
      .select("id, status, user_id, final_price_php, order_number")
      .eq("id", orderId)
      .single();

    if (!existingOrder) {
      console.error("Order not found:", orderId);
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (existingOrder.status !== "pending_payment") {
      // Already processed
      return NextResponse.json({ received: true, already_processed: true });
    }

    // Update order to paid
    await supabase
      .from("orders")
      .update({
        status: "paid",
        payment_intent_id: paymentIntentId,
        payment_method: paymentMethod,
        paid_at: new Date().toISOString(),
      })
      .eq("id", orderId);

    // Award points
    const pointsEarned = calculatePointsEarned(
      Number(existingOrder.final_price_php)
    );
    if (pointsEarned > 0) {
      await supabase.rpc("award_points", {
        p_user_id: existingOrder.user_id,
        p_order_id: orderId,
        p_amount: pointsEarned,
        p_description: `Earned from order ${existingOrder.order_number}`,
      });
    }

    return NextResponse.json({ received: true, status: "paid" });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
