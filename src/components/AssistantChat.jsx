"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bot, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { api, taka } from "@/lib/api";

// Bechedaw Assistant — AI shopping chat. All AI calls go through the backend;
// recommendations are real listings returned by the API.
const SUGGESTIONS = [
  "Used iPhone under 40,000 BDT in Dhaka",
  "Show me furniture under 20,000",
  "How does selling work?",
  "How do payments work?",
];

export default function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm the Bechedaw Assistant 🤖 Tell me what you're looking for — a product, budget or city — and I'll find real listings for you.",
      listings: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: message, listings: [] }]);
    setLoading(true);
    try {
      const { data } = await api.post("/api/ai/chat", { message });
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply, listings: data.listings || [] }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, I couldn't reach the assistant just now — the server may be waking up. Please try again in a few seconds.",
          listings: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="btn btn-primary btn-circle btn-lg fixed bottom-6 right-6 z-50 shadow-2xl"
        aria-label="Open Bechedaw Assistant"
        title="Bechedaw Assistant"
      >
        {open ? <X size={24} /> : <Bot size={26} />}
      </button>

      {open && (
        <section className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-md card bg-base-100 border border-base-300 shadow-2xl overflow-hidden flex flex-col" style={{ height: "min(600px, calc(100vh - 8rem))" }}>
          <header className="bg-primary text-primary-content px-5 py-4 flex items-center gap-3">
            <span className="bg-white/20 rounded-full p-2"><Sparkles size={20} /></span>
            <div>
              <p className="font-bold leading-tight">Bechedaw Assistant</p>
              <p className="text-xs opacity-85">AI shopping help · real listings only</p>
            </div>
            <button
              className="btn btn-ghost btn-circle btn-sm ml-auto text-primary-content"
              onClick={() => setMessages([{ role: "assistant", text: "Fresh start! What are you looking for today?", listings: [] }])}
              aria-label="Clear conversation"
              title="Clear conversation"
            >
              <RotateCcw size={16} />
            </button>
            <button className="btn btn-ghost btn-circle btn-sm text-primary-content" onClick={() => setOpen(false)} aria-label="Close chat">
              <X size={18} />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-base-200/60">
            {messages.map((m, i) => (
              <div key={i} className={`chat ${m.role === "user" ? "chat-end" : "chat-start"}`}>
                <div className={`chat-bubble whitespace-pre-line text-sm ${m.role === "user" ? "chat-bubble-primary" : "bg-base-100 text-base-content shadow-sm"}`}>
                  {m.text}
                </div>
                {m.listings?.length > 0 && (
                  <div className="chat-footer mt-2 grid gap-2 w-full max-w-xs">
                    {m.listings.slice(0, 4).map((l) => (
                      <Link
                        key={l._id}
                        href={`/listings/${l._id}`}
                        onClick={() => setOpen(false)}
                        className="flex gap-3 bg-base-100 border border-base-300 rounded-xl p-2 hover:border-primary transition"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={l.images?.[0]} alt={l.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold line-clamp-2">{l.title}</span>
                          <span className="block text-sm font-bold text-primary">{taka(l.price)}</span>
                          <span className="block text-xs opacity-60 capitalize">{l.condition} · {l.location}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="chat chat-start">
                <div className="chat-bubble bg-base-100 text-base-content shadow-sm">
                  <span className="loading loading-dots loading-sm" /> Searching listings…
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="p-3 border-t border-base-300 bg-base-100">
            <div className="flex flex-wrap gap-1.5 mb-3">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="btn btn-xs btn-outline rounded-full" disabled={loading}>
                  {s}
                </button>
              ))}
            </div>
            <form
              className="join w-full"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for a product, budget, city…"
                className="input input-bordered join-item w-full"
                maxLength={1000}
              />
              <button className="btn btn-primary join-item" disabled={loading || !input.trim()} aria-label="Send">
                <Send size={17} />
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  );
}
