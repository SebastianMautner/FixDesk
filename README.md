# FixDesk – Repair Shop Management Frontend

FixDesk is a React frontend prototype for an internal repair shop management system.

The application is developed for the Frontend Systems module and represents the frontend part of a repair shop workflow. It provides user-facing screens for managing customers, registered devices, and repair orders.

The current version focuses on the frontend structure, reusable React components, navigation between views, basic interaction, and a realistic application flow using static scaffold data.

## Current Prototype Status

This version represents the React prototype milestone.

Implemented so far:

- React + TypeScript project setup with Vite
- React Router based navigation
- shared application layout with FixDesk branding
- dashboard page with navigation cards and static overview data
- custom 404 page
- customer list, detail, create, and edit views
- device list, detail, create, and edit views
- repair order list, detail, create, and edit views
- reusable page header component
- reusable data table component
- reusable search input component
- reusable form action component
- reusable loading, error, and empty state components
- reusable repair order status badge
- shared TypeScript types for customers, devices, repair orders, and order statuses
- local search for customer, device, and repair order lists
- local status filter for repair orders
- basic visual styling for layout, dashboard cards, tables, forms, detail cards, status badges, and state components

The prototype already demonstrates the intended application flow:

1. The user starts on the dashboard.
2. The user navigates to customers, devices, or repair orders.
3. The user can search or filter list views.
4. The user can open detail pages from table entries.
5. The user can access create and edit forms.
6. Unknown routes display the custom FixDesk 404 page.

## Tech Stack

The frontend uses:

- React
- TypeScript
- Vite
- React Router
- ESLint
- CSS

The currently used package versions can be found in `frontend/package.json`.

## Requirements

To run the project locally, install:

- Node.js
- npm

## Setup

Clone the repository and move into the frontend project folder:

```bash
cd frontend
```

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

This command runs the TypeScript build and creates a production build with Vite.

The build should pass before changes are committed or merged.

## Linting

To run ESLint, use:

```bash
npm run lint
```

## Available Frontend Routes

Dashboard:

```text
/
```

Customer views:

```text
/customers
/customers/new
/customers/:id
/customers/:id/edit
```

Device views:

```text
/devices
/devices/new
/devices/:id
/devices/:id/edit
```

Repair order views:

```text
/repair-orders
/repair-orders/new
/repair-orders/:id
/repair-orders/:id/edit
```

Unknown routes are handled by the React Router error element and display the custom FixDesk 404 page.

The frontend route `/repair-orders` is intended to later communicate with the backend API endpoint `/orders`.

## Project Structure

```text
frontend/
|-- public/
|   |-- fixdesk-logo.png
|
|-- src/
|   |-- app/
|   |   |-- router.tsx
|   |
|   |-- features/
|   |   |-- customers/
|   |   |   |-- CustomerData.tsx
|   |   |   |-- CustomerDetailPage.tsx
|   |   |   |-- CustomerFormPage.tsx
|   |   |   |-- CustomerListPage.tsx
|   |   |
|   |   |-- devices/
|   |   |   |-- DeviceData.tsx
|   |   |   |-- DeviceDetailPage.tsx
|   |   |   |-- DeviceFormPage.tsx
|   |   |   |-- DeviceListPage.tsx
|   |   |
|   |   |-- repair-orders/
|   |       |-- RepairOrderData.tsx
|   |       |-- RepairOrderDetailPage.tsx
|   |       |-- RepairOrderFormPage.tsx
|   |       |-- RepairOrderListPage.tsx
|   |
|   |-- pages/
|   |   |-- DashboardPage.tsx
|   |   |-- NotFoundPage.tsx
|   |
|   |-- shared/
|   |   |-- components/
|   |   |   |-- DataTable.tsx
|   |   |   |-- EmptyState.tsx
|   |   |   |-- ErrorState.tsx
|   |   |   |-- FormActions.tsx
|   |   |   |-- Icons.tsx
|   |   |   |-- Layout.tsx
|   |   |   |-- LoadingState.tsx
|   |   |   |-- Navbar.tsx
|   |   |   |-- PageHeader.tsx
|   |   |   |-- SearchInput.tsx
|   |   |   |-- StatusBadge.tsx
|   |   |
|   |   |-- types/
|   |       |-- Customer.ts
|   |       |-- Device.ts
|   |       |-- OrderStatus.ts
|   |       |-- RepairOrder.ts
|   |       |-- index.ts
|   |
|   |-- index.css
|   |-- main.tsx
|
|-- package.json
|-- vite.config.ts
|-- tsconfig.json
```

## Shared Components

The application uses reusable shared components under `src/shared/components`.

### Layout and Navigation

`Layout.tsx` provides the shared application shell.

It contains the FixDesk header, logo, application title, subtitle, navigation, and main content area.

`Navbar.tsx` provides navigation links for:

- Dashboard
- Customers
- Devices
- Repair Orders

### PageHeader

`PageHeader.tsx` provides a reusable header for pages.

It supports:

- title
- optional description
- optional action link

It is used on list and form pages to keep page headers consistent.

### DataTable

`DataTable.tsx` provides a reusable table structure for list pages.

It supports:

- configurable column headers
- custom row rendering
- stable row keys
- custom cell content, including React Router links and status badges

It is used on the customer, device, and repair order list pages.

### SearchInput

`SearchInput.tsx` provides a reusable accessible search field.

It supports:

- visible label text
- placeholder text
- controlled input value
- change handler

It is used on customer, device, and repair order list pages.

### FormActions

`FormActions.tsx` provides reusable form buttons.

It contains:

- submit button
- cancel link

It is used on customer, device, and repair order form pages.

### StatusBadge

`StatusBadge.tsx` displays repair order statuses in a consistent visual format.

It currently supports the following statuses:

- `RECEIVED`
- `IN_REPAIR`
- `WAITING_FOR_PARTS`
- `CANCELLED`
- `COMPLETED`

### State Components

The project includes reusable state components for later backend integration:

- `LoadingState.tsx`
- `ErrorState.tsx`
- `EmptyState.tsx`

`LoadingState` includes a gear-based loading animation fitting the repair shop theme.

`EmptyState` is used when local search or filter results do not match any scaffold data.

`ErrorState` is prepared for future backend and request error handling.

## Shared Types

The application uses shared TypeScript types under `src/shared/types`.

Currently included:

- `Customer`
- `Device`
- `RepairOrder`
- `OrderStatus`

These types are used across the feature pages and static scaffold data to keep the frontend data model consistent.

## Static Data Limitation

The current prototype still uses static scaffold data directly inside the frontend.

This means:

- list pages do not fetch data from the backend yet
- detail pages use local placeholder records
- create and edit forms are visual scaffolds only
- form submissions do not currently send data to the backend
- search works only on local scaffold data
- the repair order status filter works only on local scaffold data
- no data is persisted after page reload

The current goal is to demonstrate frontend structure, navigation, styling, reusable components, and initial interaction before backend integration.

## Backend Integration Plan

Backend integration is planned for a later milestone.

The next steps are:

- replace static scaffold data with backend API calls
- connect customer, device, and repair order list pages to backend endpoints
- connect detail pages to backend records
- implement create and edit form submissions
- add loading and error states around real API requests
- validate form input before submitting data
- keep frontend routes aligned with backend resources

The repair order frontend route `/repair-orders` is expected to map to the backend order resource.

## Documentation

Additional project documents are stored in the `Documentation/` folder.

Current documentation files include:

```text
Documentation/
|-- DesignDraft.pdf
|-- ProjectDescription.pdf
|-- ProjectScaffoldDocumentation.pdf
```

## Current Verification

The project was checked with:

```bash
npm install
npm run build
```

The production build completed successfully.

## AI Usage Documentation

AI tools were used during the development and documentation process as a supporting tool.

Used for:

- drafting and improving documentation text
- checking whether the README matches the current project structure
- summarizing implemented frontend features
- improving wording for clarity and consistency
- supporting small refactoring and component planning decisions

The generated suggestions were reviewed manually before being added to the project. The final content was adapted to match the actual implementation, current file structure, available routes, and existing React components.

AI was not used as a replacement for manual implementation. The code, routes, components, styling, and project behavior were checked by the developers and verified through the local build process.