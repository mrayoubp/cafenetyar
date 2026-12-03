import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const blank = { phone: "", work: "", national_id: "", notes: "" };
type Customer = typeof blank & { id?: string };
const endpoint = "/api/accounting/customers";
async function request(body?: Customer & { remove?: boolean }) {
  const response = await fetch(
    endpoint,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "ارتباط با دفتر برقرار نشد.");
  return data;
}
export default function Customers() {
  const [rows, setRows] = useState<Customer[]>([]),
    [write, setWrite] = useState(false),
    [form, setForm] = useState<Customer | null>(null),
    [search, setSearch] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [ready, setReady] = useState(false);
  async function refresh() {
    const data = await request();
    setRows(data.rows);
    setWrite(data.canWrite);
    setReady(true);
  }
  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, []);
  async function save(item: Customer & { remove?: boolean }) {
    setBusy(true);
    setError("");
    try {
      await request(item);
      setForm(null);
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const filtered = rows.filter((x) =>
    [x.phone, x.work, x.national_id, x.notes].some((v) =>
      v.includes(search.trim()),
    ),
  );
  return (
    <AppShell active="customers">
      <section className="clay space-y-5 rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">دفتر مشتری‌ها</h1>
          {write && (
            <Button disabled={busy} onClick={() => setForm({ ...blank })}>
              افزودن مشتری
            </Button>
          )}
        </div>
        <Input
          aria-label="جستجوی مشتری"
          placeholder="جستجو در شماره، کار یا توضیحات…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {error && <p role="alert">{error}</p>}
        {form && (
          <form
            className="grid gap-4 rounded-2xl border p-5 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              void save(form);
            }}
          >
            {(Object.keys(blank) as (keyof typeof blank)[]).map((k) => (
              <label key={k} className="grid gap-2 text-sm">
                {
                  {
                    phone: "شماره تماس",
                    work: "کار مشتری",
                    national_id: "کد ملی (اختیاری)",
                    notes: "توضیحات",
                  }[k]
                }
                {k === "notes" ? (
                  <textarea
                    className="rounded-lg border bg-background p-2"
                    maxLength={2000}
                    value={form[k]}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                ) : (
                  <Input
                    required={k !== "national_id"}
                    maxLength={
                      k === "phone" ? 11 : k === "national_id" ? 10 : 200
                    }
                    inputMode={k === "work" ? "text" : "numeric"}
                    value={form[k]}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
            <Button disabled={busy}>ذخیره مشتری</Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setForm(null)}
            >
              انصراف
            </Button>
          </form>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((x) => (
            <article
              key={x.id}
              className="min-w-0 space-y-2 break-words rounded-2xl border bg-card p-5"
            >
              <h2 className="font-bold">{x.work}</h2>
              <a href={"tel:" + x.phone} dir="ltr">
                {x.phone}
              </a>
              {x.national_id && <p>کد ملی · {x.national_id}</p>}
              <p className="whitespace-pre-wrap text-muted-foreground">
                {x.notes}
              </p>
              {write && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => setForm({ ...x })}
                  >
                    ویرایش
                  </Button>
                  <Button
                    variant="ghost"
                    disabled={busy}
                    onClick={() => {
                      if (confirm("این پرونده حذف شود؟"))
                        void save({ ...x, remove: true });
                    }}
                  >
                    حذف
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
        {ready && !filtered.length && (
          <p>
            {search
              ? "مشتری‌ای با این مشخصات پیدا نشد."
              : "هنوز مشتری ثبت نشده است."}
          </p>
        )}
      </section>
    </AppShell>
  );
}
