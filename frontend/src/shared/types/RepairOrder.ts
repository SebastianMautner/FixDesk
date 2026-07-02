import type { OrderStatus } from "./OrderStatus";

export type RepairOrder = {
  id: number;
  issueNotes: string;
  receivedAt: string;
  completedAt?: string;
  completion?: string;
  costEstimation: number;
  finalCost?: number;
  status: OrderStatus;
  customerId: number;
  deviceId: number;
};