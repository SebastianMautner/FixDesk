import { createBrowserRouter } from "react-router-dom";

import { Layout } from "../shared/components/Layout";
import { DashboardPage } from "../pages/DashboardPage";
import { NotFoundPage } from "../pages/NotFoundPage";

import { CustomerListPage } from "../features/customers/CustomerListPage";
import { CustomerDetailPage } from "../features/customers/CustomerDetailPage";
import { CustomerFormPage } from "../features/customers/CustomerFormPage";

import { DeviceListPage } from "../features/devices/DeviceListPage";
import { DeviceDetailPage } from "../features/devices/DeviceDetailPage";
import { DeviceFormPage } from "../features/devices/DeviceFormPage";

import { RepairOrderListPage } from "../features/repair-orders/RepairOrderListPage";
import { RepairOrderDetailPage } from "../features/repair-orders/RepairOrderDetailPage";
import { RepairOrderFormPage } from "../features/repair-orders/RepairOrderFormPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },

      {
        path: "customers",
        element: <CustomerListPage />,
      },
      {
        path: "customers/new",
        element: <CustomerFormPage />,
      },
      {
        path: "customers/:id",
        element: <CustomerDetailPage />,
      },
      {
        path: "customers/:id/edit",
        element: <CustomerFormPage />,
      },

      {
        path: "devices",
        element: <DeviceListPage />,
      },
      {
        path: "devices/new",
        element: <DeviceFormPage />,
      },
      {
        path: "devices/:id",
        element: <DeviceDetailPage />,
      },
      {
        path: "devices/:id/edit",
        element: <DeviceFormPage />,
      },

      {
        path: "repair-orders",
        element: <RepairOrderListPage />,
      },
      {
        path: "repair-orders/new",
        element: <RepairOrderFormPage />,
      },
      {
        path: "repair-orders/:id",
        element: <RepairOrderDetailPage />,
      },
      {
        path: "repair-orders/:id/edit",
        element: <RepairOrderFormPage />,
      },
    ],
  },
]);