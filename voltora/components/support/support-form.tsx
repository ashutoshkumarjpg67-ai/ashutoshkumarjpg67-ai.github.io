"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui";

export function SupportForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setState("loading");
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not send the message.");
      setState("done");
      setFeedback(`${data.id} · ${data.message}`);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setState("error");
      setFeedback(error instanceof Error ? error.message : "Could not send the message.");
    }
  };

  if (state === "done") {
    return (
      <div className="rounded-2xl border border-success/20 bg-success-soft p-6">
        <CheckCircle2 className="size-6 text-success" />
        <p className="mt-2 text-sm font-semibold text-ink-900">Thanks — we have your message.</p>
        <p className="mt-1 text-xs leading-5 text-ink-600">{feedback}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => setState("idle")}>
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-white p-6">
      <h2 className="text-lg font-semibold">Message support</h2>
      <p className="mt-1 text-xs text-ink-400">Include your order ID if you have one. This demo does not send email.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {([
          ["name", "Your name", "text"],
          ["email", "Email", "email"],
        ] as [keyof typeof form, string, string][]).map(([key, label, type]) => (
          <label key={key} className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            {label}
            <input
              type={type}
              value={form[key]}
              onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
              required
              className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-volt-500"
            />
          </label>
        ))}
        <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 sm:col-span-2">
          Subject
          <input
            value={form.subject}
            onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
            required
            placeholder="e.g. Delivery date for VLT-…"
            className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-volt-500"
          />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 sm:col-span-2">
          Message
          <textarea
            value={form.message}
            onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
            required
            minLength={10}
            rows={4}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm font-normal normal-case tracking-normal outline-none focus:border-volt-500"
          />
        </label>
      </div>
      {state === "error" && <p className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">{feedback}</p>}
      <Button type="submit" className="mt-4" disabled={state === "loading"}>
        {state === "loading" ? <><Loader2 className="size-4 animate-spin" /> Sending…</> : <><Send className="size-4" /> Send message</>}
      </Button>
    </form>
  );
}
