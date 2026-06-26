# Repair Shop Management Frontend

This project is the React frontend prototype for an existing repair shop backend system developed in the Backend Systems module.

The application provides user-facing screens for managing:

* customers,
* devices,
* repair orders.

The frontend is implemented with React, TypeScript, Vite, and React Router.

## Current Milestone

This version represents the prototype milestone with reusable UI components and static scaffold data.

Implemented so far:

* React TypeScript project setup with Vite
* feature-based folder structure
* global layout component
* navigation bar
* dashboard page
* custom 404 page
* frontend routing for list, detail, create, and edit views
* customer pages
* device pages
* repair order pages
* reusable page header component
* reusable data table component
* reusable search input component
* reusable loading, error, and empty state components
* static scaffold data for list and detail views
* basic visual styling for layout, dashboard cards, tables, forms, detail cards, and state components

## Requirements

* Node.js
* npm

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

This command should pass before changes are committed or merged.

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

Fallback route:

```text
*
```

Unknown routes display the custom 404 page.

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
|       |-- DataTable.tsx
|       |-- EmptyState.tsx
|       |-- ErrorState.tsx
|       |-- Layout.tsx
|       |-- LoadingState.tsx
|       |-- Navbar.tsx
|       |-- PageHeader.tsx
|       |-- SearchInput.tsx
|
|-- index.css
|-- main.tsx
```

## Shared Components

The frontend includes reusable shared components under `src/shared/components`.

### Layout and Navigation

`Layout.tsx` provides the shared application shell.

`Navbar.tsx` provides the main navigation between dashboard, customer, device, and repair order pages.

### PageHeader

`PageHeader.tsx` provides a reusable page header for list and form pages.

It supports:

* title,
* optional description,
* optional action link.

It is used on customer, device, and repair order pages to reduce repeated header markup.

### DataTable

`DataTable.tsx` provides a reusable table structure for list pages.

It supports:

* configurable table headers,
* row rendering,
* stable row keys,
* custom cell content such as React Router links.

It is used on the customer, device, and repair order list pages.

### SearchInput

`SearchInput.tsx` provides a reusable accessible search field for overview and list pages.

It supports:

* visible label text,
* placeholder text,
* controlled input value,
* change handler.

It is used on the customer, device, and repair order list pages.

### State Components

The project includes reusable state components for future backend integration:

* `LoadingState.tsx`
* `ErrorState.tsx`
* `EmptyState.tsx`

These components follow the FixDesk visual style and can be reused across resource pages.

`LoadingState` includes a small gear-based loading animation fitting the repair shop theme.

`EmptyState` is used as an example on the customer list page.

`LoadingState` is prepared as an example on the dashboard page for future async dashboard data.

## Static Data Limitation

At this milestone, the application still uses static scaffold data directly inside frontend pages.

This means:

* list pages do not fetch data from the backend yet,
* detail pages show placeholder records,
* create and edit forms are visual scaffolds only,
* form submissions do not currently send data to the backend,
* search and filter controls only work against local static scaffold data,
* search and filter controls are not connected to backend queries yet.

The current goal is to provide the frontend structure, routing, styling, and reusable UI components before backend integration.

## Backend Integration Plan

Backend integration is planned for a later milestone.

Planned integration work includes:

* connect customer list and detail views to the backend API,
* connect device list and detail views to the backend API,
* connect repair order list and detail views to the backend API,
* implement create, update, and delete requests,
* replace static scaffold data with API responses,
* use `LoadingState` while requests are in progress,
* use `ErrorState` when API requests fail,
* use `EmptyState` when API responses contain no records,
* connect `SearchInput` to real backend search or filtering behavior,
* connect repair order status filtering to real data,
* add form validation,
* add pagination where needed.

## Technical Decisions

The scaffold uses a feature-based structure. Each main resource of the repair shop system has its own folder under `src/features`.

The application uses React Router for navigation between pages. The layout, navigation, page headers, data tables, search inputs, and state components are implemented as shared components so they can be reused across all views.

The current component structure keeps the frontend simple while preparing the project for future API integration.

At this milestone, the application uses static placeholder data. Backend integration will be added in a later milestone.

## Planned Next Steps

* connect list views to the backend API
* connect detail views to the backend API
* implement create, update, and delete requests
* connect forms to backend operations
* add validation for form inputs
* connect search and filter controls to backend data
* add pagination
* improve responsive behavior
* add automated tests for reusable components and page rendering

## AI Usage Statement

This prototype, component structure, and README were drafted and revised with the support of ChatGPT. The team used the tool to improve structure, wording, implementation planning, and documentation clarity. All project-specific decisions, implementation details, and final content were reviewed and approved by the team.
