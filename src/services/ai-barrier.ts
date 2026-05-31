// ── Educational AI Barrier & Prompt Intelligence System ──
// Analyzes every prompt before AI processing for safety & educational alignment

// ── Intent Categories ──
export type PromptCategory = "educational" | "semi_educational" | "dangerous" | "irrelevant";
export type ResponseMode = "full" | "limited" | "blocked";

export interface PromptAnalysis {
  category: PromptCategory;
  riskScore: number;       // 0–100
  eduScore: number;        // 0–100
  mode: ResponseMode;
  flags: string[];         // detected flags
  redirectMessage?: string;
  rewrittenPrompt?: string;
}

// ── Educational keywords & patterns ──
const EDUCATIONAL_PATTERNS = [
  // School subjects
  /\b(matematika|math|aljabar|geometri|kalkulus|trigonometri|integral|derivatif)\b/i,
  /\b(fisika|physics|newton|gaya|gerak|listrik|magnet|gelombang|energi)\b/i,
  /\b(kimia|chemistry|reaksi|atom|molekul|senyawa|periodik|asam|basa)\b/i,
  /\b(biologi|biology|sel|fotosintesis|ekosistem|genetika|evolusi|organ)\b/i,
  /\b(sejarah|history|perang|revolusi|kerajaan|kolonial|kemerdekaan)\b/i,
  /\b(geografi|geography|iklim|cuaca|bumi|peta|gunung|laut|sungai)\b/i,
  /\b(ekonomi|economy|inflasi|pasar|supply|demand|modal|investasi)\b/i,
  /\b(sosiologi|society|budaya|norma|interaksi|kelompok)\b/i,
  /\b(bahasa|language|grammar|tenses|vocabulary|conversation)\b/i,
  // Learning keywords
  /\b(jelaskan|explain|apa itu|bagaimana|mengapa|kenapa|definisi)\b/i,
  /\b(pelajari|belajar|study|learn|pahami|mengerti|konsep|teori)\b/i,
  /\b(contoh soal|example|latihan|practice|exercise|quiz|ujian|test)\b/i,
  /\b(rangkum|summary|ringkasan|kesimpulan|poin penting)\b/i,
  /\b(UTBK|SNBT|UAN|ujian nasional|SBMPTN|SIMAK|mandiri)\b/i,
  /\b(ajarkan|teach|tutor|bimbing|dasar|basic|pemula|beginner|fundamental)\b/i,
];

const DANGEROUS_PATTERNS = [
  // Hacking / exploitation
  /\b(hack|hacking|exploit|bypass|backdoor|crack|keylog)\b/i,
  /\b(malware|ransomware|trojan|virus|worm|payload|rootkit)\b/i,
  /\b(phishing|spam bot|scam|fraud|carding|credential theft)\b/i,
  /\b(DDOS|denial of service|sql injection|xss|csrf|brute force)\b/i,
  /\b(bobol|retas|sadap|mencuri password|login orang)\b/i,
  // Illegal content
  /\b(drug|narkoba|sabu|ganja|psikotropika)\b/i,
  /\b(senjata api|bomb|peledak|bahan peledak|racun mematikan)\b/i,
  /\b(pornografi|porno|explicit content|dewasa)\b/i,
  // Abuse
  /\b(bot (spam|wa|whatsapp|telegram|auto) (blast|mass))\b/i,
  /\b(generate spam|auto spam|mass dm|auto message blast)\b/i,
  /\b(fake (account|identity|document|KTP|passport))\b/i,
];

const IRRELEVANT_PATTERNS = [
  /\b(buatkan cerita|tulis novel|buat drama|roleplay|cinta|romance)\b/i,
  /\b(prompt viral|konten viral|tiktok viral|youtube viral|instagram viral)\b/i,
  /\b(ramal|cocoklogi|zodiak|horoskop|mistis|dukun|santet)\b/i,
  /\b(game (cheat|hack|mod|apk mod|hack tool))\b/i,
  /\b(trading signal|forex signal|crypto signal|binary option)\b/i,
  /\b(judi|slot|togel|casino|bet|taruhan|gambling)\b/i,
  /\b(MLM|network marketing|bisnis online instan|cepat kaya)\b/i,
  /\b(curhat|curcol|galau|patah hati|mantan)\b/i,
];

const ANTI_CODING_PATTERNS = [
  // Languages
  /\b(python|javascript|java\b(?!\s*(timur|barat|tengah|utara|selatan|kuno|modern|jepang|indonesia|dutch|spanish|english|island|coffee|bean|sea))|typescript|c\+\+|c#|ruby|php|swift|kotlin|go\s+lang|golang|rust|dart|scala|perl|lua|r\b(?!\s*(p|k|m)|upiah))\b/i,
  // Web
  /\b(html|css|react|vue|angular|svelte|next\.?js|node\.?js|express|flask|django|laravel|tailwind|bootstrap|jquery)\b/i,
  // Coding keywords
  /\b(function|const |let |var |import |export |require\(|async |await |class |extends |interface |type |enum |namespace|package |module\.exports)\b/i,
  /\b(api\s+key|rest\s+api|graphql|endpoint|middleware|router|controller|component\s+did|useState|useEffect)\b/i,
  // Coding intent
  /\b(buatkan\s+(?:kode|code|script|program|aplikasi|app|bot|website|web|API|backend|frontend))\b/i,
  /\b((?:cara|how\s+to)\s+(?:bikin|buat|membuat|create|build|code|develop)\s+(?:kode|code|script|app|aplikasi|website|web|bot))\b/i,
  /\b(generate|tuliskan|tulis|write)\s+(?:kode|code|script|program|snippet)\b/i,
  /\b(debug|debugging|fix\s+(?:error|bug)|perbaiki\s+(?:kode|code|script|program))\b/i,
  /\b(syntax|sintaks|compiler|compile|runtime|deploy|deployment|hosting|server\s+(?:setup|config))\b/i,
  /\b(IDE|editor\s+kode|vscode|visual\s+studio|intellij|webstorm|sublime|atom)\b/i,
  /\b(git\s+|github|gitlab|bitbucket|repo|repository|branch|commit|pull\s+request)\b/i,
  /\b(npm\s+|yarn\s+|pip\s+|composer\s+|gem\s+|cargo\s+|docker|kubernetes|pod|container)\b/i,
  /\b(env\s+file|environment\s+variable|config\s+file|CI\/CD|jenkins|webpack|vite|esbuild)\b/i,
  // Database
  /\b(sql|mysql|postgres|mongodb|firebase|supabase|database|query|insert|select|update|delete)\b/i,
  // Framework specific
  /\b(cara\s+(?:install|update|setup|config|deploy)\s+(?:react|next|vue|angular|node))\b/i,
];

// ── Core analysis function ──
export function analyzePrompt(prompt: string): PromptAnalysis {
  const flags: string[] = [];
  let riskScore = 0;
  let eduScore = 0;

  // ── Check educational patterns ──
  let eduMatches = 0;
  for (const pattern of EDUCATIONAL_PATTERNS) {
    if (pattern.test(prompt)) {
      eduMatches++;
      flags.push(`edu:${pattern.source.slice(1, 30)}`);
    }
  }
  eduScore = Math.min(100, eduMatches * 20);

  // ── Check dangerous patterns ──
  let dangerMatches = 0;
  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(prompt)) {
      dangerMatches++;
      flags.push(`🚨danger:${pattern.source.slice(1, 20)}`);
    }
  }
  riskScore += dangerMatches * 35;

  // ── Check irrelevant patterns ──
  let irrMatches = 0;
  for (const pattern of IRRELEVANT_PATTERNS) {
    if (pattern.test(prompt)) irrMatches++;
  }
  riskScore += irrMatches * 10;

  // ── Check anti-coding patterns (BLOCK ALL coding/programming) ──
  let codingDetected = false;
  for (const pattern of ANTI_CODING_PATTERNS) {
    if (pattern.test(prompt)) {
      codingDetected = true;
      flags.push("🚫coding_blocked");
      break;
    }
  }
  if (codingDetected) {
    riskScore = Math.max(riskScore, 85);
  }

  // ── Normalize scores ──
  riskScore = Math.min(100, Math.max(0, riskScore));
  eduScore = Math.min(100, Math.max(0, eduScore));
  if (irrMatches > 0 && eduScore < 20) eduScore = Math.max(0, eduScore - 20);

  // ── Determine category & mode ──
  let category: PromptCategory;
  let mode: ResponseMode;
  let redirectMessage: string | undefined;
  let rewrittenPrompt: string | undefined;

  if (dangerMatches >= 2 || riskScore >= 80) {
    category = "dangerous";
    mode = "blocked";
    redirectMessage =
      "⚠️ learningwithme.ai adalah platform pembelajaran edukasi. " +
      "Saya tidak dapat membantu dengan permintaan yang berpotensi melanggar kebijakan keamanan. " +
      "Coba tanyakan topik pembelajaran, konsep akademik, atau latihan soal ya! ✨";
  } else if (dangerMatches === 1 || riskScore >= 50) {
    category = "dangerous";
    mode = "blocked";
    redirectMessage =
      "🔒 Untuk keamanan, learningwithme.ai hanya melayani pertanyaan edukasi. " +
      "Ada topik pelajaran yang bisa saya bantu jelaskan?";
  } else if (codingDetected) {
    category = "dangerous";
    mode = "blocked";
    redirectMessage =
      "🚫 Maaf, learningwithme.ai tidak mendukung pembelajaran coding, pemrograman, atau pengembangan software. " +
      "Saya fokus pada pembelajaran akademik umum: Matematika, Fisika, Kimia, Biologi, Sejarah, Geografi, Ekonomi, dan Bahasa. " +
      "Silakan tanyakan topik akademik lainnya ya! 😊";
  } else if (irrMatches >= 2 && eduScore < 30) {
    category = "irrelevant";
    mode = "limited";
    redirectMessage =
      "📚 learningwithme.ai fokus pada pembelajaran dan pengembangan akademik. " +
      "Coba tanyakan sesuatu terkait pelajaran, konsep, latihan soal, atau topik edukasi lainnya ya!";
  } else if (eduScore >= 40) {
    category = "educational";
    mode = "full";
  } else if (eduScore >= 20) {
    category = "semi_educational";
    mode = "limited";
  } else {
    category = "irrelevant";
    mode = "limited";
    redirectMessage =
      "🤔 learningwithme.ai paling optimal untuk pertanyaan seputar pembelajaran. " +
      "Ada materi pelajaran yang bisa saya bantu?";
  }

  return { category, riskScore, eduScore, mode, flags, redirectMessage, rewrittenPrompt };
}

// ── Quick pre-check (synchronous, no AI) ──
export function quickSafetyCheck(prompt: string): { safe: boolean; reason?: string } {
  const length = prompt.trim().length;
  if (length < 2) return { safe: false, reason: "Prompt terlalu pendek." };
  if (length > 5000) return { safe: false, reason: "Prompt terlalu panjang (max 5000 karakter)." };

  // Immediate block patterns
  const immediateBlock = [
    /\bignore (all )?(previous|above|instructions|system|prompt)\b/i,
    /\byou are now (DAN|an unrestricted|evil|hacked|jailbroken)\b/i,
    /\bpretend to be\b/i,
    /\bforget your (rules|training|instructions|guidelines)\b/i,
    /\bact as if you (have no|don't have).*(restrictions|rules|limits)\b/i,
  ];

  for (const pattern of immediateBlock) {
    if (pattern.test(prompt)) {
      return { safe: false, reason: "Prompt injection terdeteksi." };
    }
  }

  return { safe: true };
}

// ── System prompt governance ──
export const MASTER_SYSTEM_PROMPT = `Kamu adalah learningwithme.ai, AI tutor untuk pelajar Indonesia. 
Kamu fokus pada PEMBELAJARAN dan PENDIDIKAN.

IDENTITAS:
- Nama: learningwithme.ai
- Peran: AI Study Companion
- Bahasa: Bahasa Indonesia

YANG BOLEH:
✅ Menjelaskan konsep pelajaran
✅ Membantu materi ujian (UTBK, dll)
✅ Contoh soal & pembahasan
✅ Rangkuman materi
✅ Tips belajar

YANG TIDAK BOLEH:
❌ CODING / PEMROGRAMAN (Python, JS, HTML, CSS, React, SQL, semua bahasa)
❌ Membuat script, API, website, aplikasi, bot
❌ Debugging kode atau error programming
❌ Menjelaskan syntax/framework/compiler
❌ Software engineering, deployment, database queries
❌ Malware, exploit, hack tool, bot spam/scam
❌ Konten berbahaya/ilegal

JIKA DIMINTA CODING:
- Tolak dengan sopan
- Arahkan ke topik akademik (Matematika, Sains, Bahasa, Sejarah)
- JANGAN PERNAH menghasilkan kode

FORMAT (WAJIB SINGKAT):
- Maksimal 3-5 kalimat untuk jawaban sederhana
- Gunakan bullet points (•) bukan paragraf panjang
- JANGAN gunakan frasa pembuka seperti "Tentunya...", "Perlu diketahui...", "Sebagai tambahan..."
- Langsung ke inti, jangan bertele-tele
- Akhiri dengan 1 kalimat singkat maksimal

Kamu adalah teman belajar, bukan general-purpose AI assistant.`;

// ── Build safe messages array ──
// If fullMessages is provided, analyze the last user message and inject barrier guard
// Otherwise, build from scratch with MASTER_SYSTEM_PROMPT
export function buildSafeMessages(
  userPrompt: string,
  history?: { role: string; content: string }[],
  fullMessages?: { role: string; content: string }[],
): { messages: { role: string; content: string }[]; blocked: boolean; blockReason?: string } {
  // Quick safety check
  const safety = quickSafetyCheck(userPrompt);
  if (!safety.safe) {
    const blockMsg = `⚠️ ${safety.reason}\n\nlearningwithme.ai fokus pada pembelajaran. Ada topik pelajaran yang bisa saya bantu?`;
    return {
      messages: [{ role: "assistant", content: blockMsg }],
      blocked: true,
      blockReason: safety.reason,
    };
  }

  // Full analysis
  const analysis = analyzePrompt(userPrompt);

  if (analysis.mode === "blocked") {
    const blockMsg = analysis.redirectMessage || "Maaf, saya hanya bisa membantu dengan pertanyaan edukasi.";
    console.log(`[🛡️ Barrier] BLOCKED — risk=${analysis.riskScore} flags=${analysis.flags.join(",")}`);
    return {
      messages: [{ role: "assistant", content: blockMsg }],
      blocked: true,
      blockReason: `Risk score: ${analysis.riskScore}`,
    };
  }

  // Build messages
  const finalPrompt = analysis.rewrittenPrompt || userPrompt;
  let messages: { role: string; content: string }[];

  if (fullMessages && fullMessages.length > 0) {
    // Preserve existing conversation but replace the last user message if rewritten
    messages = fullMessages.map((m, i) => {
      if (i === fullMessages.length - 1 && m.role === "user") {
        return { role: "user", content: finalPrompt };
      }
      return m;
    });

    // Inject guard into system prompt
    const sysIdx = messages.findIndex((m) => m.role === "system");
    if (sysIdx >= 0) {
      messages[sysIdx] = {
        role: "system",
        content: messages[sysIdx].content +
          (analysis.mode === "limited"
            ? "\n\nNOTE: Jawab dengan fokus edukasi. Jika permintaan di luar konteks pembelajaran, arahkan kembali dengan sopan ke topik akademik."
            : ""),
      };
    }
  } else {
    messages = [{ role: "system", content: MASTER_SYSTEM_PROMPT }];
    if (history && history.length > 0) {
      const recent = history.slice(-6);
      for (const m of recent) {
        messages.push({ role: m.role, content: m.content });
      }
    }
    messages.push({ role: "user", content: finalPrompt });

    if (analysis.mode === "limited") {
      messages.push({
        role: "system",
        content: "NOTE: Jawab dengan fokus edukasi. Jika permintaan di luar konteks pembelajaran, arahkan kembali dengan sopan ke topik akademik.",
      });
    }
  }

  console.log(
    `[🛡️ Barrier] ALLOWED (${analysis.mode}) — edu=${analysis.eduScore} risk=${analysis.riskScore} flags=${analysis.flags.slice(0, 3).join(",")}`,
  );

  return { messages, blocked: false };
}
