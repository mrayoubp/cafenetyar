import type { InputHTMLAttributes } from "react";
import { toLatinDigits } from "@/lib/auth";

type Props = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value"
> & { value: string; onValue: (digits: string) => void };
export function MoneyInput({ value, onValue, ...props }: Props) {
  const format = (digits: string) =>
    digits.replace(/\B(?=(\d{3})+(?!\d))/g, "٬").replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  const clean = (s: string) => toLatinDigits(s).replace(/[٬,\s]/g, "");
  return (
    <input
      dir="ltr"
      maxLength={21}
      {...props}
      inputMode="numeric"
      value={format(value)}
      onChange={(e) => {
        const input = e.currentTarget,
          raw = clean(input.value);
        if (!/^\d*$/.test(raw)) return;
        const count = clean(
          input.value.slice(0, input.selectionStart ?? input.value.length),
        ).length;
        const formatted = format(raw);
        let cursor = 0,
          seen = 0;
        while (cursor < formatted.length && seen < count) {
          if (formatted[cursor++] !== "٬") seen++;
        }
        input.value = formatted;
        input.setSelectionRange(cursor, cursor);
        onValue(raw);
      }}
    />
  );
}
