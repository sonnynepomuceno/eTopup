// These types mirror the Supabase database schema.
// Replace with auto-generated types later using:
// npx supabase gen types typescript --project-id <your-id> > src/types/database.ts

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "fulfilled"
  | "failed"
  | "refunded";

export type FulfillmentMethod = "manual" | "api_unipin" | "api_smile";

export type PointsTxType = "earned" | "redeemed" | "expired" | "adjustment";

export type UserRole = "customer" | "admin";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  points_balance: number;
  created_at: string;
  updated_at: string;
}

export interface Game {
  id: string;
  slug: string;
  name: string;
  image_url: string | null;
  description: string | null;
  player_id_label: string;
  player_id_format: string | null;
  server_id_required: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  game_id: string;
  name: string;
  description: string | null;
  diamonds: number;
  price_php: number;
  cost_php: number | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  product_id: string;
  game_id: string;
  player_id: string;
  server_id: string | null;
  player_nickname: string | null;
  base_price_php: number;
  points_discount_php: number;
  final_price_php: number;
  payment_provider: string;
  payment_session_id: string | null;
  payment_intent_id: string | null;
  payment_method: string | null;
  paid_at: string | null;
  status: OrderStatus;
  fulfillment_method: FulfillmentMethod;
  fulfillment_ref: string | null;
  fulfilled_at: string | null;
  fulfilled_by: string | null;
  points_earned: number;
  points_redeemed: number;
  created_at: string;
  updated_at: string;
}

export interface PointsTransaction {
  id: string;
  user_id: string;
  order_id: string | null;
  type: PointsTxType;
  amount: number;
  balance_after: number;
  description: string | null;
  created_at: string;
}
