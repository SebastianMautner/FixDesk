import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import type { Device } from "../../shared/types/Device";
import { getDevices } from "./DeviceApi";

const PAGE_SIZE = 20;

type DevicePagination = {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
};

function buildDevicesEndpoint(page: number, searchQuery: string) {
  const offset = page * PAGE_SIZE;
  const params = new URLSearchParams({
    page: String(page),
    offset: String(offset),
    size: String(PAGE_SIZE),
  });
  const trimmedQuery = searchQuery.trim();

  if (trimmedQuery !== "") {
    params.set("query", trimmedQuery);
  }

  return `/devices?${params.toString()}`;
}

function getHeaderNumber(headers: Headers, name: string) {
  const value = Number(headers.get(name));

  return Number.isFinite(value) ? value : null;
}

function getTotalRecords(headers: Headers, fallbackCount: number) {
  const totalCount = getHeaderNumber(headers, "X-Total-Count");

  if (totalCount !== null) {
    return totalCount;
  }

  return fallbackCount;
}

function getTotalPages(headers: Headers, totalRecords: number) {
  const totalPages = getHeaderNumber(headers, "X-Total-Pages");

  if (totalPages !== null) {
    return Math.max(1, totalPages);
  }

  return Math.max(1, Math.ceil(totalRecords / PAGE_SIZE));
}

function getCurrentPage(headers: Headers, fallbackPage: number) {
  const currentPage = getHeaderNumber(headers, "X-Current-Page");

  if (currentPage !== null && currentPage >= 0) {
    return currentPage;
  }

  return fallbackPage;
}

function clampPage(page: number, totalPages: number) {
  return Math.min(Math.max(page, 0), Math.max(totalPages - 1, 0));
}

function formatDeviceId(id: number) {
  return `DEV-${String(id).padStart(3, "0")}`;
}

function formatCustomerId(id: number) {
  return `CUST-${String(id).padStart(3, "0")}`;
}

function getVisibleRange(pagination: DevicePagination, rowCount: number) {
  if (rowCount === 0 || pagination.totalRecords === 0) {
    return "Showing 0 of 0 records";
  }

  const start = pagination.currentPage * PAGE_SIZE + 1;
  const end = Math.min(start + rowCount - 1, pagination.totalRecords);

  return `Showing ${start} - ${end} of ${pagination.totalRecords} records`;
}

function buildVisiblePages(currentPage: number, totalPages: number) {
  if (totalPages <= 4) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }

  const pages = new Set<number>([0, totalPages - 1]);

  for (let page = currentPage - 1; page <= currentPage + 1; page += 1) {
    if (page >= 0 && page < totalPages) {
      pages.add(page);
    }
  }

  return [...pages].sort((left, right) => left - right);
}

/**
 * Shows the device archive with backend-backed search and compact pagination.
 */
export function DeviceListPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [pageJumpValue, setPageJumpValue] = useState("1");
  const [pagination, setPagination] = useState<DevicePagination>({
    currentPage: 0,
    totalPages: 1,
    totalRecords: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDevices = useCallback(async (page = 0) => {
    try {
      setError(null);
      setIsLoading(true);

      const response = await getDevices(buildDevicesEndpoint(page, searchQuery));
      const totalRecords = getTotalRecords(response.headers, response.data.length);
      const totalPages = getTotalPages(response.headers, totalRecords);
      const currentPage = clampPage(getCurrentPage(response.headers, page), totalPages);

      setDevices(response.data);
      setPagination({
        currentPage,
        totalPages,
        totalRecords,
      });
      setPageJumpValue(String(currentPage + 1));
    } catch {
      setError("The backend request failed. Check whether the API is running and reachable.");
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadDevices(0);
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [loadDevices]);

  const visiblePages = useMemo(
    () => buildVisiblePages(pagination.currentPage, pagination.totalPages),
    [pagination.currentPage, pagination.totalPages],
  );
  const visibleRange = getVisibleRange(pagination, devices.length);
  const canGoPrevious = pagination.currentPage > 0 && !isLoading;
  const canGoNext = pagination.currentPage < pagination.totalPages - 1 && !isLoading;

  function handlePageJump() {
    const requestedPage = Number(pageJumpValue);

    if (!Number.isInteger(requestedPage) || requestedPage < 1) {
      setPageJumpValue(String(pagination.currentPage + 1));
      return;
    }

    void loadDevices(clampPage(requestedPage - 1, pagination.totalPages));
  }

  return (
    <section className="registry-page registry-page--devices">
      <header className="registry-header">
        <div>
          <p className="registry-header__eyebrow">
            System Index: {pagination.totalRecords} Registered Devices
          </p>
          <h1>Module / Device Archive</h1>
        </div>

        <Link className="registry-primary-action" to="/devices/new">
          <span aria-hidden="true">+</span>
          Register Device
        </Link>
      </header>

      <div className="registry-toolbar">
        <label className="registry-search" htmlFor="device-registry-search">
          <span className="registry-search__label">Search devices</span>
          <span className="registry-search__icon" aria-hidden="true">⌕</span>
          <input
            id="device-registry-search"
            type="search"
            placeholder="QUERY: ID, SERIAL, TYPE, BRAND, MODEL, OR CUSTOMER..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>

        <div className="registry-toolbar__actions">
          <button className="registry-secondary-action" type="button">
            <span aria-hidden="true">⇩</span>
            Export
          </button>
        </div>
      </div>

      {isLoading && (
        <LoadingState
          title="Loading devices"
          description="Fetching device records from the backend."
        />
      )}

      {!isLoading && error && (
        <ErrorState title="Devices could not be loaded" description={error} />
      )}

      {!isLoading && !error && devices.length > 0 && (
        <div className="registry-table-shell">
          <div className="registry-table-scroll">
            <table className="registry-table registry-table--devices">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Serial Number</th>
                  <th>Type</th>
                  <th>Brand</th>
                  <th>Model</th>
                  <th>Customer ID</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {devices.map((device) => (
                  <tr key={device.id}>
                    <td>{formatDeviceId(device.id)}</td>
                    <td className="registry-table__mono">{device.serialNumber}</td>
                    <td>
                      <span className="registry-type-badge">{device.type}</span>
                    </td>
                    <td className="registry-table__strong">{device.brand}</td>
                    <td>{device.model}</td>
                    <td className="registry-table__mono">{formatCustomerId(device.customerId)}</td>
                    <td>
                      <Link className="registry-action-link" to={`/devices/${device.id}`}>
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <footer className="registry-pagination">
            <span>{visibleRange}</span>

            <div className="registry-pagination__controls">
              <button
                className="registry-page-button"
                type="button"
                disabled={!canGoPrevious}
                onClick={() => loadDevices(pagination.currentPage - 1)}
                aria-label="Previous device page"
              >
                ‹
              </button>

              {visiblePages.map((page, index) => {
                const previousPage = visiblePages[index - 1];
                const shouldShowGap = previousPage !== undefined && page - previousPage > 1;

                return (
                  <span className="registry-page-button-group" key={page}>
                    {shouldShowGap && <span className="registry-pagination__ellipsis">...</span>}
                    <button
                      className="registry-page-button"
                      type="button"
                      disabled={isLoading || page === pagination.currentPage}
                      aria-current={page === pagination.currentPage ? "page" : undefined}
                      onClick={() => loadDevices(page)}
                    >
                      {page + 1}
                    </button>
                  </span>
                );
              })}

              <button
                className="registry-page-button"
                type="button"
                disabled={!canGoNext}
                onClick={() => loadDevices(pagination.currentPage + 1)}
                aria-label="Next device page"
              >
                ›
              </button>

              <form
                className="registry-page-jump"
                onSubmit={(event) => {
                  event.preventDefault();
                  handlePageJump();
                }}
              >
                <label htmlFor="devices-page-jump">Go to:</label>
                <input
                  id="devices-page-jump"
                  type="number"
                  min="1"
                  max={pagination.totalPages}
                  value={pageJumpValue}
                  disabled={isLoading}
                  onChange={(event) => setPageJumpValue(event.target.value)}
                />
              </form>
            </div>
          </footer>
        </div>
      )}

      {!isLoading && !error && devices.length === 0 && (
        <EmptyState
          title="No devices found"
          description="Adjust your search or register a new device. Use id:4 or customer:3 for exact ID searches."
        />
      )}
    </section>
  );
}
