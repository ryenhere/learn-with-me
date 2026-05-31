import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppLayout from "../components/AppLayout";
import { smartChatStream } from "../services/ai-optimizer";
// import { isDuplicatePrompt } from "../services/ai-optimizer";
import {
  Send,
  Sparkles,
  Paperclip,
  Mic,
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Copy,
  AlertCircle,
} from "lucide-react";
import { getRandomLoadingMessage, SUBJECT_LOADING } from "../services/premium-experience";
import PremiumRenderer from "../components/PremiumRenderer";

const subjects = [
  { icon: Calculator, name: "Matematika", color: "text-blue-500", bg: "bg-blue-50" },
  { icon: FlaskConical, name: "Fisika", color: "text-purple-500", bg: "bg-purple-50" },
  { icon: Globe, name: "Biologi", color: "text-green-500", bg: "bg-green-50" },
  { icon: BookOpen, name: "Sejarah", color: "text-amber-500", bg: "bg-amber-50" },
];

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const WELCOME_MSG = `Halo! 👋 Aku AI Tutor-mu yang didukung **Mistral AI**. Aku bisa bantu jelaskan konsep, menjawab pertanyaan, memberikan analogi, dan membuat pembahasan soal step-by-step.

Kamu bisa tanya apa saja tentang mata pelajaran sekolah, kuliah, atau materi ujian. Aku siap bantu 24/7! 😊

**Coba tanyakan:**
• "Jelaskan hukum Newton 1, 2, 3"
• "Apa itu fotosintesis?"
• "Cara menghitung integral"
• "Buatkan contoh soal trigonometri"`;

export default function AITutor() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "welcome", role: "assistant", content: WELCOME_MSG, timestamp: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [error, setError] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [expandedMsgs, setExpandedMsgs] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleExpand = (msgId: string) => {
    setExpandedMsgs((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const buildHistory = () =>
    messages
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const userContent = input.trim();
    setError("");

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userContent,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    setStreamingText("");

    try {
      const history = buildHistory();
      const prompt = selectedSubject
        ? `[Mata Pelajaran: ${selectedSubject}]\n\n${userContent}`
        : userContent;

      let accumulated = "";
      await smartChatStream(
        [{ role: "system", content: "Kamu adalah AI Tutor learningwithme.ai. Jawab dalam Bahasa Indonesia santai, gunakan markdown, penjelasan step-by-step." },
         ...history.map((m) => ({ role: m.role, content: m.content })),
         { role: "user", content: prompt }],
        (chunk: string) => {
        accumulated += chunk;
        setStreamingText(accumulated);
      }, { category: "tutor", maxTokens: 1500 });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: accumulated,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setError(err.message || "Gagal menghubungi AI. Coba lagi.");
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "⚠️ Maaf, terjadi kesalahan saat menghubungi AI. Silakan coba lagi dalam beberapa saat.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
      setStreamingText("");
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    inputRef.current?.focus();
  };

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const renderMarkdown = (text: string) => {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br/>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/### (.*?)(<br\/>|$)/g, "<h4 class='text-slate-900 font-semibold text-sm mt-3 mb-1'>$1</h4>")
      .replace(/## (.*?)(<br\/>|$)/g, "<h3 class='text-slate-900 font-bold text-base mt-4 mb-2'>$1</h3>")
      .replace(/# (.*?)(<br\/>|$)/g, "<h2 class='text-slate-900 font-bold text-lg mt-4 mb-2'>$1</h2>")
      .replace(/---/g, "<hr class='my-3 border-brand-100'/>")
      .replace(/`(.*?)`/g, "<code class='bg-brand-100 text-brand-800 px-1.5 py-0.5 rounded text-xs'>$1</code>")
      .replace(/^[*-] (.*?)(<br\/>|$)/gm, "<li class='ml-4 text-slate-700'>$1</li>")
      .replace(/^> (.*?)(<br\/>|$)/gm, "<blockquote class='border-l-2 border-brand-300 pl-3 italic text-slate-500 my-2'>$1</blockquote>");
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">AI Tutor</h1>
            <p className="text-sm text-slate-500 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-brand-500" />
              Powered by Mistral AI
            </p>
          </div>
          <div className="flex items-center gap-2">
            {subjects.map((s) => (
              <button
                key={s.name}
                onClick={() => setSelectedSubject(selectedSubject === s.name ? "" : s.name)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedSubject === s.name
                    ? `${s.bg} ${s.color} ring-1 ring-current`
                    : "bg-white text-slate-500 hover:bg-slate-50 border border-brand-100/30"
                }`}
              >
                <s.icon className="h-3.5 w-3.5" />
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
            <button onClick={() => setError("")} className="ml-auto text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto bg-white rounded-2xl border border-brand-100/30 shadow-sm mb-4 p-4 md:p-6">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 mb-6 ${msg.role === "user" ? "justify-end" : ""}`}
              >
                {msg.role === "assistant" && (
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                )}

                <div className={`max-w-[80%] ${msg.role === "user" ? "order-first" : ""}`}>
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-gradient-to-br from-brand-500 to-brand-700 text-white"
                        : "bg-slate-50 text-slate-800 border border-brand-100/20"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <PremiumRenderer
                        content={msg.content}
                        copyable
                        maxVisibleChars={msg.id !== "welcome" && !expandedMsgs.has(msg.id) ? 250 : undefined}
                      />
                    ) : (
                      msg.content
                    )}
                  </div>

                  {msg.role === "assistant" && msg.id !== "welcome" && (
                    <div className="flex items-center gap-2 mt-1.5 ml-1">
                      <button onClick={() => copyMessage(msg.content)} className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors" title="Copy">
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button title="Lihat Detail" onClick={() => handleExpand(msg.id)} className="px-2 py-0.5 text-[10px] font-medium text-brand-600 hover:bg-brand-50 rounded-full transition-colors flex items-center gap-1">
                        {expandedMsgs.has(msg.id) ? "▲ Ringkas" : "▼ Detail"}
                      </button>
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">A</span>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Streaming message */}
          {isTyping && streamingText && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 mb-6">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0 shadow-sm">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div className="max-w-[80%]">
                <div className="rounded-2xl px-4 py-3 text-sm leading-relaxed bg-slate-50 text-slate-800 border border-brand-100/20">
                  <div dangerouslySetInnerHTML={{ __html: renderMarkdown(streamingText) }} />
                  <span className="inline-block w-1.5 h-4 bg-brand-500 animate-pulse ml-0.5 align-middle" />
                </div>
              </div>
            </motion.div>
          )}

          {isTyping && !streamingText && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 mb-6">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-sm">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div className="bg-slate-50 rounded-2xl px-5 py-3 border border-brand-100/20">
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="typing-dot h-2 w-2 rounded-full bg-brand-400" />
                  <div className="typing-dot h-2 w-2 rounded-full bg-brand-400" />
                  <div className="typing-dot h-2 w-2 rounded-full bg-brand-400" />
                </div>
                <p className="text-xs text-slate-400 italic">
                  {selectedSubject && SUBJECT_LOADING[selectedSubject]
                    ? SUBJECT_LOADING[selectedSubject]
                    : getRandomLoadingMessage()}
                </p>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="flex gap-2 flex-wrap mb-3 flex-shrink-0">
            {[
              "Jelaskan hukum Newton 1, 2, 3",
              "Apa itu fotosintesis?",
              "Buatkan contoh soal trigonometri",
              "Cara menghitung integral dasar",
            ].map((s) => (
              <button
                key={s}
                onClick={() => handleSuggestionClick(s)}
                className="px-3 py-1.5 rounded-full bg-white border border-brand-100/50 text-xs text-slate-600 hover:bg-brand-50 hover:border-brand-200 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex-1 flex items-center gap-2 bg-white rounded-2xl border border-brand-100/50 px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-brand-200 focus-within:border-transparent transition-all">
            <button className="p-1.5 text-slate-400 hover:text-brand-500 transition-colors">
              <Paperclip className="h-5 w-5" />
            </button>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={selectedSubject ? `Tanya tentang ${selectedSubject}...` : "Tanya materi apapun..."}
              disabled={isTyping}
              className="flex-1 bg-transparent text-sm py-1.5 focus:outline-none text-slate-800 placeholder:text-slate-400"
            />
            <button className="p-1.5 text-slate-400 hover:text-brand-500 transition-colors">
              <Mic className="h-5 w-5" />
            </button>
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="h-11 w-11 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-brand-200 transition-all flex-shrink-0"
          >
            <Send className="h-5 w-5 text-white" />
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
