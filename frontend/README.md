# Repair Shop Management Frontend

This project is the React frontend scaffold for an existing repair shop backend system developed in the Backend Systems module.

The application provides user-facing screens for managing:

- customers,
- devices,
- repair orders.

The frontend is implemented with React, TypeScript, and Vite.

## Current Milestone

This version represents the React project scaffold.

Implemented so far:

- React TypeScript project setup with Vite
- basic feature-based folder structure
- global layout component
- navigation bar
- dashboard page
- placeholder pages for customers
- placeholder pages for devices
- placeholder pages for repair orders
- frontend routing for list, detail, create, and edit views
- dummy scaffold data for detail views
- basic visual styling for layout, tables, forms, and detail cards

## Requirements

- Node.js
- npm

## Setup

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

## Build

To check whether the project builds successfully, run:

```bash
npm run build
```

## Available Frontend Routes

Dashboard page:

```text
/
```

Customer list, create, detail, and edit views:

```text
/customers
/customers/new
/customers/:id
/customers/:id/edit
```

Device list, create, detail, and edit views:

```text
/devices
/devices/new
/devices/:id
/devices/:id/edit
```

Repair order list, create, detail, and edit views:

```text
/repair-orders
/repair-orders/new
/repair-orders/:id
/repair-orders/:id/edit
```

The frontend route `/repair-orders` will later communicate with the backend API endpoint `/orders`.

## Project Structure

```text
src/
|-- app/
|   |-- router.tsx
|
|-- features/
|   |-- customers/
|   |   |-- CustomerListPage.tsx
|   |   |-- CustomerDetailPage.tsx
|   |   |-- CustomerFormPage.tsx
|   |
|   |-- devices/
|   |   |-- DeviceListPage.tsx
|   |   |-- DeviceDetailPage.tsx
|   |   |-- DeviceFormPage.tsx
|   |
|   |-- repair-orders/
|       |-- RepairOrderListPage.tsx
|       |-- RepairOrderDetailPage.tsx
|       |-- RepairOrderFormPage.tsx
|
|-- pages/
|   |-- DashboardPage.tsx
|   |-- NotFoundPage.tsx
|
|-- shared/
|   |-- components/
|       |-- Layout.tsx
|       |-- Navbar.tsx
|
|-- index.css
|-- main.tsx
```

## Technical Decisions

The scaffold uses a feature-based structure. Each main resource of the repair shop system has its own folder under `src/features`.

The application uses React Router for navigation between pages. The layout and navigation are implemented as shared components so they can be reused across all views.

At this milestone, the application uses static placeholder data. Backend integration will be added in a later milestone.

## Planned Next Steps

- add reusable table and form components
- connect list views to the backend API
- connect detail views to the backend API
- implement create, update, and delete requests
- add loading and error states
- add validation for form inputs
- improve responsive behavior
- add search and pagination

## AI Usage Statement

This scaffold and README were drafted and revised with the support of ChatGPT. The team used the tool to improve structure, wording, and technical planning. All project-specific decisions, implementation details, and final content were reviewed and approved by the team.