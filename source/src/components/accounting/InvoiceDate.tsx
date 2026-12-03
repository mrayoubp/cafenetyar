import { useMemo } from "react";
import { financeDate } from "@/lib/finance-view";

const day = 86400000;
const calendar = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const months =
  "فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند".split(
    " ",
  );
export function InvoiceDate({
  opened,
  value,
  onChange,
}: {
  opened: number;
  value: number;
  onChange: (value: number) => void;
}) {
  const dates = useMemo(
    () =>
      Array.from({ length: 1825 }, (_, i) => {
        let at = opened - i * day;
        // Anchor the intended civil date at noon so historical DST cannot skip a day.
        const todayNoonUTC = Math.floor((opened + 3.5*3600000)/day)*day + 12*3600000;
        const noon = todayNoonUTC - i*day;
        if (calendar.format(at) !== calendar.format(noon)) at = noon;
        const parts = calendar.formatToParts(at);
        const part = (name: string) =>
          Number(parts.find((p) => p.type === name)?.value);
        return { at, y: part("year"), m: part("month"), d: part("day") };
      }),
    [opened],
  );
  const current = dates.find((row) => row.at === value) ?? dates[0];
  const yearRows = dates.filter((row) => row.y === current.y);
  const monthRows = yearRows.filter((row) => row.m === current.m);
  function choose(y: number, m: number, d: number) {
    const rows = dates.filter((row) => row.y === y);
    const nearest = rows.reduce((a, b) =>
      Math.abs(a.m - m) * 32 + Math.abs(a.d - d) <=
      Math.abs(b.m - m) * 32 + Math.abs(b.d - d)
        ? a
        : b,
    );
    onChange(nearest.at);
  }
  return (
    <details className="fin-date-picker">
      <summary aria-label={"انتخاب تاریخ فاکتور، " + financeDate(value)}>
        تاریخ فاکتور · {financeDate(value)}
      </summary>
      <div>
        <select
          aria-label="سال شمسی"
          value={current.y}
          onChange={(e) => choose(+e.target.value, current.m, current.d)}
        >
          {[...new Set(dates.map((r) => r.y))].map((y) => (
            <option key={y} value={y}>
              {y.toLocaleString("fa", { useGrouping: false })}
            </option>
          ))}
        </select>
        <select
          aria-label="ماه شمسی"
          value={current.m}
          onChange={(e) => choose(current.y, +e.target.value, current.d)}
        >
          {[...new Set(yearRows.map((r) => r.m))].reverse().map((m) => (
            <option key={m} value={m}>
              {months[m - 1]}
            </option>
          ))}
        </select>
        <select
          aria-label="روز"
          value={current.d}
          onChange={(e) => choose(current.y, current.m, +e.target.value)}
        >
          {monthRows
            .slice()
            .reverse()
            .map((r) => (
              <option key={r.d} value={r.d}>
                {r.d.toLocaleString("fa")}
              </option>
            ))}
        </select>
      </div>
    </details>
  );
}
