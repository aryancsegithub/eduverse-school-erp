"use client";

import React, { useState } from "react";
import { Send, Sparkles, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ChatMsg {
  role: "USER" | "ASSISTANT";
  content: string;
  provider?: string;
  citations?: { title: string; excerpt: string }[];
}

export function AIChatPanel({
  product,
  title,
  description,
  suggestions,
}: {
  product: "TUTOR" | "PRINCIPAL_AI" | "TEACHER_COPILOT" | "PARENT_AI" | "KIDS";
  title: string;
  description: string;
  suggestions: string[];
}) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setMessages((prev) => [...prev, { role: "USER", content: text }]);
    setInput("");

    try {
      const res = await fetch("/api/v1/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product, message: text, conversationId }),
      });
      const data = await res.json();
      if (res.ok) {
        setConversationId(data.conversationId);
        setMessages((prev) => [
          ...prev,
          {
            role: "ASSISTANT",
            content: data.reply,
            provider: data.provider,
            citations: data.citations,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "ASSISTANT", content: data?.error?.message ?? "AI request failed" },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            {title}
          </CardTitle>
          <Badge variant="secondary">Role & Tenant Scoped</Badge>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => sendMessage(s)}
              className="text-xs px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition-colors cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="min-h-[260px] max-h-[420px] overflow-y-auto space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          {messages.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-12">
              Ask a question or click a suggested prompt above to start.
            </p>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl text-sm whitespace-pre-wrap ${
                m.role === "USER"
                  ? "bg-blue-600 text-white ml-auto max-w-[85%]"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mr-auto max-w-[90%]"
              }`}
            >
              <div>{m.content}</div>
              {m.citations && m.citations.length > 0 && (
                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
                  <p className="text-xs font-semibold flex items-center gap-1 text-blue-600">
                    <BookOpen className="h-3 w-3" />
                    Curriculum Citations:
                  </p>
                  {m.citations.map((c, idx) => (
                    <p key={idx} className="text-xs text-slate-500">
                      • {c.title}
                    </p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2"
        >
          <Input
            placeholder="Ask your AI assistant..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <Button type="submit" disabled={loading}>
            <Send className="h-4 w-4" />
            {loading ? "Thinking..." : "Send"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
