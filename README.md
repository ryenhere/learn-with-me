# learningwithme.ai

> Your Personal AI Learning Companion

**learningwithme.ai** is a production-grade AI education platform built with React, Vite, Tailwind CSS, Firebase Auth, Midtrans payments, and Mistral AI.

---

## 🚀 Quick Start

```bash
# Install
npm install

# Configure environment
cp .env.example .env
# → Fill in real values in .env

# Develop
npm run dev

# Build
npm run build
```

---

## 📁 Project Structure

```
src/
├── components/     # Reusable UI (Navbar, Sidebar, AppLayout, ErrorBoundary, PremiumRenderer, ToastProvider...)
├── pages/          # 20+ pages (Landing, Dashboard, AITutor, Quiz, Checkout, Settings, CognitiveMirror...)
├── context/        # AuthContext, SubscriptionContext, UsageContext
├── services/       # Mistral AI, Midtrans, AI optimizer, barrier, compressor, sanitizer, monitoring, motion-engine
├── hooks/          # useDevice, useAction
├── utils/          # Validation, tax calculation, plans
├── config/         # Environment configuration
├── lib/            # Firebase initialization
```

---

## 🔧 Environment Variables

Copy `.env.example` → `.env` and fill in:

| Variable | Purpose |
|----------|---------|
| `VITE_MISTRAL_API_KEY` | Mistral AI key |
| `VITE_FIREBASE_*` | Firebase project config |
| `VITE_MIDTRANS_CLIENT_KEY` | Midtrans Snap client key |
| `VITE_MIDTRANS_MERCHANT_ID` | Midtrans merchant ID |
| `VITE_APP_URL` | App canonical URL |
| `VITE_SENTRY_DSN` | Sentry monitoring (optional) |

⚠️ **SERVER KEY** (`MIDTRANS_SERVER_KEY`) — backend only, never `VITE_` prefixed.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 7, TypeScript |
| Styling | Tailwind CSS 4, Framer Motion |
| Auth | Firebase Authentication (Google OAuth) |
| AI | Mistral (`mistral-small-latest`) |
| Payments | Midtrans Snap (QRIS, ShopeePay) |
| Monitoring | Sentry (optional), custom monitoring service |

---

## 📦 Features

- **AI Tutor Chat** — streaming, subject filters, progressive disclosure
- **AI Summarizer** — 4 modes (Quick, Exam Notes, Bullet, Detailed)
- **Quiz Generator** — auto-graded, dynamic difficulty
- **Flashcard AI** — 3D flip, mastery tracking, spaced repetition
- **Document AI** — PDF/DOCX/TXT upload + analyze + summarize
- **Study Planner** — AI-generated weekly plans
- **Analytics Dashboard** — area, radar, bar, pie charts (Recharts)
- **Cognitive Mirror™** — AI learning personality analysis
- **Weakness Prediction™** — predictive weak topic detection
- **Exam Simulator** — timed exams with auto-scoring
- **Multi-Tier Subscription** — Free / Regular / Pro / Master

---

## 🚢 Deployment

### Vercel (Recommended)

```bash
# Push to GitHub
git add .
git commit -m "Production ready"
git push

# Import repo in Vercel dashboard
# Add environment variables in Settings → Environment Variables
# Deploy
```

The included `vercel.json` handles SPA rewrites, security headers (HSTS, X-Frame-Options, XSS-Protection), and cache policies.

---

## 📄 License

MIT © 2026 learningwithme.ai
