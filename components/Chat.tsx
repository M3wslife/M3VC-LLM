"use client";

import { useState } from "react";
import { Send, Bot, User, Settings as SettingsIcon } from "lucide-react";

export default function Chat() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState("ollama");
  const [model, setModel] = useState("llama3:8b");

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input, provider, model }),
      });
      const data = await response.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.response || "No response" }]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [...prev, { role: "assistant", content: "Error: Could not connect to the server." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto p-4 bg-gray-50 dark:bg-zinc-900 border-x border-gray-200 dark:border-zinc-800 shadow-xl">
      <header className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Modular AI Agent</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Next.js + Ollama/OpenAI</p>
          </div>
        </div>
        <div className="flex gap-2">
          <select 
            value={provider} 
            onChange={(e) => setProvider(e.target.value)}
            aria-label="Select LLM Provider"
            title="LLM Provider"
            className="p-2 text-sm rounded bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white"
          >
            <option value="ollama">Ollama (Local)</option>
            <option value="openai">OpenAI (Cloud)</option>
          </select>
          <select 
            value={model} 
            onChange={(e) => setModel(e.target.value)}
            aria-label="Select LLM Model"
            title="LLM Model"
            className="p-2 text-sm rounded bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white"
          >
            {provider === "ollama" ? (
              <>
                <option value="llama3:8b">Llama 3 (8b)</option>
                <option value="mistral:7b">Mistral (7b)</option>
              </>
            ) : (
              <>
                <option value="gpt-4o">GPT-4o</option>
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
              </>
            )}
          </select>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-zinc-600 space-y-4">
            <Bot className="w-12 h-12" />
            <p className="text-lg">How can I help you today?</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              m.role === "user" 
                ? "bg-blue-600 text-white rounded-tr-none shadow-md" 
                : "bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-gray-100 rounded-tl-none shadow-sm"
            }`}>
              <div className="flex items-center gap-2 mb-1">
                {m.role === "user" ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                  {m.role === "user" ? "You" : "AI"}
                </span>
              </div>
              <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-zinc-800 p-4 rounded-2xl rounded-tl-none border border-gray-200 dark:border-zinc-700 shadow-sm">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:0s]"></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="relative mt-auto">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Type your message..."
          className="w-full p-4 pr-14 rounded-2xl bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 resize-none max-h-40"
          rows={2}
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          aria-label="Send message"
          title="Send message"
          className="absolute right-3 bottom-3 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
      <p className="mt-2 text-[10px] text-center text-gray-400">
        Agent supports multi-turn reasoning and tool calling.
      </p>
    </div>
  );
}
