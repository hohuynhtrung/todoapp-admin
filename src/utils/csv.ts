// Ô bắt đầu bằng = + - @ có thể bị Excel hiểu là công thức (CSV injection): thêm dấu ' phía trước
const FORMULA_START = /^[=+\-@\t\r]/;

function cell(value: string) {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(rows: string[][]) {
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

// Tải một file văn bản về máy. BOM đầu file giúp Excel đọc đúng tiếng Việt (UTF-8).
export function downloadTextFile(
  filename: string,
  content: string,
  mime = "text/csv;charset=utf-8",
) {
  const blob = new Blob(["\uFEFF", content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
