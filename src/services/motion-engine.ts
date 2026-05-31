// ── Ultra Smooth Motion Engine ──
// Centralized spring configs, stagger presets, GPU-safe animation rules

// ── Spring physics presets ──
export const spring = {
  // Buttons, toggles, small interactive elements
  snappy: { type: "spring" as const, stiffness: 500, damping: 35 },
  // Cards, modals, medium transitions
  smooth: { type: "spring" as const, stiffness: 300, damping: 30 },
  // Page transitions, large motions
  gentle: { type: "spring" as const, stiffness: 200, damping: 28 },
  // Floating ambient motion
  float: { type: "spring" as const, stiffness: 120, damping: 20 },
  // For elements that should feel "magnetic"
  magnetic: { type: "spring" as const, stiffness: 400, damping: 25 },
} as const;

// ── Duration presets (in seconds) ──
export const duration = {
  instant: 0.1,
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
  cinematic: 0.6,
  reveal: 0.8,
} as const;

// ── Stagger presets ──
export const stagger = {
  // Quick stagger for cards in a grid
  cards: (index: number) => index * 0.06,
  // Slower for list items
  list: (index: number) => index * 0.08,
  // Cinematic for hero sections
  hero: (index: number) => index * 0.12,
  // Very slow for premium reveals
  premium: (index: number) => index * 0.15,
} as const;

// ── Fade-in variants (reusable) ──
export const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: duration.reveal, ease: [0.22, 1, 0.36, 1] } },
};

export const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

export const fadeInScale = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
};

export const slideInLeft = {
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0 },
};

export const slideInRight = {
  hidden: { opacity: 0, x: 30 },
  visible: { opacity: 1, x: 0 },
};

// ── Card hover (GPU-safe: transform + box-shadow only) ──
export const cardHover = {
  whileHover: {
    y: -6,
    scale: 1.02,
    boxShadow: "0 20px 50px rgba(0,0,0,0.08), 0 0 0 1px rgba(30,110,245,0.06)",
    transition: { duration: duration.normal },
  },
  whileTap: {
    scale: 0.98,
    transition: { duration: duration.fast },
  },
};

// ── Button hover (magnetic + elastic) ──
export const buttonHover = {
  whileHover: {
    scale: 1.03,
    boxShadow: "0 12px 30px rgba(30,110,245,0.2)",
    transition: { duration: duration.fast },
  },
  whileTap: {
    scale: 0.97,
    transition: { duration: duration.instant },
  },
};

// ── Reduced motion check ──
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// ── Adaptive duration (halves if reduced motion) ──
export function adaptive(key: keyof typeof duration): number {
  return prefersReducedMotion() ? duration[key] * 0.3 : duration[key];
}

// ── GPU-safe transform interpolation ──
// Always use `transform` + `opacity` for 60fps — never `width`/`height`/`top`/`left`
export const gpuSafe = {
  initial: { opacity: 0, transform: "translateY(16px) translateZ(0)" },
  animate: { opacity: 1, transform: "translateY(0px) translateZ(0)" },
  exit: { opacity: 0, transform: "translateY(-8px) translateZ(0)" },
};
