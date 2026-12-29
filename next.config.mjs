import { execSync } from "node:child_process";

/**
 * CSP-Direktiven laut Issue #15 und #163 — bewusst ohne `script-src`
 * oder `default-src`: Next injiziert eigene Inline-Scripts fürs Hydration
 * (RSC-Payload), ein strikter `default-src 'self'` würde die ohne
 * Nonce-Verkabelung blockieren. Das ist ein größeres, separates Vorhaben.
 * Die ersten drei Direktiven schließen dagegen genau die Lücke, die mit dem
 * Markdown-Renderer entstanden ist: Bilder/Verbindungen aus einer
 * Modellantwort werden nicht automatisch nachgeladen, und die Seite lässt
 * sich nicht in einen fremden Frame einbetten. Die übrigen verhindern, dass
 * eingeschleustes HTML relative Links umbiegt, Formulare nach außen schickt
 * oder Plugins lädt. Nichts davon benutzt die Seite.
 */
const csp = [
  "img-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

/**
 * Schutz-Header für alle Antworten der App (#163). `Strict-Transport-Security`
 * fehlt absichtlich: TLS endet beim Webserver, dort gehört der Header hin.
 */
const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Browser raten den Dateityp nicht selbst.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Fremde Seiten erfahren nur die Domain, nicht Pfad oder Filter.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Die Seite braucht keine Gerätefunktionen.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

/**
 * Commit-Kurzhash des Builds, für Footer und Server-Log (`src/lib/buildInfo.ts`).
 *
 * GitHub Actions setzt `NEXT_PUBLIC_BUILD_SHA` beim Ausrollen selbst (siehe
 * `docs/DEPLOYMENT.md`, „Automatisches Ausrollen"). Der Git-Aufruf hier greift
 * nur bei einem Build ohne die Variable, etwa lokal. Beim manuellen Build in
 * Plesk schlägt er fehl, dort zeigt der Footer „unbekannt".
 */
if (!process.env.NEXT_PUBLIC_BUILD_SHA) {
  try {
    process.env.NEXT_PUBLIC_BUILD_SHA = execSync("git rev-parse --short HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
  } catch {
    // Kein .git-Verzeichnis (z. B. ein Deploy ohne Git) — kein harter Fehler,
    // der Fallback in buildInfo.ts greift dann.
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Kein `X-Powered-By: Next.js`.
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
