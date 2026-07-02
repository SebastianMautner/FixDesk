import { OrderStatus, type OrderStatus as OrderStatusType } from "../types";

const statusLabels: Record<OrderStatusType, string> = {
  [OrderStatus.RECEIVED]: "RECEIVED",
  [OrderStatus.IN_REPAIR]: "IN_REPAIR",
  [OrderStatus.WAITING_FOR_PARTS]: "WAITING_FOR_PARTS",
  [OrderStatus.CANCELLED]: "CANCELLED",
  [OrderStatus.COMPLETED]: "COMPLETED",
};

const statusToneClassNames: Record<OrderStatusType, string> = {
  [OrderStatus.RECEIVED]: "status-badge--received",
  [OrderStatus.IN_REPAIR]: "status-badge--in-repair",
  [OrderStatus.WAITING_FOR_PARTS]: "status-badge--waiting-for-parts",
  [OrderStatus.CANCELLED]: "status-badge--cancelled",
  [OrderStatus.COMPLETED]: "status-badge--completed",
};

/**
 * Renders a reusable visual badge for repair order status values.
 * The status-specific class names keep the color scheme consistent across all
 * repair order tables, detail pages, and dashboard previews.
 */
export function StatusBadge({ status }: { status: OrderStatusType }) {
  return (
    <span className={`status-badge ${statusToneClassNames[status]}`}>
      {statusLabels[status]}
    </span>
  );
}