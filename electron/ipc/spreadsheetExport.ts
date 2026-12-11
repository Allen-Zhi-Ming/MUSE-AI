import * as xlsx from "xlsx";

export function createSpreadsheetExport(content: string, extension: "xlsx" | "csv") {
  const rows = content.trim().split("\n").map(line => line.split(","));
  const workbook = xlsx.utils.book_new();
  const sheet = xlsx.utils.aoa_to_sheet(rows);
  const maxCol = rows.reduce((max, row) => Math.max(max, row.length), 0);
  sheet["!cols"] = Array(maxCol).fill({ wch: 15 });
  xlsx.utils.book_append_sheet(workbook, sheet, "Sheet1");
  return xlsx.write(workbook, { type: "buffer", bookType: extension });
}
