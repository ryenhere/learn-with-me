const MISTRAL_API_KEY = import.meta.env.VITE_MISTRAL_API_KEY || "";
const BASE_URL = "https://api.mistral.ai/v1/chat/completions";
const MODEL = "mistral-small-latest";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface MistralResponse {
  choices: {
    message: {
      content: string;
    };
  }[];
}

export async function chat(
  messages: ChatMessage[],
  options?: { temperature?: number; maxTokens?: number }
): Promise<string> {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${MISTRAL_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Mistral API error ${res.status}: ${err}`);
  }

  const data: MistralResponse = await res.json();
  return data.choices[0]?.message?.content ?? "";
}

export async function chatStream(
  messages: ChatMessage[],
  onChunk: (text: string) => void,
  options?: { temperature?: number }
): Promise<string> {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${MISTRAL_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: 2048,
      stream: true,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Mistral API error ${res.status}: ${err}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));
    for (const line of lines) {
      const json = line.slice(6);
      if (json === "[DONE]") continue;
      try {
        const parsed = JSON.parse(json);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) {
          fullText += content;
          onChunk(content);
        }
      } catch {}
    }
  }

  return fullText;
}

// ── Specialized helpers ──

const SYSTEM_TUTOR =
  "Kamu adalah AI Tutor learningwithme.ai. Fokus pada pembelajaran akademik (Matematika, Sains, Bahasa, Sejarah). JANGAN PERNAH membuat kode/programming/script. Jawab singkat, Bahasa Indonesia, markdown, step-by-step.";

export async function tutorChat(
  userMessage: string,
  history: { role: "user" | "assistant"; content: string }[] = []
): Promise<string> {
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_TUTOR },
    ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    { role: "user", content: userMessage },
  ];
  return chat(messages, { temperature: 0.7, maxTokens: 2048 });
}

export async function tutorChatStream(
  userMessage: string,
  onChunk: (text: string) => void,
  history: { role: "user" | "assistant"; content: string }[] = []
): Promise<string> {
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_TUTOR },
    ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    { role: "user", content: userMessage },
  ];
  return chatStream(messages, onChunk, { temperature: 0.7 });
}

export async function summarize(
  text: string,
  mode: "quick" | "exam" | "bullet" | "detailed"
): Promise<string> {
  const prompts: Record<string, string> = {
    quick:
      "Buat rangkuman SINGKAT (2-3 paragraf) dari teks berikut dalam Bahasa Indonesia. Pertahankan inti materi.",
    exam:
      "Buat CATATAN UJIAN (Exam Notes) dari teks berikut dalam Bahasa Indonesia. Gunakan format markdown dengan heading, bold, dan bullet points. Highlight poin-poin penting untuk ujian.",
    bullet:
      "Buat rangkuman dalam bentuk BULLET POINTS terstruktur dari teks berikut. Gunakan Bahasa Indonesia. Pakai format markdown dengan daftar dan sub-daftar.",
    detailed:
      "Buat rangkuman LENGKAP dan DETAIL dari teks berikut dalam Bahasa Indonesia. Pertahankan semua konsep penting, definisi, dan hubungan antar konsep.",
  };

  const messages: ChatMessage[] = [
    { role: "system", content: "Kamu adalah AI peringkas materi belajar. Output dalam Bahasa Indonesia dengan format markdown." },
    { role: "user", content: `${prompts[mode]}\n\nTeks:\n${text}` },
  ];
  return chat(messages, { temperature: 0.3, maxTokens: 2048 });
}

export async function generateQuiz(
  topic: string,
  difficulty: string,
  count: number
): Promise<
  {
    question: string;
    type: "multiple" | "truefalse";
    options: string[];
    correct: number;
    explanation: string;
  }[]
> {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `Kamu adalah AI pembuat soal ujian. Output HARUS dalam format JSON array. Setiap elemen punya: question (string), type ("multiple" atau "truefalse"), options (array string, 4 untuk multiple, 2 ["True","False"] untuk truefalse), correct (number index jawaban benar), explanation (string pembahasan dalam Bahasa Indonesia).`,
    },
    {
      role: "user",
      content: `Buat ${count} soal pilihan ganda/true-false tentang "${topic}" dengan tingkat kesulitan ${difficulty} untuk pelajar Indonesia. Soal dan pembahasan dalam Bahasa Indonesia. Output HANYA JSON array, tidak perlu teks lain.`,
    },
  ];

  const raw = await chat(messages, { temperature: 0.8, maxTokens: 4096 });
  const jsonStr = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(jsonStr);
}

export async function generateFlashcards(
  topic: string,
  count: number
): Promise<{ front: string; back: string; topic: string }[]> {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `Kamu adalah AI pembuat flashcard belajar. Output HARUS dalam format JSON array. Setiap flashcard punya: front (pertanyaan/konsep, string), back (jawaban/penjelasan, string), topic (kategori/topik, string).`,
    },
    {
      role: "user",
      content: `Buat ${count} flashcard tentang "${topic}" untuk pelajar Indonesia. Front berisi pertanyaan/konsep, back berisi jawaban/penjelasan singkat. Bahasa Indonesia. Output HANYA JSON array.`,
    },
  ];

  const raw = await chat(messages, { temperature: 0.7, maxTokens: 4096 });
  const jsonStr = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(jsonStr);
}

export async function generateStudyPlan(
  targetExam: string,
  availableDays: number,
  weakSubjects: string[]
): Promise<{
  plan: { day: string; tasks: { title: string; time: string; subject: string }[] }[];
  milestones: { label: string; date: string; progress: number }[];
}> {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `Kamu adalah AI Study Planner untuk pelajar Indonesia. Output HARUS JSON dengan format: { "plan": [{ "day": "Hari", "tasks": [{"title":"...", "time":"08:00-09:30", "subject":"..."}] }], "milestones": [{"label":"...", "date":"...", "progress":0}] }.`,
    },
    {
      role: "user",
      content: `Buat study plan untuk persiapan "${targetExam}" selama ${availableDays} hari. Mata pelajaran lemah: ${weakSubjects.join(", ")}. Bahasa Indonesia. Output HANYA JSON.`,
    },
  ];

  const raw = await chat(messages, { temperature: 0.7, maxTokens: 4096 });
  const jsonStr = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(jsonStr);
}

export async function analyzeDocument(
  docName: string,
  question: string,
  context?: string
): Promise<string> {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: "Kamu adalah AI yang membantu menganalisis dokumen belajar. Jawab dalam Bahasa Indonesia yang mudah dipahami. Gunakan format markdown.",
    },
    {
      role: "user",
      content: context
        ? `Dokumen: ${docName}\n\nIsi dokumen:\n${context}\n\nPertanyaan: ${question}`
        : `Dokumen: ${docName}\n\nPertanyaan: ${question}\n\n(Jawab berdasarkan pengetahuan umum jika konten dokumen tidak tersedia)`,
    },
  ];
  return chat(messages, { temperature: 0.5, maxTokens: 2048 });
}
