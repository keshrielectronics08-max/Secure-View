"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Mail, MailOpen, RefreshCw, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { ContactMessage } from "@/lib/types";
import { Badge, EmptyState, ErrorBanner, PageHeader } from "@/components/admin/ui";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setMessages(await apiFetch<ContactMessage[]>("/admin/messages", { auth: true }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load messages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleRead = async (message: ContactMessage) => {
    try {
      const updated = await apiFetch<ContactMessage>(`/admin/messages/${message._id}`, {
        method: "PATCH",
        body: { read: !message.read },
        auth: true,
      });
      setMessages((current) => current.map((item) => (item._id === updated._id ? updated : item)));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update the message.");
    }
  };

  const remove = async (message: ContactMessage) => {
    try {
      await apiFetch(`/admin/messages/${message._id}`, { method: "DELETE", auth: true });
      setMessages((current) => current.filter((item) => item._id !== message._id));
      setConfirmDelete(null);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete the message.");
    }
  };

  const unread = messages.filter((message) => !message.read).length;
  const visible = filter === "unread" ? messages.filter((message) => !message.read) : messages;

  return (
    <div>
      <PageHeader
        title="Contact Messages"
        description="Messages submitted through the contact form on the website."
        actions={
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
            filter === "all" ? "bg-navy text-white" : "bg-white text-slate-500 hover:bg-slate-100"
          }`}
        >
          All messages ({messages.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("unread")}
          className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
            filter === "unread" ? "bg-navy text-white" : "bg-white text-slate-500 hover:bg-slate-100"
          }`}
        >
          Unread ({unread})
        </button>
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} /></div>}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="admin-card h-28 animate-pulse bg-slate-100/60" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="admin-card p-4">
          <EmptyState
            title={filter === "unread" ? "No unread messages" : "No messages yet"}
            description="Contact form submissions will appear here."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((message) => (
            <article
              key={message._id}
              className={`admin-card p-5 transition ${
                message.read ? "" : "border-l-4 border-l-accent"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-800">{message.name}</h2>
                    <Badge tone={message.read ? "slate" : "blue"}>
                      {message.read ? "Read" : "New"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {[message.email, message.phone].filter(Boolean).join(" · ") || "No contact details"}
                    {" · "}
                    {formatDateTime(message.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleRead(message)}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-navy/30 hover:text-navy"
                    aria-label={message.read ? "Mark as unread" : "Mark as read"}
                    title={message.read ? "Mark as unread" : "Mark as read"}
                  >
                    {message.read ? <MailOpen className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                  </button>
                  {confirmDelete === message._id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void remove(message)}
                        className="rounded-md bg-rose-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(null)}
                        className="rounded-md border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-500"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(message._id)}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete message"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {message.subject || "General enquiry"}
                </p>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                  {message.message}
                </p>
              </div>

              {message.email && (
                <a
                  href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject || "Your enquiry"}`)}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent-dark hover:underline"
                >
                  <Mail className="h-3 w-3" /> Reply by email
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
