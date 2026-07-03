# FixDesk, Repair Shop Management Frontend

FixDesk is a React frontend prototype for an internal repair shop management system.

The application is developed for the Frontend Systems module and represents the frontend part of a repair shop workflow. It provides user-facing screens for managing customers, registered devices, and repair orders.

The current version is no longer only a static scaffold. It connects to the backend API for customers, devices, and repair orders, supports create, edit, and delete flows, provides backend-backed search, uses paginated list views with advanced pagination controls, and includes CSV/XML exports for the main archive tables. The latest version also includes documented safety and robustness checks for exports, search/query input, endpoint behavior, and oversized backend input.

## Current Prototype Status

This version represents a developed React prototype with backend integration.

Implemented so far:

- React + TypeScript project setup with Vite
- React Router based navigation
- shared application layout with FixDesk branding
- dashboard page with backend-loaded overview data
- custom 404 page
- legal information pages for Impressum and Datenschutz
- customer list, detail, create, edit, and delete views
- device list, detail, create, edit, and delete views
- repair order list, detail, create, edit, and delete views
- completed date column in the repair order table
- backend API integration for customers, devices, and repair orders
- reusable page header component
- reusable data table component
- reusable search input component
- reusable form action component
- reusable loading, error, and empty state components
- reusable repair order status badge
- reusable pagination controls
- shared TypeScript types for customers, devices, repair orders, and order statuses
- backend-backed search for customer, device, and repair order lists
- backend-backed repair order status filtering
- advanced pagination with numbered page controls and ellipses
- CSV and XML export buttons for customer, device, and repair order archive tables
- export behavior that respects current search, status filter, and backend pagination
- CSV export hardening against formula injection
- XML export escaping for special characters
- delete confirmation dialogs for customer, device, and repair order deletion
- light and dark theme support through a shared theme toggle
- basic visual styling for layout, dashboard cards, tables, forms, detail cards, status badges, dialogs, pagination, exports, theme toggle, and state components
- documented safety and export test results in the `Documentation/` folder

The prototype demonstrates the intended application flow:

1. The user starts on the dashboard.
2. The dashboard loads overview information from the backend.
3. The user navigates to customers, devices, or repair orders.
4. The user can search, filter, and paginate list views.
5. The user can export the current archive result set as CSV or XML.
6. The user can open detail pages from table entries.
7. The user can create, edit, and delete records.
8. Unknown routes display the custom FixDesk 404 page.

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

The frontend expects the backend API to be running locally on:

```text
http://localhost:8080
```

The frontend development server runs on:

```text
http://localhost:5173
```

The API base URL is configured in:

```text
frontend/src/shared/api/config.tsx
```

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

The backend should be running before testing the full application flow.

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

Legal and information views:

```text
/impressum
/datenschutz
```

Unknown routes are handled by the React Router error element and display the custom FixDesk 404 page.

The frontend route `/repair-orders` communicates with the backend API endpoint `/orders`.

## Backend API Integration

The frontend communicates with the backend through shared API helper files under:

```text
frontend/src/shared/api/
```

The feature-specific API files are located in the feature folders:

```text
frontend/src/features/customers/CustomerApi.tsx
frontend/src/features/devices/DeviceApi.tsx
frontend/src/features/repair-orders/RepairOrderApi.tsx
```

The main backend resources used by the frontend are:

```http
GET    /customers
POST   /customers
GET    /customers/{id}
PUT    /customers/{id}
DELETE /customers/{id}

GET    /devices
POST   /devices
GET    /devices/{id}
PUT    /devices/{id}
DELETE /devices/{id}

GET    /orders
POST   /orders
GET    /orders/{id}
PUT    /orders/{id}
DELETE /orders/{id}
```

The frontend uses these endpoints for list, detail, create, edit, and delete flows.

## Backend-backed Search and Advanced Pagination

The list views for customers, devices, and repair orders use backend-backed search together with paginated results.

Earlier versions filtered only the records that were already loaded on the current page. This meant that search results could appear incomplete, because matching entries on other pages were not considered.

The current implementation sends search and filter values to the backend. The backend filters the complete dataset first and then applies pagination.

The data flow is:

```text
frontend search/filter input
-> backend query parameters
-> backend filters the complete dataset
-> backend paginates the filtered result
-> frontend renders the returned page
```

### Supported Query Parameters

The list endpoints support pagination through `offset` and `size`.

```http
GET /customers?query=<search>&offset=0&size=20
GET /devices?query=<search>&offset=0&size=20
GET /orders?query=<search>&status=<status>&offset=0&size=20
```

The frontend may also send a `page` parameter for UI consistency, but backend pagination is based on `offset` and `size`.

### Pagination Metadata

The backend returns pagination metadata through response headers.

```http
X-Total-Count: 100
X-Total-Pages: 5
X-Page-Size: 20
X-Current-Page: 0
X-Current-Offset: 0
```

The backend also returns pagination links through the `Link` header.

```http
Link: <http://localhost:8080/orders?page=0&offset=0&size=20>; rel="first",
      <http://localhost:8080/orders?page=1&offset=20&size=20>; rel="next",
      <http://localhost:8080/orders?page=4&offset=80&size=20>; rel="last"
```

The frontend uses this metadata to render the pagination controls.

### Advanced Pagination Bar

The frontend shows a numbered pagination bar when the backend provides total page information.

Example:

```text
First Previous 1 2 3 ... 8 [9] 10 ... 15 Next Last
```

The current page is highlighted. Large page ranges are shortened with ellipses so users do not need to click through every page one by one.

The pagination controls support:

- first page navigation
- previous page navigation
- numbered page navigation
- ellipses for skipped page ranges
- next page navigation
- last page navigation
- direct page jumping

## Search Behavior

Search is global across the backend dataset, not limited to the currently displayed page.

Changing a search term or filter resets the visible page to the first page. This avoids showing an invalid or empty page after the result set changes.

### Customer Search

Customer search supports general text search and exact id search.

Examples:

```text
anna
example@mail.com
id:4
4
```

A plain number is treated as an exact customer id search.

### Device Search

Device search supports general text search, exact device id search, and customer id search.

Examples:

```text
lenovo
thinkpad
serial123
id:4
customer:4
4
```

A plain number is treated as an exact device id search.

The `customer:<id>` syntax can be used to search for devices belonging to a specific customer.

### Repair Order Search

Repair order search supports general text search, exact repair order id search, customer id search, and device id search.

Examples:

```text
display
battery
id:4
customer:4
device:4
4
```

A plain number is treated as an exact repair order id search.

The `customer:<id>` syntax can be used to search for repair orders belonging to a specific customer.

The `device:<id>` syntax can be used to search for repair orders belonging to a specific device.

Repair orders also support status filtering through a dedicated backend query parameter.

```http
GET /orders?status=RECEIVED&offset=0&size=20
GET /orders?query=battery&status=COMPLETED&offset=0&size=20
```

Supported repair order statuses are:

- `RECEIVED`
- `IN_REPAIR`
- `WAITING_FOR_PARTS`
- `CANCELLED`
- `COMPLETED`

## Table Export

The customer, device, and repair order archive pages provide CSV and XML export actions.

The export feature is implemented on the frontend and uses the existing backend list endpoints. It exports the currently selected result set instead of only exporting the visible table page. This means that active search terms, repair order status filters, and backend pagination are respected.

The export flow is:

```text
current list search/filter state
-> frontend requests matching backend pages
-> frontend combines the returned records
-> frontend converts the data to CSV or XML
-> browser downloads the export file
```

The export currently supports:

- customers as CSV
- customers as XML
- devices as CSV
- devices as XML
- repair orders as CSV
- repair orders as XML

The repair order export includes the completed date and issue notes so that completed orders and edge-case input can be validated in the downloaded files.

### Export Pagination

The backend may cap one list request to a maximum number of records. The frontend export therefore does not rely on a single large request. Instead, it fetches the matching records page by page and stops when the final page or an empty page is reached.

This prevents exports from stopping after the first backend page when more than 100 records exist.

### CSV Safety

CSV files can be interpreted by spreadsheet applications. Values beginning with formula-like characters can be treated as formulas when the file is opened in Excel, LibreOffice, or similar tools.

To reduce this risk, exported CSV cell values that begin with one of the following characters are prefixed with a single quote:

```text
=
+
-
@
```

Example:

```text
=HYPERLINK("http://evil.test")
```

is exported as:

```text
'=HYPERLINK("http://evil.test")
```

This keeps the value readable but prevents common CSV formula injection behavior in spreadsheet tools.

### XML Safety

XML exports escape special characters before writing values into the XML document. This prevents user input from breaking the XML structure.

The export handles characters such as:

```text
&
<
>
"
'
```

This allows values like `Tom & Jerry`, `<script>alert(1)</script>`, or `<device id="1">` to be exported as data instead of XML markup.

The shared export helper is located in:

```text
frontend/src/shared/utils/tableExport.ts
```

## Dashboard

The dashboard displays overview cards for the current backend data.

The dashboard count cards load paginated backend data instead of counting only the first returned page. This prevents capped or incorrect totals when more records exist than fit into one backend page.

The dashboard currently summarizes:

- customers
- devices
- total repair orders
- active repair orders
- completed repair orders
- cancelled repair orders

The dashboard also displays recent repair orders when available.

## Safety and Robustness Testing

The current version includes manual safety and robustness testing for the frontend/backend integration. The goal of these checks is not to provide a complete production security audit, but to validate that the prototype behaves safely when it receives unusual or malformed input.

The documented checks cover:

- CSV export safety
- XML escaping
- filtered export correctness
- export behavior with more than 100 records
- XSS-style text displayed in the frontend
- unusual search and query parameter input
- invalid ids in detail endpoints
- unsupported HTTP methods
- malformed JSON requests
- wrong `Content-Type` requests
- oversized text input for customers, devices, and repair orders

The export-related tests confirmed that:

- CSV exports no longer expose raw formula-like values at the beginning of cells
- XML exports escape special characters correctly
- filtered exports respect active search/filter state
- exports can include records beyond the first backend page
- incomplete repair orders no longer export placeholder epoch dates for missing completion dates

The endpoint tests confirmed that several invalid requests are handled cleanly, for example invalid ids, unsupported methods, empty JSON objects, malformed JSON, and wrong content types.

A backend robustness issue was also found: oversized text input can reach the persistence layer and cause `500 Internal Server Error` responses that expose internal SQL or persistence details. This was observed for customer, device, and repair order creation requests. The expected behavior would be a clean `400 Bad Request` validation response without internal database details.

This issue is documented as a known backend-side validation and error-handling limitation. Suggested follow-up work is to align backend field length validation with the persistence model and sanitize persistence exceptions through global error handling.

The detailed German test documentation is stored in:

```text
Documentation/FixDesk_Sicherheits_und_Exporttests.md
```

## Delete Confirmation Flow

Customer, device, and repair order detail pages include styled delete confirmation dialogs.

This avoids immediate destructive actions and replaces simple browser confirmation dialogs with application-styled confirmation UI.

The delete flow is:

1. The user opens a detail page.
2. The user clicks the delete action.
3. A confirmation dialog is shown.
4. The user confirms or cancels the deletion.
5. On confirmation, the frontend sends a delete request to the backend.
6. After a successful delete, the user is redirected back to the corresponding list page.

## Loading, Error, and Empty States

The project includes reusable state components:

- `LoadingState.tsx`
- `ErrorState.tsx`
- `EmptyState.tsx`

These components are used around backend requests and list views.

`LoadingState` includes a gear-based loading animation fitting the repair shop theme.

`ErrorState` displays request or loading errors.

`EmptyState` is used when no records are available or when search/filter results do not match any backend records.

## Shared Components

The application uses reusable shared components under:

```text
frontend/src/shared/components/
```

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

### PaginationControls

`PaginationControls.tsx` provides reusable advanced pagination controls.

It supports:

- first page
- previous page
- numbered pages
- ellipses for large page ranges
- next page
- last page
- direct page input

It is used on the customer, device, and repair order list pages.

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

## Shared Types

The application uses shared TypeScript types under:

```text
frontend/src/shared/types/
```

Currently included:

- `Customer`
- `Device`
- `RepairOrder`
- `OrderStatus`

These types are used across the feature pages and API integration to keep the frontend data model consistent.

## Shared Utilities

The application uses shared utility functions under:

```text
frontend/src/shared/utils/
```

Currently included:

- `tableExport.ts`

The table export utility is responsible for converting frontend table data into downloadable CSV and XML files. It also contains the export escaping logic for CSV and XML output.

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
|   |   |   |-- CustomerApi.tsx
|   |   |   |-- CustomerData.tsx
|   |   |   |-- CustomerDetailPage.tsx
|   |   |   |-- CustomerFormPage.tsx
|   |   |   |-- CustomerListPage.tsx
|   |   |
|   |   |-- devices/
|   |   |   |-- DeviceApi.tsx
|   |   |   |-- DeviceData.tsx
|   |   |   |-- DeviceDetailPage.tsx
|   |   |   |-- DeviceFormPage.tsx
|   |   |   |-- DeviceListPage.tsx
|   |   |
|   |   |-- repair-orders/
|   |       |-- RepairOrderApi.tsx
|   |       |-- RepairOrderData.tsx
|   |       |-- RepairOrderDetailPage.tsx
|   |       |-- RepairOrderFormPage.tsx
|   |       |-- RepairOrderListPage.tsx
|   |
|   |-- pages/
|   |   |-- DashboardPage.tsx
|   |   |-- DatenschutzPage.tsx
|   |   |-- ImpressumPage.tsx
|   |   |-- NotFoundPage.tsx
|   |
|   |-- shared/
|   |   |-- api/
|   |   |   |-- config.tsx
|   |   |   |-- httpClient.tsx
|   |   |   |-- types.tsx
|   |   |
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
|   |   |   |-- PaginationControls.tsx
|   |   |   |-- SearchInput.tsx
|   |   |   |-- StatusBadge.tsx
|   |   |   |-- ThemeModeToggle.tsx
|   |   |
|   |   |-- types/
|   |   |   |-- Customer.ts
|   |   |   |-- Device.ts
|   |   |   |-- OrderStatus.ts
|   |   |   |-- RepairOrder.ts
|   |   |   |-- index.ts
|   |   |
|   |   |-- utils/
|   |       |-- tableExport.ts
|   |
|   |-- index.css
|   |-- main.tsx
|
|-- package.json
|-- vite.config.ts
|-- tsconfig.json
```

Some scaffold data files still exist from earlier prototype milestones. The current application flow uses backend API integration as the main data source.

## Backend Notes

The frontend depends on backend support for:

- customer CRUD endpoints
- device CRUD endpoints
- repair order CRUD endpoints
- query parameters for search
- `offset` and `size` query parameters for pagination
- repair order `status` query parameter
- pagination metadata headers
- pagination `Link` headers

The advanced pagination UI expects total page information from the backend.

Required response headers for paginated list responses:

```http
X-Total-Count
X-Total-Pages
X-Page-Size
X-Current-Page
X-Current-Offset
```

Optional but supported:

```http
Link
```

The `Link` header can provide `first`, `prev`, `next`, and `last` links.

## Documentation

Additional project documents are stored in the `Documentation/` folder.

Current documentation files include:

```text
Documentation/
|-- DesignDraft.pdf
|-- FixDesk_Sicherheits_und_Exporttests.md
|-- ProjectDescription.pdf
|-- ProjectScaffoldDocumentation.pdf
```

## Current Verification

The frontend was checked with:

```bash
npm run build
npm run lint
```

Both commands completed successfully in the current local version.

The application was also manually validated with:

```text
Backend:  http://localhost:8080
Frontend: http://localhost:5173
```

Manual validation included:

- loading the dashboard from backend data
- customer list, detail, create, edit, and delete flow
- device list, detail, create, edit, and delete flow
- repair order list, detail, create, edit, and delete flow
- backend-backed customer search
- backend-backed device search
- backend-backed repair order search
- repair order status filtering
- first, previous, next, and last pagination
- numbered pagination with ellipses
- direct page jumping
- dashboard totals with paginated backend data
- CSV export for customers, devices, and repair orders
- XML export for customers, devices, and repair orders
- CSV formula injection edge cases
- XML escaping edge cases
- export behavior with more than 100 records
- repair order completed date export behavior
- unusual search/query input handling
- invalid id endpoint behavior
- unsupported HTTP method behavior
- malformed JSON and wrong content type behavior
- oversized input behavior for customers, devices, and repair orders

## Known Limitations and Future Work

The current prototype is functional, but still has limitations.

Potential next steps:

- improve frontend and backend form validation
- add backend maximum length validation for customer, device, and repair order text fields
- sanitize backend persistence errors so SQL/database details are not exposed to clients
- improve error messages for failed backend requests
- add authentication and authorization if required
- add more detailed dashboard statistics
- add automated tests for API integration behavior
- add automated tests for pagination, search, and export behavior
- consider additional export formats such as JSON or XLSX after team discussion
- improve accessibility checks for dialogs and pagination controls
- align frontend and backend validation rules more strictly
- review API behavior for production-style error handling
- clarify and document the exact backend query parameter contract for search and filtering

## AI Usage Documentation

AI tools were used during the development and documentation process as a supporting tool.

Used for:

- drafting and improving documentation text
- checking whether the README matches the current project structure
- summarizing implemented frontend features
- explaining backend-backed search, pagination, and export behavior
- supporting small refactoring and component planning decisions
- preparing security and robustness test documentation
- debugging selected frontend and backend integration issues
- preparing merge request descriptions and team communication text

The generated suggestions were reviewed manually before being added to the project. The final content was adapted to match the actual implementation, current file structure, available routes, backend API behavior, and existing React components.

AI was not used as a replacement for manual implementation. The code, routes, components, styling, and project behavior were checked by the developers and verified through local build, linting, backend runtime checks, and manual UI validation.