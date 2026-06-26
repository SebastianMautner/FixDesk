export const OrderStatus = {
  RECEIVED: "RECEIVED",
  IN_REPAIR: "IN_REPAIR",
  WAITING_FOR_PARTS: "WAITING_FOR_PARTS",
  CANCELLED: "CANCELLED",
  COMPLETED: "COMPLETED",
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];