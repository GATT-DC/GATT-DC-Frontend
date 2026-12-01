"use client";

import { useState } from "react";
import { ApiError, deleteBlogSubscriber, type BlogSubscriber } from "@/lib/api";
import { formatTimestamp } from "@/lib/format";

const csvCell = (value: string | null) => `"${(value ?? "").replace(/"/g, '""')}"`;

// Suscriptores de Blog Posts: lista, exportar a CSV (p. ej. para Mailchimp)
// y quitar a quien pida darse de baja.
export default function BlogSubscribers({ initial }: { initial: BlogSubscriber[] }) {
  const [subscribers, setSubscribers] = useState(initial);
  const [error, setError] = useState("");

  function exportCsv() {
    const rows = [
      ["Email", "First name", "Last name", "Source", "Subscribed"],
      ...subscribers.map((s) => [s.email, s.firstName, s.lastName, s.source, s.createdAt.slice(0, 10)]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "gatt-dc-blog-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function remove(subscriber: BlogSubscriber) {
    if (!window.confirm(`Remove ${subscriber.email} from the blog subscribers?`)) return;
    setError("");
    try {
      await deleteBlogSubscriber(subscriber.id);
      setSubscribers((list) => list.filter((s) => s.id !== subscriber.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't remove the subscriber. Please try again.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-ui text-[16px] text-texto/70">
          {subscribers.length === 1 ? "1 subscriber" : `${subscribers.length} subscribers`}
        </p>
        <button
          type="button"
          onClick={exportCsv}
          disabled={subscribers.length === 0}
          className="rounded-full bg-primario px-5 py-2 font-ui text-[16px] text-white transition-colors hover:bg-primario-hover disabled:opacity-50"
        >
          Export CSV
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 font-ui text-[16px] text-rojo">
          {error}
        </p>
      )}
      {subscribers.length === 0 ? (
        <p className="mt-6 rounded-[18px] bg-superficie p-6 font-serif font-light text-[16px] text-texto/70">No one has subscribed yet.</p>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-[18px] bg-superficie">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-texto/10 font-ui text-[16px] uppercase tracking-wide text-texto/55">
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">From</th>
                <th className="px-5 py-3 font-medium">Subscribed</th>
                <th className="px-5 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s.id} className="border-b border-texto/10 font-ui text-[16px] text-texto last:border-0">
                  <td className="px-5 py-3">{s.email}</td>
                  <td className="px-5 py-3 text-texto/80">{[s.firstName, s.lastName].filter(Boolean).join(" ") || "—"}</td>
                  <td className="px-5 py-3 text-texto/80">{s.source === "footer" ? "Footer" : "Blog page"}</td>
                  <td className="px-5 py-3 text-texto/80">{formatTimestamp(s.createdAt)}</td>
                  <td className="px-5 py-3 text-right">
                    <button type="button" onClick={() => remove(s)} className="text-rojo hover:underline">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
