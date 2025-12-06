"use client";

import { FormEvent, useState } from "react";

type Message = {
  id: number;
  sender: "user" | "bot";
  text: string;
  contexts?: ContextChunk[];
};

type ContextChunk = {
  title?: string;
  url?: string;
  text: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const question = input.trim();
    if (!question || isLoading) return;

    setError(null);
    setIsLoading(true);

    const userMessage: Message = {
      id: Date.now(),
      sender: "user",
      text: question,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    try {
      const res = await fetch(`${API_BASE_URL}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        throw new Error(`Lỗi server: ${res.status}`);
      }

      const data = await res.json();
      const botMessage: Message = {
        id: Date.now() + 1,
        sender: "bot",
        text: data.answer ?? "",
        contexts: data.contexts ?? [],
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Có lỗi xảy ra khi gọi API.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">
            History AI – Trợ lý Lịch sử Việt Nam
          </h1>
          <p className="text-xs text-slate-400">
            Hỏi–đáp lịch sử Việt Nam (LLM + RAG + Wikipedia)
          </p>
        </div>
        <span className="text-xs text-emerald-400 bg-emerald-950 px-2 py-1 rounded-full border border-emerald-700">
          Backend: {API_BASE_URL}/ask
        </span>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 py-4 gap-4">
        {/* Chat area */}
        <div className="flex-1 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 overflow-y-auto space-y-4">
          {messages.length === 0 && (
            <div className="text-sm text-slate-400">
              👋 Xin chào! Hãy hỏi mình về lịch sử Việt Nam, ví dụ:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>“Chiến dịch Điện Biên Phủ diễn ra năm nào?”</li>
                <li>“Ý nghĩa của Cách mạng Tháng Tám 1945 là gì?”</li>
                <li>“Hiệp định Genève 1954 quy định điều gì?”</li>
              </ul>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow
                  ${
                    msg.sender === "user"
                      ? "bg-emerald-600 text-white rounded-br-sm"
                      : "bg-slate-800 text-slate-50 rounded-bl-sm"
                  }`}
              >
                {msg.sender === "bot" && (
                  <div className="text-xs font-semibold text-emerald-300 mb-1">
                    Trợ lý Lịch sử
                  </div>
                )}
                <p className="whitespace-pre-wrap">{msg.text}</p>

                {msg.sender === "bot" &&
                  msg.contexts &&
                  msg.contexts.length > 0 && (
                    <div className="mt-3 border-t border-slate-700 pt-2">
                      <p className="text-xs font-semibold text-slate-300 mb-1">
                        Nguồn tham khảo:
                      </p>
                      <ul className="space-y-1">
                        {msg.contexts.slice(0, 3).map((ctx, idx) => (
                          <li
                            key={idx}
                            className="text-[11px] text-slate-400 bg-slate-900/70 border border-slate-700 rounded-md px-2 py-1"
                          >
                            {ctx.title && (
                              <div className="font-medium text-slate-200">
                                {ctx.title}
                              </div>
                            )}
                            {ctx.url && (
                              <a
                                href={ctx.url}
                                target="_blank"
                                rel="noreferrer"
                                className="underline text-emerald-300"
                              >
                                {ctx.url}
                              </a>
                            )}
                            <div className="line-clamp-3">
                              {ctx.text.slice(0, 200)}
                              {ctx.text.length > 200 ? "..." : ""}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Đang suy nghĩ...
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="text-xs text-red-400 bg-red-950/40 border border-red-700/60 rounded-lg px-3 py-2">
            ⚠ {error}
          </div>
        )}

        {/* Input form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2 border border-slate-800 rounded-2xl bg-slate-900/80 px-3 py-2"
        >
          <textarea
            className="flex-1 bg-transparent resize-none outline-none text-sm text-slate-50 placeholder:text-slate-500 max-h-32"
            rows={2}
            placeholder="Nhập câu hỏi về lịch sử Việt Nam..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 rounded-xl text-sm font-medium
              bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600
              disabled:text-slate-300 transition-colors"
          >
            Gửi
          </button>
        </form>
      </main>
    </div>
  );
}
