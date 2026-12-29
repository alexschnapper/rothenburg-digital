import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { HIDDEN_PATH, TEASER_PATH, landingMode } from "@/lib/landing";

/**
 * Startseite und Datenbereich je Umgebung (siehe `src/lib/landing.ts`).
 *
 * Im Teaser-Modus wird `/` intern auf die statische Seite umgeschrieben —
 * **Rewrite, kein Redirect**: die Adresse bleibt `https://rothenburg.digital/`,
 * und die Seite ist byte-genau die, die dort bisher lief. Damit gibt es beim
 * Umschalten keine Design-Überraschung.
 *
 * Warum hier und nicht in `page.tsx`: der Wert wird pro Anfrage gelesen, ein
 * Umschalten braucht also keinen Rebuild — und beide Varianten bleiben statisch
 * optimierbar.
 *
 * Der Datenbereich (`/daten` mit Feeds und Exporten, dazu die Themenseiten) und
 * die Seiten zum Projekt (`/projekte`, `/ueber`) sind im Teaser-Modus nicht
 * erreichbar: Sie werden auf einen Pfad ohne Route umgeschrieben, Next
 * antwortet dann mit der normalen 404-Seite.
 *
 * In Next.js 16 heißt diese Datei `proxy.ts` (vormals `middleware.ts`).
 */
export function proxy(request: NextRequest) {
  if (landingMode() === "teaser") {
    const target = request.nextUrl.pathname === "/" ? TEASER_PATH : HIDDEN_PATH;
    return NextResponse.rewrite(new URL(target, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Die Startseite und der Datenbereich. Alles andere — auch `/api/chat` —
  // läuft unverändert durch; ob der Chat antwortet, entscheidet die Abwehr
  // (`chatEnabled()`). Next liest die Liste beim Build, sie muss deshalb hier
  // ausgeschrieben stehen. Neue Datenseiten hier ergänzen, `proxy.test.ts`
  // schlägt sonst fehl.
  matcher: [
    "/",
    "/daten/:path*",
    "/einkaufen/:path*",
    "/essen-trinken/:path*",
    "/notfall-hitze/:path*",
    "/parken/:path*",
    "/projekte/:path*",
    "/sehenswuerdigkeiten/:path*",
    "/ueber/:path*",
  ],
};
