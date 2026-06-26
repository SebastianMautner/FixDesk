import { OrderStatus, type OrderStatus as OrderStatusType } from "../types";

const statusLabels: Record<OrderStatusType, string> = {
  [OrderStatus.RECEIVED]: "RECEIVED",
  [OrderStatus.IN_REPAIR]: "IN_REPAIR",
  [OrderStatus.WAITING_FOR_PARTS]: "WAITING_FOR_PARTS",
  [OrderStatus.CANCELLED]: "CANCELLED",
  [OrderStatus.COMPLETED]: "COMPLETED",
};

/**
 * Renders a reusable visual badge for repair order status values.
 */
export function StatusBadge({ status }: { status: OrderStatusType }) {
  return <span className="status-badge">{statusLabels[status]}</span>;
}