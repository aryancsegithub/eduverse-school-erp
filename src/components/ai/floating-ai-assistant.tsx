"use client";

import React, { useState } from "react";
import { Sparkles, X, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function mapRoleToAIProduct(roleCode: string) {
  if (roleCode === "PRINCIPAL" || roleCode === "SCHOOL_ADMIN") return "PRINCIPAL_AI";
  if (roleCode === "TEACHER" || roleCode === "HOME_TUTOR") return "TEACHER_COPILOT";
  if (roleCode === "PARENT") return "PARENT_AI";
  return "TUTOR";
}

export function FloatingAIAssistant({ roleCode }: { roleCode: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: "USER" | "ASSISTANT"; content: string }[]>([]);

  const product = mapRoleToAIProduct(roleCode);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "USER", content: text }]);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product, message: text }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "ASSISTANT",
          content: res.ok ? data.reply : data?.error?.message ?? "Unable to respond",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Assistant"
          className="h-12 px-4 rounded-full bg-gradient-to-r from-[#1769E8] to-[#8425EA] text-white font-bold text-xs shadow-xl flex items-center gap-2 hover:scale-105 transition-transform cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">Ask Assistant</span>
        </button>
      ) : (
        <div className="w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-gradient-to-r from-[#1769E8] to-[#8425EA] text-white flex items-center justify-between">
            <span className="text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              {product.replace("_", " ")} Assistant
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 hover:bg-white/20 rounded-lg cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="h-64 overflow-y-auto p-3 space-y-2.5 text-xs bg-slate-50 dark:bg-slate-950">
            {messages.length === 0 && (
              <p className="text-slate-400 text-center py-12">
                Ask anything scoped to your {roleCode.toLowerCase()} workspace.
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-xl whitespace-pre-wrap ${
                  m.role === "USER"
                    ? "bg-[#1769E8] text-white ml-auto max-w-[85%]"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mr-auto max-w-[90%]"
                }`}
              >
                {m.content}
              </div>
            ))}
          </div>

          <form onSubmit={send} className="p-2.5 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="h-9 text-xs"
            />
            <Button type="submit" size="sm" disabled={loading}>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
