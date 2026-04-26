import crypto from "crypto";

const PAYMONGO_BASE = "https://api.paymongo.com/v1";

function getAuthHeader(): string {
  return `Basic ${Buffer.from(process.env.PAYMONGO_SECRET_KEY + ":").toString("base64")}`;
}

export async function createCheckoutSession(params: {
  amount: number; // in centavos (PHP 50.00 = 5000)
  description: string;
  orderNumber: string;
  orderId: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const res = await fetch(`${PAYMONGO_BASE}/checkout_sessions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getAuthHeader(),
    },
    body: JSON.stringify({
      data: {
        attributes: {
          line_items: [
            {
              name: params.description,
              amount: params.amount,
              currency: "PHP",
              quantity: 1,
            },
          ],
          payment_method_types: ["gcash", "paymaya", "card", "dob"],
          success_url: params.successUrl,
          cancel_url: params.cancelUrl,
          reference_number: params.orderNumber,
          metadata: { order_id: params.orderId },
        },
      },
    }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(`PayMongo error: ${JSON.stringify(error)}`);
  }

  return res.json();
}

export function verifyWebhookSignature(
  payload: string,
  signatureHeader: string,
  webhookSecret: string
): boolean {
  const parts = signatureHeader.split(",");
  const timestamp = parts.find((p: string) => p.startsWith("t="))?.split("=")[1];
  const testSignature = parts.find((p: string) => p.startsWith("te="))?.split("=")[1];
  const liveSignature = parts.find((p: string) => p.startsWith("li="))?.split("=")[1];

  const signature = liveSignature || testSignature;
  if (!timestamp || !signature) return false;

  const signedPayload = `${timestamp}.${payload}`;
  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(signedPayload)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}
