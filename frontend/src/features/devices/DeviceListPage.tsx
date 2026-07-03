import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { ErrorState } from "../../shared/components/ErrorState";
import { LoadingState } from "../../shared/components/LoadingState";
import { downloadTableExport, type ExportFileFormat } from "../../shared/utils/tableExport.ts";
import type { Device } from "../../shared/types/Device";
import { getDevices } from "./DeviceApi";
import { parseLinks } from "../../shared/api/httpClient.tsx";

const PAGE_SIZE = 20;
const EXPORT_PAGE_SIZE = 100;
const MAX_EXPORT_PAGES = 100;

type DevicePagination = {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
};

function buildDevicesEndpoint(
  page: number,
  searchQuery: string,
  pageSize = PAGE_SIZE,
) {
  const offset = page * pageSize;
  const params = new URLSearchParams({
    page: String(page),
    offset: String(offset),
    size: String(pageSize),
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

function getTotalPages(headers: Headers, totalRecords: number, pageSize = PAGE_SIZE) {
  const totalPages = getHeaderNumber(headers, "X-Total-Pages");

  if (totalPages !== null) {
    return Math.max(1, totalPages);
  }

  return Math.max(1, Math.ceil(totalRecords / pageSize));
}

function getCurrentPage(headers: Headers, fallbackPage = 0) {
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

function scrollToRegistryTop() {
  window.requestAnimationFrame(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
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
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageLinks, setPageLinks] = useState<Record<string, string>>({});

  const loadDevices = useCallback(async (endpoint: string) => {
    try {
      setError(null);
      setIsLoading(true);

      const response = await getDevices(endpoint);
      const links = parseLinks(response.headers.get("Link"));
      const totalRecords = getTotalRecords(response.headers, response.data.length);
      const totalPages = getTotalPages(response.headers, totalRecords);
      const currentPage = clampPage(getCurrentPage(response.headers), totalPages);

      setDevices(response.data);
      setPageLinks(links);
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
  }, []);

  const loadPage = useCallback(
    (page: number) => loadDevices(buildDevicesEndpoint(page, searchQuery)),
    [loadDevices, searchQuery],
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadPage(0);
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [loadPage]);

  const visiblePages = useMemo(
    () => buildVisiblePages(pagination.currentPage, pagination.totalPages),
    [pagination.currentPage, pagination.totalPages],
  );
  const visibleRange = getVisibleRange(pagination, devices.length);
  const canGoPrevious = !!pageLinks.prev && !isLoading;
  const canGoNext = !!pageLinks.next && !isLoading;


  async function loadExportDevices() {
    const exportedDevices: Device[] = [];
    const exportedIds = new Set<number>();

    for (let page = 0; page < MAX_EXPORT_PAGES; page += 1) {
      const response = await getDevices(
        buildDevicesEndpoint(page, searchQuery, EXPORT_PAGE_SIZE),
      );
      const totalRecords = getHeaderNumber(response.headers, "X-Total-Count");
      const totalPages = getHeaderNumber(response.headers, "X-Total-Pages");
      const newRecords = response.data.filter((device) => (
        !exportedIds.has(device.id)
      ));

      newRecords.forEach((device) => exportedIds.add(device.id));
      exportedDevices.push(...newRecords);

      if (response.data.length === 0 || newRecords.length === 0) {
        break;
      }

      if (totalRecords !== null && exportedDevices.length >= totalRecords) {
        break;
      }

      if (totalPages !== null && page >= totalPages - 1) {
        break;
      }

      if (totalRecords === null && totalPages === null && response.data.length < EXPORT_PAGE_SIZE) {
        break;
      }
    }

    return exportedDevices;
  }

  async function handleExport(format: ExportFileFormat) {
    try {
      setError(null);
      setIsExporting(true);

      const exportedDevices = await loadExportDevices();

      downloadTableExport<Device>({
        filenameBase: "fixdesk-devices",
        format,
        rootElement: "devices",
        rowElement: "device",
        rows: exportedDevices,
        columns: [
          {
            header: "ID",
            xmlTag: "id",
            value: (device) => formatDeviceId(device.id),
          },
          {
            header: "Serial Number",
            xmlTag: "serialNumber",
            value: (device) => device.serialNumber,
          },
          {
            header: "Type",
            xmlTag: "type",
            value: (device) => device.type,
          },
          {
            header: "Brand",
            xmlTag: "brand",
            value: (device) => device.brand,
          },
          {
            header: "Model",
            xmlTag: "model",
            value: (device) => device.model,
          },
          {
            header: "Customer ID",
            xmlTag: "customerId",
            value: (device) => formatCustomerId(device.customerId),
          },
        ],
      });
    } catch {
      setError("The device export failed. Check whether the backend API is still reachable.");
    } finally {
      setIsExporting(false);
    }
  }

  async function loadDevicePageWithScroll(endpoint: string) {
    await loadDevices(endpoint);
    scrollToRegistryTop();
  }

  async function loadPageWithScroll(page: number) {
    await loadPage(page);
    scrollToRegistryTop();
  }

  function handlePageJump() {
    const requestedPage = Number(pageJumpValue);

    if (!Number.isInteger(requestedPage) || requestedPage < 1) {
      setPageJumpValue(String(pagination.currentPage + 1));
      return;
    }

    void loadPageWithScroll(clampPage(requestedPage - 1, pagination.totalPages));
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

        <div className="registry-toolbar__actions registry-export-actions">
          <button
            className="registry-secondary-action"
            type="button"
            disabled={isExporting || isLoading || pagination.totalRecords === 0}
            onClick={() => {
              void handleExport("csv");
            }}
          >
            <span aria-hidden="true">⇩</span>
            CSV
          </button>

          <button
            className="registry-secondary-action"
            type="button"
            disabled={isExporting || isLoading || pagination.totalRecords === 0}
            onClick={() => {
              void handleExport("xml");
            }}
          >
            <span aria-hidden="true">⇩</span>
            XML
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
                onClick={() => {
                  if (pageLinks.prev) {
                    void loadDevicePageWithScroll(pageLinks.prev);
                  }
                }}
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
                      onClick={() => {
                        void loadPageWithScroll(page);
                      }}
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
                onClick={() => {
                  if (pageLinks.next) {
                    void loadDevicePageWithScroll(pageLinks.next);
                  }
                }}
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
