import { useState } from "react";
import { motion } from "framer-motion";
import AppLayout from "../components/AppLayout";
import { analyzeDocument } from "../services/mistral";
import {
  Upload,
  FileText,
  File,
  Sparkles,
  MessageCircle,
  Brain,
  Layers,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface DocEntry {
  id: number;
  name: string;
  size: string;
  date: string;
  pages: number;
  content?: string;
}

const DEMO_DOCS: DocEntry[] = [
  { id: 1, name: "BAB-3-Hukum-Newton.pdf", size: "2.4 MB", date: "12 Mei 2026", pages: 24, content: "Hukum Newton 1: Inersia. Benda diam tetap diam, benda bergerak tetap bergerak jika resultan gaya nol.\nHukum Newton 2: F = m × a. Percepatan berbanding lurus dengan gaya dan berbanding terbalik dengan massa.\nHukum Newton 3: Aksi-Reaksi. F_aksi = -F_reaksi." },
  { id: 2, name: "Ringkasan-Biologi-Sel.docx", size: "856 KB", date: "10 Mei 2026", pages: 8, content: "Sel adalah unit terkecil kehidupan. Terdiri dari membran sel, sitoplasma, dan inti sel (nukleus).\nOrganel: mitokondria (respirasi), ribosom (sintesis protein), retikulum endoplasma (transportasi), badan Golgi (sekresi).\nFotosintesis terjadi di kloroplas pada sel tumbuhan." },
];

export default function Documents() {
  const [docs, setDocs] = useState<DocEntry[]>(DEMO_DOCS);
  const [uploading, setUploading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<number | null>(null);
  const [chatMessages, setChatMessages] = useState<{ role: string; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = () => {
    setUploading(true);
    setTimeout(() => {
      const newDoc: DocEntry = {
        id: Date.now(),
        name: `Materi-Baru-${docs.length + 1}.pdf`,
        size: `${(Math.random() * 5 + 0.5).toFixed(1)} MB`,
        date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
        pages: Math.floor(Math.random() * 30) + 5,
      };
      setDocs([newDoc, ...docs]);
      setUploading(false);
    }, 1500);
  };

  const handleDocClick = (id: number) => {
    setSelectedDoc(id);
    setError("");
    const doc = docs.find((d) => d.id === id);
    setChatMessages([
      {
        role: "assistant",
        text: `📄 Dokumen **"${doc?.name}"** siap dianalisis.\n\nKamu bisa:\n• Tanya isi dokumen\n• Minta rangkuman\n• Generate quiz\n• Buat flashcards\n\nApa yang ingin kamu lakukan?`,
      },
    ]);
  };

  const handleChatSend = async () => {
    if (!chatInput.trim() || loading || !selectedDoc) return;
    const userText = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: "user", text: userText }]);
    setChatInput("");
    setLoading(true);
    setError("");

    const doc = docs.find((d) => d.id === selectedDoc);

    try {
      const response = await analyzeDocument(doc?.name || "Dokumen", userText, doc?.content);
      setChatMessages((prev) => [...prev, { role: "assistant", text: response }]);
    } catch (err: any) {
      setError(err.message || "Gagal menganalisis dokumen.");
      setChatMessages((prev) => [...prev, { role: "assistant", text: "⚠️ Maaf, terjadi kesalahan. Silakan coba lagi." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6 animate-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Document AI</h1>
          <p className="text-sm text-slate-500 mt-1">Upload PDF, DOCX, PPTX, TXT lalu chat, rangkum, dan generate latihan dengan AI</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Document List */}
          <div className="lg:col-span-1 space-y-4">
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="w-full border-2 border-dashed border-brand-200 rounded-2xl p-8 text-center hover:bg-brand-50/50 transition-colors"
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="h-8 w-8 text-brand-500 animate-spin" />
                  <span className="text-sm text-brand-700 font-medium">Uploading...</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-brand-50 flex items-center justify-center">
                    <Upload className="h-5 w-5 text-brand-500" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Upload Dokumen</span>
                  <span className="text-xs text-slate-400">PDF, DOCX, PPTX, TXT</span>
                </div>
              )}
            </button>

            <div className="space-y-2">
              {docs.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => handleDocClick(doc.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    selectedDoc === doc.id ? "border-brand-300 bg-brand-50 shadow-sm" : "border-brand-100/50 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-rose-50 flex items-center justify-center">
                      <FileText className="h-4 w-4 text-rose-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">{doc.name}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>{doc.size}</span><span>•</span><span>{doc.pages} hlm</span><span>•</span><span>{doc.date}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Doc Chat */}
          <div className="lg:col-span-2">
            {!selectedDoc ? (
              <div className="glass-card p-12 text-center">
                <div className="h-20 w-20 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <File className="h-10 w-10 text-slate-300" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700 mb-2">Pilih atau Upload Dokumen</h3>
                <p className="text-sm text-slate-500 max-w-xs mx-auto">Upload dokumen lalu chat dengan AI untuk memahami isinya</p>
              </div>
            ) : (
              <div className="glass-card flex flex-col h-[500px]">
                <div className="flex items-center justify-between p-4 border-b border-brand-100/30">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-rose-500" />
                    <span className="text-sm font-medium text-slate-800 truncate max-w-[200px]">
                      {docs.find((d) => d.id === selectedDoc)?.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { setChatInput("Rangkum dokumen ini"); }}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5 inline mr-1" />Rangkum
                    </button>
                    <button
                      onClick={() => { setChatInput("Buatkan 3 soal quiz dari dokumen ini"); }}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <Brain className="h-3.5 w-3.5 inline mr-1" />Quiz
                    </button>
                    <button
                      onClick={() => { setChatInput("Buatkan flashcards dari dokumen ini"); }}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <Layers className="h-3.5 w-3.5 inline mr-1" />Flashcard
                    </button>
                    <button onClick={() => { setSelectedDoc(null); setChatMessages([]); }} className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="mx-4 mt-3 p-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs text-red-700">
                    <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                    {error}
                    <button onClick={() => setError("")} className="ml-auto text-red-400">✕</button>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {chatMessages.map((msg, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
                      {msg.role === "assistant" && (
                        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                          <Sparkles className="h-3.5 w-3.5 text-white" />
                        </div>
                      )}
                      <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                        msg.role === "user" ? "bg-brand-500 text-white" : "bg-slate-50 text-slate-700 border border-brand-100/20"
                      }`}>
                        <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                      </div>
                    </motion.div>
                  ))}

                  {loading && (
                    <div className="flex items-center gap-3">
                      <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
                        <Loader2 className="h-3.5 w-3.5 text-white animate-spin" />
                      </div>
                      <div className="bg-slate-50 rounded-2xl px-4 py-2.5 border border-brand-100/20 flex items-center gap-1.5">
                        <div className="typing-dot h-2 w-2 rounded-full bg-brand-400" />
                        <div className="typing-dot h-2 w-2 rounded-full bg-brand-400" />
                        <div className="typing-dot h-2 w-2 rounded-full bg-brand-400" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 border-t border-brand-100/30">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleChatSend()}
                      placeholder="Tanya tentang dokumen ini..."
                      disabled={loading}
                      className="flex-1 px-4 py-2 rounded-xl border border-brand-100/50 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-transparent"
                    />
                    <button
                      onClick={handleChatSend}
                      disabled={!chatInput.trim() || loading}
                      className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center disabled:opacity-50"
                    >
                      <MessageCircle className="h-4 w-4 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
