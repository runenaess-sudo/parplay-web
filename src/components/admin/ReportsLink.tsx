"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
export const reportsCountEvent = "parplay:reports-count";
export default function ReportsLink() {
  const pathname = usePathname();
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let controller: AbortController | undefined;
    async function refresh() {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch(
          "/api/admin/moderation?status=pending&offset=0",
          { cache: "no-store", signal: request.signal },
        );
        if (!response.ok) throw Error("Count unavailable");
        const payload = await response.json();
        const value = payload.data?.pending_count;
        if (!request.signal.aborted)
          setCount(Number.isSafeInteger(value) && value >= 0 ? value : null);
      } catch {
        if (!request.signal.aborted) setCount(null);
      }
    }
    const updated = (event: Event) => {
      const value = (event as CustomEvent<unknown>).detail;
      if (
        typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value < 0
      )
        return;
      controller?.abort();
      setCount(value);
    };
    void refresh();
    window.addEventListener(reportsCountEvent, updated);
    window.addEventListener("focus", refresh);
    return () => {
      controller?.abort();
      window.removeEventListener(reportsCountEvent, updated);
      window.removeEventListener("focus", refresh);
    };
  }, [pathname]);
  return (
    <Link
      href="/admin/reports"
      aria-current={pathname.startsWith("/admin/reports") ? "page" : undefined}
      className={`shrink-0 rounded-xl px-3 py-2.5 text-sm font-medium transition ${pathname.startsWith("/admin/reports") ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-white/10 hover:text-white"}`}
    >
      Reports{count !== null && count > 0 ? " (" + count + ")" : ""}
    </Link>
  );
}
