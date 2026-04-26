import {
  POINTS_PER_PESO,
  POINTS_TO_PESO_RATIO,
  MAX_POINTS_DISCOUNT_PERCENT,
} from "./constants";

export function calculatePointsEarned(amountPhp: number): number {
  return Math.floor(amountPhp * POINTS_PER_PESO);
}

export function pointsToDiscount(points: number): number {
  return points / POINTS_TO_PESO_RATIO;
}

export function discountToPoints(discountPhp: number): number {
  return Math.floor(discountPhp * POINTS_TO_PESO_RATIO);
}

export function calculateCheckout(pricePhp: number, pointsToRedeem: number) {
  const maxDiscountPhp = pricePhp * MAX_POINTS_DISCOUNT_PERCENT;
  const maxRedeemablePoints = Math.min(
    pointsToRedeem,
    discountToPoints(maxDiscountPhp)
  );
  const discount = pointsToDiscount(maxRedeemablePoints);
  const finalPrice = pricePhp - discount;

  return {
    basePrice: pricePhp,
    pointsDiscount: discount,
    pointsUsed: maxRedeemablePoints,
    finalPrice,
    pointsEarned: calculatePointsEarned(finalPrice),
  };
}
