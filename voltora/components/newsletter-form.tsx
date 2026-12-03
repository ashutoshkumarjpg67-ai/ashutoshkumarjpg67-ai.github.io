"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setState("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Subscription failed");
      setState("done");
      setMessage(data.message);
      setEmail("");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    }
  };

  return (
    <form onSubmit={submit} className={compact ? "" : "w-full"}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={compact ? "newsletter-footer" : "newsletter-home"} className="sr-only">
          Email address
        </label>
        <input
          id={compact ? "newsletter-footer" : "newsletter-home"}
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setState("idle");
          }}
          placeholder="you@example.com"
          className="h-11 flex-1 rounded-full border border-white/15 bg-white/10 px-5 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-gold-400 focus:bg-white/15"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gold-500 px-5 text-sm font-semibold text-ink-950 transition hover:bg-gold-400 disabled:opacity-70"
        >
          {state === "loading" ? <Loader2 className="size-4 animate-spin" /> : <>Subscribe <ArrowRight className="size-4" /></>}
        </button>
      </div>
      {message && (
        <p className={`mt-2 text-xs ${state === "error" ? "text-danger" : "text-gold-100"}`}>{message}</p>
      )}
      <p className="mt-2 text-[11px] leading-5 text-white/40">
        By subscribing you agree to receive product and offer emails. Unsubscribe any time. Demo build: no email is sent.
      </p>
    </form>
  );
}
