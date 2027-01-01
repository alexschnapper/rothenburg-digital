import type { Config } from "tailwindcss";

/**
 * Farben, Schrift, Schriftgrößen, Radien und feste Abstände kommen aus den Design-Tokens
 * (`public/design/tokens.css`, #119). Hier nur die Zuordnung zu den
 * Tailwind-Klassen; Werte ändern sich dort, nicht hier.
 */
const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    // Tailwind-Werte in rem statt px: Bei großer Schrift im Browser greift das
    // schmale Layout (#192). Bei 16 px bleibt alles gleich.
    screens: { sm: "40rem", md: "48rem", lg: "64rem", xl: "80rem", "2xl": "96rem" },
    // Ersetzt die Tailwind-Stufen bewusst: Es gibt nur diese Radien (#163).
    borderRadius: {
      none: "0",
      control: "var(--radius-control)",
      card: "var(--radius-card)",
      pill: "var(--radius-pill)",
    },
    extend: {
      colors: {
        brand: {
          DEFAULT: "var(--color-brand)",
          fg: "var(--color-brand-fg)",
        },
      },
      textColor: {
        // Marke als Textfarbe: im Dunkeln heller, damit 7:1 hält
        brand: {
          DEFAULT: "var(--color-brand-text)",
          fg: "var(--color-brand-fg)",
        },
        // Gedämpfter Text mit geprüftem Kontrast — statt `opacity-*` auf Text
        muted: "var(--color-fg-muted)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
      },
      // Skala aus den Tokens; `text-sm` ist bereits 16 px, `text-xs` nur für
      // kurze Beschriftungen, nicht für Fließtext.
      fontSize: {
        xs: ["var(--text-xs)", { lineHeight: "1.5" }],
        sm: ["var(--text-sm)", { lineHeight: "1.5" }],
        base: ["var(--text-base)", { lineHeight: "1.55" }],
        lg: ["var(--text-lg)", { lineHeight: "1.45" }],
        xl: ["var(--text-xl)", { lineHeight: "1.4" }],
        "2xl": ["var(--text-2xl)", { lineHeight: "1.3" }],
        "3xl": ["var(--text-3xl)", { lineHeight: "1.25" }],
        "4xl": ["var(--text-4xl)", { lineHeight: "1.1" }],
      },
      // Ergänzt die Tailwind-Stufen, z. B. `p-card`, `gap-section`.
      spacing: {
        section: "var(--space-section)",
        card: "var(--space-card)",
        stack: "var(--space-stack)",
      },
      maxWidth: {
        measure: "var(--measure)",
      },
    },
  },
  plugins: [],
};

export default config;
