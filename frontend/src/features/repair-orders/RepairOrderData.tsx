import { type RepairOrder } from "../../shared/types"

export const orderDummy1: RepairOrder = {
    id: 5,
    customerId: 1,
    deviceId: 1,
    status: "IN_REPAIR",
    issueNotes: "Display is broken and battery drains quickly.",
    receivedAt: "2026-06-12",
    completedAt: undefined,
    costEstimation: 180.00,
    finalCost: undefined
}

export const orderDummy2: RepairOrder = {
    id: 6,
    customerId: 2,
    deviceId: 2,
    status: "WAITING_FOR_PARTS",
    issueNotes: "Laptop battery does not charge reliably.",
    receivedAt: "2026-06-13",
    completedAt: undefined,
    costEstimation: 220.00,
    finalCost: undefined
}