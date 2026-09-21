import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Send, Sparkles, RotateCcw, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { askAssistant } from "@/mocks/ai";
import { AiDisclaimer, AiMarkdown } from "./ai-markdown";
import type { ChatMessage } from "@/types";

const STORAGE_KEY = "hk.ai.conversation";

const STARTERS = [
  "Which suppliers are late?",
  "Summarise open RFQs",
  "Where is my spend going?",
  "Draft a chaser to Nordwerk",
];

function loadConversation(): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function AssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(loadConversation());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages, hydrated]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, streaming]);

  async function send(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    setBusy(true);
    setInput("");
    const userMessage: ChatMessage = {
      id: `m-${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);

    const reply = await askAssistant(text);

    // Stream the answer in, token by token.
    const tokens = reply.content.split(/(\s+)/);
    let buffer = "";
    for (const token of tokens) {
      buffer += token;
      setStreaming(buffer);
      await new Promise((resolve) => setTimeout(resolve, 12));
    }
    setStreaming(null);
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}-a`,
        role: "assistant",
        content: reply.content,
        createdAt: new Date().toISOString(),
        refs: reply.refs,
      },
    ]);
    setBusy(false);
    inputRef.current?.focus();
  }

  const empty = hydrated && messages.length === 0 && !streaming;

  return (
    <Card className="flex h-[calc(100vh-18rem)] min-h-[28rem] flex-col">
      <CardContent className="flex min-h-0 flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <AiDisclaimer />
          {messages.length ? (
            <Button variant="ghost" size="sm" onClick={() => setMessages([])} disabled={busy}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              New conversation
            </Button>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          {empty ? (
            <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-gold/10">
                <Sparkles className="h-5 w-5 text-gold" strokeWidth={1.5} />
              </span>
              <div>
                <p className="font-display text-lg font-semibold">Ask about your procurement data</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Suppliers, RFQs, quotations, orders, shipments, spend and stock.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {STARTERS.map((prompt) => (
                  <Button key={prompt} variant="outline" size="sm" onClick={() => void send(prompt)}>
                    {prompt}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}

          {messages.map((message) =>
            message.role === "user" ? (
              <div key={message.id} className="flex justify-end">
                <p className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                  {message.content}
                </p>
              </div>
            ) : (
              <div key={message.id} className="max-w-[92%] space-y-3">
                <div className="rounded-2xl rounded-bl-sm border border-border bg-muted/40 px-4 py-3">
                  <AiMarkdown content={message.content} />
                </div>
                {message.refs?.length ? (
                  <div className="flex flex-wrap gap-2">
                    {message.refs.map((ref) => (
                      <Link
                        key={`${ref.href}-${ref.label}`}
                        to={ref.href}
                        className="group flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs transition-colors hover:border-gold/40"
                      >
                        <span className="font-medium">{ref.label}</span>
                        {ref.sub ? <span className="text-muted-foreground">{ref.sub}</span> : null}
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ),
          )}

          {streaming !== null ? (
            <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-border bg-muted/40 px-4 py-3">
              <AiMarkdown content={streaming} />
            </div>
          ) : null}

          {busy && streaming === null ? (
            <p className="text-sm text-muted-foreground">Thinking…</p>
          ) : null}

          <div ref={bottomRef} />
        </div>

        <form
          className="flex items-center gap-2 border-t border-border pt-4"
          onSubmit={(event) => {
            event.preventDefault();
            void send(input);
          }}
        >
          <Input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about suppliers, RFQs, orders, spend…"
            disabled={busy}
          />
          <Button type="submit" disabled={busy || !input.trim()}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
