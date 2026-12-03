"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, Bot, Loader2, Send, ShieldCheck, Sparkles, User } from "lucide-react";
import type { AssistantReply, AssistantPick } from "@/lib/assistant";
import { formatINR } from "@/lib/format";
import { Badge, StarRating } from "@/components/ui";

type Message =
  | { role: "user"; text: string }
  | { role: "assistant"; text: string; picks?: AssistantPick[]; followUps?: string[] };

const starters = [
  "Suggest me the best smartphone under ₹20,000",
  "Noise cancelling headphones for flights",
  "Gaming laptop under ₹1,50,000",
  "A TV for a bright living room",
  "Which is better: iPhone 16 vs Galaxy S25?",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hi — I'm the Ashutosh Electronics catalogue assistant. Tell me a category, a budget and how you'll use it. I only recommend products that are actually in the catalogue, and I quote their stored prices and specifications.",
      followUps: ["Best smartphone under ₹20,000", "Noise cancelling headphones", "Gaming laptop under ₹1.5 lakh"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || loading) return;
    setMessages((current) => [...current, { role: "user", text: message }]);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = (await res.json()) as AssistantReply & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "The assistant is unavailable right now.");
      setMessages((current) => [
        ...current,
        { role: "assistant", text: data.message, picks: data.picks, followUps: data.followUps },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 80);
    }
  };

  return (
    <div className="bg-mist/40 pb-12">
      <div className="wrap py-8">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">
              <Sparkles className="size-3.5" /> Shopping assistant
            </span>
            <h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Describe it. We&apos;ll shortlist it.</h1>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-ink-500">
              A rules-based assistant that reads the live catalogue. It compares real prices, ratings and
              specifications — and says so when nothing matches.
            </p>
          </div>

          <div className="mt-6 rounded-3xl border border-line bg-white shadow-card">
            <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
              <span className="flex size-8 items-center justify-center rounded-full bg-volt-50 text-volt-600">
                <Bot className="size-4" />
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-ink-900">Ashutosh Electronics assistant</p>
                <p className="text-[10px] text-success">● Grounded in catalogue data</p>
              </div>
              <Badge tone="neutral"><ShieldCheck className="size-3" /> No invented specs</Badge>
            </div>

            <div className="max-h-[58vh] min-h-[380px] space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
              {messages.map((message, index) =>
                message.role === "user" ? (
                  <div key={index} className="flex justify-end gap-2">
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-ink-900 px-4 py-2.5 text-sm text-white">
                      {message.text}
                    </div>
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-mist text-ink-500">
                      <User className="size-3.5" />
                    </span>
                  </div>
                ) : (
                  <div key={index} className="flex gap-2">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-volt-50 text-volt-600">
                      <Bot className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="rounded-2xl rounded-tl-sm bg-mist px-4 py-3 text-sm leading-6 text-ink-800">
                        {message.text}
                      </div>
                      {message.picks && message.picks.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {message.picks.map((pick) => (
                            <div key={pick.slug} className="rounded-xl border border-line bg-white p-3">
                              <div className="flex gap-3">
                                <Link href={`/p/${pick.slug}`} className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-mist">
                                  <Image src={pick.image} alt="" fill sizes="64px" className="object-cover" />
                                </Link>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">{pick.brand}</p>
                                  <Link href={`/p/${pick.slug}`} className="text-sm font-semibold text-ink-900 hover:text-volt-600">
                                    {pick.name}
                                  </Link>
                                  <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                                    <span className="text-sm font-semibold">{formatINR(pick.price)}</span>
                                    <span className="text-[10px] text-ink-400 line-through">{formatINR(pick.mrp)}</span>
                                    <StarRating value={pick.rating} count={pick.reviewCount} size={2.5} />
                                  </div>
                                </div>
                              </div>
                              <p className="mt-2 text-[11px] leading-5 text-ink-500">{pick.why}</p>
                              {pick.specs.length > 0 && (
                                <ul className="mt-1.5 space-y-0.5">
                                  {pick.specs.map((spec) => (
                                    <li key={spec.label} className="text-[10px] text-ink-400">
                                      <span className="font-medium text-ink-500">{spec.label}:</span> {spec.value}
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <Link href={`/p/${pick.slug}`} className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-volt-600 hover:text-volt-700">
                                View product <ArrowRight className="size-3" />
                              </Link>
                            </div>
                          ))}
                        </div>
                      )}
                      {message.followUps && message.followUps.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {message.followUps.map((followUp) => (
                            <button
                              key={followUp}
                              type="button"
                              onClick={() => send(followUp)}
                              className="rounded-full border border-line bg-white px-2.5 py-1.5 text-[10px] font-medium text-ink-600 transition hover:border-ink-900 hover:text-ink-900"
                            >
                              {followUp}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-ink-400">
                  <Loader2 className="size-4 animate-spin" /> Checking the catalogue…
                </div>
              )}
              {error && <p className="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">{error}</p>}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
              className="border-t border-line p-3 sm:p-4"
            >
              <div className="flex items-end gap-2">
                <label htmlFor="assistant-input" className="sr-only">Ask the assistant</label>
                <textarea
                  id="assistant-input"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      send(input);
                    }
                  }}
                  rows={1}
                  placeholder="e.g. Best phone under 25,000 for photos and battery"
                  className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-volt-500 focus:ring-4 focus:ring-volt-500/10"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send question"
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink-900 text-white transition hover:bg-ink-800 disabled:opacity-40"
                >
                  <Send className="size-4" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {starters.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => send(starter)}
                    className="rounded-full bg-mist px-2.5 py-1.5 text-[10px] font-medium text-ink-600 transition hover:bg-line"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </form>
          </div>

          <p className="mt-4 text-center text-[10px] leading-5 text-ink-400">
            This assistant uses deterministic rules over the product database — no external model or API key. Prices,
            specifications and stock are read from the catalogue and never generated. For account-specific questions,
            contact support.
          </p>
        </div>
      </div>
    </div>
  );
}
