// ── Premium AI Experience: Loading messages, time-aware greetings ──

export function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Selamat malam 🌙";
  if (hour < 11) return "Selamat pagi ☀️";
  if (hour < 15) return "Selamat siang 🌤️";
  if (hour < 18) return "Selamat sore 🌅";
  return "Selamat malam 🌙";
}

export function getMotivationLine(): string {
  const lines = [
    "Konsistensi adalah kunci keberhasilan.",
    "Setiap langkah kecil membawamu lebih dekat ke tujuan.",
    "Belajar hari ini, sukses esok hari.",
    "Orang sukses tidak pernah berhenti belajar.",
    "Jadikan belajar sebagai kebiasaan, bukan beban.",
    "Hari ini lebih baik dari kemarin.",
    "Kesalahan adalah guru terbaik.",
    "Fokus pada progres, bukan kesempurnaan.",
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

export const AI_LOADING_MESSAGES = [
  "Memahami pertanyaan kamu...",
  "Menganalisis materi terkait...",
  "Menyusun penjelasan terbaik...",
  "Mencari contoh yang relevan...",
  "Merangkum konsep kunci...",
  "Menyiapkan penjelasan step-by-step...",
  "Mengolah data pembelajaran...",
  "Menyusun analogi sederhana...",
  "Memeriksa akurasi jawaban...",
  "Meramu penjelasan yang mudah dipahami...",
];

export const AI_LOADING_MESSAGES_QUICK = [
  "Menganalisis...",
  "Memproses...",
  "Berpikir...",
  "Menyusun...",
];

export function getRandomLoadingMessage(quick = false): string {
  const pool = quick ? AI_LOADING_MESSAGES_QUICK : AI_LOADING_MESSAGES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export const SUBJECT_LOADING: Record<string, string> = {
  Matematika: "Menghitung solusi terbaik...",
  Fisika: "Menganalisis fenomena fisika...",
  Kimia: "Menyusun reaksi yang tepat...",
  Biologi: "Mempelajari sistem kehidupan...",
  Sejarah: "Menelusuri peristiwa masa lalu...",
  Ekonomi: "Menganalisis data ekonomi...",
  Geografi: "Memahami bentang alam...",
};
