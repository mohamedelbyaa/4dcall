import type { Body, Cell, Name, Report, Unit } from "./types";

/** The words and formats of the page, so the file says exactly what the screen says. */
export interface ReportWords {
  name: (name: Name) => string;
  value: (value: number | null, unit: Unit) => string;
  cell: (cell: Cell | undefined, unit?: Unit) => string;
  metric: (key: string) => string;
  column: (key: string) => string;
  card: (key: string) => string;
  /** Header of the first and second column of the numbers at the top. */
  headers: { metric: string; value: string };
}

const clean = (rows: string[][]) =>
  rows.map((r) => r.map((cell) => cell.replace(/[\u2066-\u2069]/g, "")));

function bodyRows(body: Body, words: ReportWords): string[][] {
  const { name, value } = words;
  switch (body.type) {
    case "chart":
      return [
        ["", ...body.series.map((s) => name(s.key))],
        ...body.points.map((p) => [
          name(p.name),
          ...body.series.map((s) => value(p.values[s.key], body.unit)),
        ]),
      ];
    case "bars":
    case "split":
      return body.rows.map((r) => [name(r.name), value(r.value, body.unit)]);
    case "goal":
      return body.rows.map((r) => [name(r.name), value(r.value, "percent")]);
    case "ranking":
      return body.rows.map((r) => [name({ person: r.person }), value(r.value, body.unit)]);
    case "stages":
      return body.rows.map((r) => [name(r.name), value(r.value, "count")]);
    case "heat":
      return [
        ["", ...body.columns.map(name)],
        ...body.rows.map((row, y) => [
          name(row),
          ...body.values[y].map((v) => value(v, body.unit)),
        ]),
      ];
    case "table":
      return [
        body.columns.map((c) => words.column(c.key)),
        ...body.rows.map((r) => body.columns.map((c) => words.cell(r.cells[c.key], c.unit))),
      ];
    case "stack":
      return body.parts.flatMap((part) => bodyRows(part, words));
    case "insights":
      return [];
  }
}

export const cardCsv = (body: Body, words: ReportWords) => clean(bodyRows(body, words));

/** The whole page: the numbers at the top, then every card with its title. */
export function reportCsv(report: Report, words: ReportWords): string[][] {
  const rows = [
    [words.headers.metric, words.headers.value],
    ...report.metrics.map((m) => [words.metric(m.key), words.value(m.value, m.unit)]),
  ];
  for (const { key, body } of report.rows.flat()) {
    const lines = bodyRows(body, words);
    if (lines.length) rows.push([""], [words.card(key)], ...lines);
  }
  return clean(rows);
}
