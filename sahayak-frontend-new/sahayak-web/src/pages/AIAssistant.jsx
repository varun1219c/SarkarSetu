import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Languages, Wand2 } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import Header from "../components/layout/Header";
import Spinner from "../components/ui/Spinner";
import ErrorBanner from "../components/ui/ErrorBanner";
import { chatAPI } from "../services/api";

// One session id per browser tab — matches ChatRequest.session_id upstream.
const SESSION_ID = `web-${Math.random().toString(36).slice(2, 10)}`;

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    chatAPI
      .history()
      .then(({ data }) => {
        if (cancelled) return;
        // GET /chat/history returns newest-first; reverse for a natural read order.
        const past = [...data.data].reverse().flatMap((chat) => [
          { role: "user", text: chat.question },
          {
            role: "assistant",
            text: chat.answer,
            matched: chat.matchedSchemes,
            language: chat.language,
          },
        ]);
        setMessages(past);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoadingHistory(false));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    setInput("");
    setError("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setSending(true);

    try {
      const { data } = await chatAPI.send(text, SESSION_ID);
      const ai = data.ai;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: ai.answer,
          matched: ai.matched_schemes,
          language: ai.language,
          selfHealed: ai.self_healed,
        },
      ]);
    } catch {
      setError("The assistant didn't respond. Check that both the Express API and the FastAPI service are running.");
    } finally {
      setSending(false);
    }
  }

  return (
    <DashboardLayout>
      <Header title="AI Assistant" subtitle="Ask about any scheme, in English, Hindi, or Telugu." />
      <div className="flex h-[calc(100vh-97px)] flex-col p-8 pt-4">
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {loadingHistory ? (
            <Spinner label="Loading conversation…" />
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-ink-400">
              <Sparkles className="mb-3 h-8 w-8 text-primary-300" />
              <p className="font-display text-lg font-semibold text-ink-700">Ask Sahayak anything</p>
              <p className="mt-1 max-w-sm text-sm">
                "Which schemes can a small farmer in Telangana apply for?" or "నాకు ఏ పథకాలు వర్తిస్తాయి?"
              </p>
            </div>
          ) : (
            messages.map((m, i) => <ChatBubble key={i} message={m} />)
          )}
          {sending && (
            <div className="flex justify-start">
              <div className="card max-w-md px-4 py-3 text-sm text-ink-400">Thinking…</div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSend} className="mt-4 flex items-center gap-3">
          <input
            className="input-field flex-1"
            placeholder="Type your question…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
          />
          <button type="submit" disabled={sending || !input.trim()} className="btn-primary shrink-0 px-4">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

function ChatBubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-lg space-y-2 rounded-xl2 px-4 py-3 text-sm ${
          isUser ? "bg-primary-600 text-white" : "card"
        }`}
      >
        <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>

        {!isUser && (message.language || message.selfHealed) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {message.language && (
              <span className="flex items-center gap-1 rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-500">
                <Languages className="h-3 w-3" /> {message.language}
              </span>
            )}
            {message.selfHealed && (
              <span className="flex items-center gap-1 rounded-full bg-saffron-100 px-2 py-0.5 text-[11px] font-semibold text-saffron-700">
                <Wand2 className="h-3 w-3" /> self-corrected
              </span>
            )}
          </div>
        )}

        {!isUser && message.matched?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {message.matched.map((s) => (
              <span key={s.id} className="rounded-full bg-primary-50 px-2.5 py-1 text-[11px] font-semibold text-primary-700">
                {s.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
