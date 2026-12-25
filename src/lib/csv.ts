/** Text of a CSV file. Excel on Arabic Windows still saves windows-1256 instead of UTF-8. */
export function decodeCsv(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1256").decode(bytes);
  }
}

/** Rows of a CSV: quoted cells, line breaks inside quotes, and , ; or tab between cells. */
export function parseCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, "");
  const separator = separatorOf(input);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endCell = () => {
    row.push(cell.trim());
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (row.some(Boolean)) rows.push(row);
    row = [];
  };
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (input[i + 1] === '"') cell += input[++i];
      else quoted = false;
    } else if (ch === '"' && !cell.trim()) {
      quoted = true;
      cell = "";
    } else if (ch === separator) endCell();
    else if (ch === "\n" || ch === "\r") endRow();
    else cell += ch;
  }
  endRow();
  return rows;
}

/** The separator used most in the first line. */
function separatorOf(text: string): string {
  const line = text.split(/[\r\n]/, 1)[0];
  const count = (s: string) => line.split(s).length;
  return [",", ";", "\t"].reduce((best, s) => (count(s) > count(best) ? s : best));
}

const PHONE = /^\+\d+$/;

/**
 * CSV text that Excel opens correctly: a BOM for Arabic, quoted cells, and an apostrophe before
 * a cell that would run as a formula ("=HYPERLINK(…)" typed as a name).
 */
export function toCsv(rows: string[][]): string {
  const cell = (value: string) => {
    const safe = /^[=+\-@\t\r]/.test(value) && !PHONE.test(value) ? `'${value}` : value;
    return /[",;\t\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

/** Takes the formula guard of `toCsv` off again. */
export const unguard = (value: string) => value.replace(/^'(?=[=+\-@])/, "");

/** Saves text as a file from the browser. */
export function downloadCsv(fileName: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Safari still reads the URL after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
