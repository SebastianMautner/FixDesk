export type ExportFileFormat = "csv" | "xml";

export type ExportColumn<T> = {
  header: string;
  xmlTag: string;
  value: (record: T) => unknown;
};

type TableExportOptions<T> = {
  filenameBase: string;
  format: ExportFileFormat;
  columns: ExportColumn<T>[];
  rows: T[];
  rootElement: string;
  rowElement: string;
};

function formatExportValue(value: unknown) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value);
}

function sanitizeCsvFormulaValue(value: string) {
  const startsWithFormulaTrigger = /^\s*[=+\-@]/.test(value);
  const startsWithControlWhitespace = /^[\t\r\n]/.test(value);

  if (startsWithFormulaTrigger || startsWithControlWhitespace) {
    return `'${value}`;
  }

  return value;
}

function escapeCsvValue(value: unknown) {
  const formattedValue = sanitizeCsvFormulaValue(formatExportValue(value));

  if (
    formattedValue.includes(",")
    || formattedValue.includes('"')
    || formattedValue.includes("\n")
    || formattedValue.includes("\r")
  ) {
    return `"${formattedValue.replaceAll('"', '""')}"`;
  }

  return formattedValue;
}

function escapeXmlValue(value: unknown) {
  return formatExportValue(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function buildTimestamp() {
  return new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .replace("T", "_")
    .replace("Z", "UTC");
}

function buildSafeFilename(filenameBase: string, format: ExportFileFormat) {
  const safeBase = filenameBase
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${safeBase || "fixdesk-export"}_${buildTimestamp()}.${format}`;
}

function buildCsv<T>(columns: ExportColumn<T>[], rows: T[]) {
  const headerRow = columns.map((column) => escapeCsvValue(column.header)).join(",");
  const bodyRows = rows.map((row) => (
    columns.map((column) => escapeCsvValue(column.value(row))).join(",")
  ));

  return `\uFEFF${[headerRow, ...bodyRows].join("\r\n")}`;
}

function buildXml<T>(
  columns: ExportColumn<T>[],
  rows: T[],
  rootElement: string,
  rowElement: string,
) {
  const exportedAt = new Date().toISOString();
  const itemRows = rows.map((row) => {
    const fields = columns.map((column) => (
      `    <${column.xmlTag}>${escapeXmlValue(column.value(row))}</${column.xmlTag}>`
    ));

    return `  <${rowElement}>\n${fields.join("\n")}\n  </${rowElement}>`;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${rootElement} exportedAt="${exportedAt}" recordCount="${rows.length}">`,
    ...itemRows,
    `</${rootElement}>`,
  ].join("\n");
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = filename;
  link.style.display = "none";

  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

/**
 * Exports the supplied table rows as either CSV or XML and triggers a browser download.
 * The caller decides which rows are included, so list pages can export the exact
 * backend-filtered result set rather than only the currently visible page.
 */
export function downloadTableExport<T>({
  filenameBase,
  format,
  columns,
  rows,
  rootElement,
  rowElement,
}: TableExportOptions<T>) {
  const filename = buildSafeFilename(filenameBase, format);

  if (format === "csv") {
    downloadTextFile(filename, buildCsv(columns, rows), "text/csv;charset=utf-8");
    return;
  }

  downloadTextFile(
    filename,
    buildXml(columns, rows, rootElement, rowElement),
    "application/xml;charset=utf-8",
  );
}
