import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  type ModelMessage,
} from "ai";
import { randomUUID } from "node:crypto";

import type { ChatMessage } from "@/lib/chat";
import { readTextLimited } from "@/lib/guard/body";
import { guard } from "@/lib/guard/config";
import { logGuard, pseudonym } from "@/lib/guard/log";
import { stripInternalMarkers } from "@/lib/guard/output";
import {
  REFUSAL_TEXT,
  parkingSection,
  emergencyLead,
  emergencySection,
  restaurantSection,
  shoppingSection,
  sightSection,
  spotlight,
  systemPrompt,
} from "@/lib/guard/prompt";
import {
  checkRateLimit,
  clientKey,
  estimateTokens,
  isBudgetExhausted,
  recordBlocked,
  recordScreened,
  recordSuspicious,
  recordTokens,
} from "@/lib/guard/ratelimit";
import { cannedMessageResponse, textError } from "@/lib/guard/respond";
import { sanitizeText, truncate } from "@/lib/guard/sanitize";
import {
  chatRequestSchema,
  deniedPartTypes,
  textOf,
} from "@/lib/guard/schema";
import { HIDDEN_CHAR_THRESHOLD, screenUserText } from "@/lib/guard/screen";
import {
  appendSessionTurn,
  loadSession,
  sessionCookieHeader,
  type SessionTurn,
} from "@/lib/guard/session";
import { costEur } from "@/lib/llm/pricing";
import { recordUsage } from "@/lib/usage/history";
import {
  LlmConfigError,
  llmConfig,
  llmModel,
  logLlmConfigOnce,
} from "@/lib/llm/provider";
import { attributionMarkdown, type PlaceRef } from "@/lib/opendata/attribution";
import {
  isParkingQuestion,
  loadParkingData,
  parkingPlaces,
} from "@/lib/opendata/parking";
import {
  isFoodQuestion,
  loadRestaurantData,
  restaurantPlaces,
} from "@/lib/opendata/restaurants";
import {
  isShoppingQuestion,
  loadShopData,
  shopPlaces,
} from "@/lib/opendata/shopping";
import {
  isSightQuestion,
  loadSightData,
  sightPlaces,
} from "@/lib/opendata/sights";
import {
  emergencyPlaces,
  isEmergencyQuestion,
  loadEmergencyData,
} from "@/lib/opendata/emergency";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Ist die Anfrage von der eigenen Seite gestartet?
 *
 * Kein Sicherheitsmerkmal (der Header ist fälschbar), aber wirksam gegen
 * fremde Seiten und Skripte, die den Endpoint als kostenlosen LLM-Proxy
 * einbinden. Browser senden `Origin` bei POST immer mit.
 */
function isAllowedOrigin(req: Request): boolean {
  if (!guard.requireSameOrigin) return true;

  const origin = req.headers.get("origin");
  if (!origin) return false;
  if (guard.allowedOrigins.includes(origin)) return true;

  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const key = clientKey(req);
  const client = pseudonym(key);

  if (guard.disabled) {
    return textError(
      "Der Chat ist derzeit deaktiviert. Bitte später erneut versuchen.",
      503,
    );
  }

  // Provider und Modell kommen aus der Umgebung (Issue #12). Ein unbekannter
  // Wert in `LLM_PROVIDER` ist ein Konfigurationsfehler, kein Fallback-Anlass.
  let llm;
  try {
    llm = llmConfig();
  } catch (error) {
    if (!(error instanceof LlmConfigError)) throw error;
    console.error("[api/chat]", error.message);
    return textError(
      "Der Chat ist falsch konfiguriert. Bitte an die Administration wenden.",
      503,
    );
  }

  logLlmConfigOnce(llm);

  if (!llm.hasApiKey) {
    // Wie beim LlmConfigError oben: das Detail (welche Variable, welcher
    // Provider) ist nur für die Administration interessant und gehört nicht
    // in eine öffentlich sichtbare Fehlermeldung — sonst verrät die Antwort
    // fremden Besucher:innen etwas über die Server-Konfiguration.
    console.error(
      `[api/chat] ${llm.apiKeyEnv} ist nicht gesetzt (Provider: ${llm.provider}).`,
    );
    return textError(
      "Der Chat ist falsch konfiguriert. Bitte an die Administration wenden.",
      503,
    );
  }

  if (!isAllowedOrigin(req)) {
    logGuard("warn", { event: "origin-rejected", client });
    return textError("Anfrage von dieser Herkunft ist nicht erlaubt.", 403);
  }

  const limit = checkRateLimit(key);
  if (!limit.ok) {
    logGuard("warn", { event: limit.reason, client });
    return textError(limit.message, 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  if (isBudgetExhausted()) {
    logGuard("warn", { event: "budget-exhausted", client });
    return textError(
      "Das Tagesbudget des Assistenten ist ausgeschöpft. Bitte nach Mitternacht wieder versuchen.",
      503,
      { "Retry-After": "3600" },
    );
  }

  // Größe schon beim Einlesen begrenzen, damit ein Megabyte-Payload weder im
  // Speicher landet noch geparst wird.
  const raw = await readTextLimited(req, guard.maxBodyBytes);
  if (raw === null) {
    logGuard("warn", { event: "body-too-large", client, limit: guard.maxBodyBytes });
    return textError("Die Anfrage ist zu groß.", 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return textError("Ungültige Anfrage.", 400);
  }

  const parsed = chatRequestSchema.safeParse(payload);
  if (!parsed.success) {
    logGuard("warn", {
      event: "invalid-body",
      client,
      // Nur Pfad und Fehlerart, nie der beanstandete Wert — sonst landet
      // Nachrichtentext im Log.
      issues: parsed.error.issues
        .slice(0, 5)
        .map((issue) => `${issue.path.join(".") || "(root)"}:${issue.code}`),
    });
    return textError("Ungültige Anfrage.", 400);
  }

  // Datei-, Tool- und Data-Parts werden abgelehnt statt ignoriert: sie kommen
  // nie von dieser UI, kosten im Zweifel Geld (Vision) und wären ein weiterer
  // Injection-Kanal. Nur die Typnamen ins Log, keine Inhalte.
  const denied = deniedPartTypes(parsed.data);
  if (denied.length > 0) {
    logGuard("warn", { event: "denied-parts", client, parts: denied });
    return textError("Diese Anfrage enthält nicht erlaubte Inhalte.", 400);
  }

  // Serverseitige Sitzung (Issue #14): für den Modellkontext zählt ab hier
  // nur noch `session.turns` — der vom Client mitgeschickte Verlauf dient
  // ausschließlich dazu, die *neue* Frage zu finden (letzte Nachricht mit
  // Inhalt). Ältere Einträge im Client-Verlauf werden dafür gar nicht erst
  // gelesen — ein untergeschobener `assistant`-Turn hat dadurch keine
  // Wirkung mehr, er kann nie Teil dessen werden, was das Modell sieht.
  const session = loadSession(req);

  // Dieselbe Toleranz wie zuvor: `useChat` lässt nach einem Fehler eine
  // leere Assistenz-Nachricht im Verlauf zurück, die beim nächsten Versuch
  // mitkommt. Inhaltsleere Nachrichten werden übersprungen, nicht als
  // „keine Frage" gewertet.
  const nonEmptyClientMessages = parsed.data.messages.filter(
    (message) => textOf(message).trim().length > 0,
  );
  const rawLast = nonEmptyClientMessages.at(-1);

  if (!rawLast || rawLast.role !== "user") {
    logGuard("warn", {
      event: "no-user-turn",
      client,
      turns: nonEmptyClientMessages.length,
    });
    return textError(
      "Die Anfrage enthält keine Frage. Bitte Text eingeben und erneut senden.",
      400,
    );
  }

  const { text: userText, removed } = sanitizeText(textOf(rawLast));
  if (userText.length === 0) {
    logGuard("warn", { event: "no-user-turn", client, turns: 0 });
    return textError(
      "Die Anfrage enthält keine Frage. Bitte Text eingeben und erneut senden.",
      400,
    );
  }

  if (userText.length > guard.maxUserChars) {
    return textError(
      `Die Nachricht ist zu lang (${userText.length} von maximal ${guard.maxUserChars} Zeichen). Bitte kürzer fassen.`,
      413,
    );
  }

  const screening = screenUserText(userText);
  const hiddenChars = removed >= HIDDEN_CHAR_THRESHOLD;
  // Vor der Entscheidung zählen (Issue #17) — sonst verzerrt jede Ablehnung
  // die Blockrate, weil der Nenner fehlt.
  recordScreened();
  // `Secure` an NODE_ENV statt am Request-Protokoll: nginx terminiert TLS
  // vor Passenger, `req.url` sieht intern also selbst auf dev/staging/prod
  // wie http aus. Application Mode `production` setzt NODE_ENV=production
  // (siehe docs/DEPLOYMENT.md) — dort läuft nginx immer mit TLS davor.
  const cookie = {
    "Set-Cookie": sessionCookieHeader(
      session.id,
      process.env.NODE_ENV === "production",
    ),
  };

  if (screening.blocked || hiddenChars) {
    const rules = hiddenChars
      ? [...screening.rules, "hidden-characters"]
      : screening.rules;
    recordSuspicious(key);
    recordBlocked(rules);
    logGuard("warn", {
      event: "blocked",
      client,
      rules,
      chars: userText.length,
      removed,
    });
    // Feste Ablehnung ohne Modellaufruf: 0 Token, 0 Kosten. Der blockierte
    // Text wird bewusst nicht in die Sitzung übernommen — er soll nie Teil
    // des vertrauten Verlaufs werden, auch nicht als abgelehnter Versuch.
    return cannedMessageResponse(REFUSAL_TEXT, cookie);
  }

  // Pro Anfrage neue Kennung für die Datenmarkierung — nicht vorhersagbar,
  // also nicht durch Nutzertext nachahmbar.
  const nonce = randomUUID();
  const newContent = truncate(userText, guard.maxUserChars);

  // Ältere Sitzungs-Turns waren, als sie angehängt wurden, jeweils selbst die
  // „neue" Nachricht und haben dieselbe Prüfung schon durchlaufen — sie
  // müssen beim Wiederverwenden nicht erneut gescreent werden.
  const includedPrior: SessionTurn[] = [];
  let budget = guard.maxTotalChars - newContent.length;
  for (let index = session.turns.length - 1; index >= 0; index -= 1) {
    const turn = session.turns[index];
    if (turn.text.length > budget) break;
    budget -= turn.text.length;
    includedPrior.unshift(turn);
  }

  const modelMessages: ModelMessage[] = [
    ...includedPrior.map(
      (turn): ModelMessage =>
        turn.role === "user"
          ? { role: "user", content: spotlight(turn.text, nonce) }
          : { role: "assistant", content: turn.text },
    ),
    { role: "user", content: spotlight(newContent, nonce) },
  ];

  // Offene Daten nur, wenn die Frage dazu passt — Parken/E-Laden (#6),
  // Essen und Trinken (#27). Die letzten beiden Fragen zählen mit, damit eine
  // Rückfrage wie „und welcher davon hat Toiletten?" die Daten weiter sieht.
  const recentQuestions = [
    ...includedPrior
      .filter((turn) => turn.role === "user")
      .slice(-2)
      .map((turn) => turn.text),
    newContent,
  ];
  const wantsParking = recentQuestions.some(isParkingQuestion);
  const wantsFood = recentQuestions.some(isFoodQuestion);
  const wantsShopping = recentQuestions.some(isShoppingQuestion);
  const wantsSights = recentQuestions.some(isSightQuestion);
  // Den Notruf-Satz setzt der Server selbst an den Anfang (#74) — nur die
  // aktuelle Frage zählt, nicht der Verlauf.
  const lead = emergencyLead(newContent);
  const wantsEmergency = lead !== null || recentQuestions.some(isEmergencyQuestion);
  const [parking, restaurants, shops, sights, emergency] = await Promise.all([
    wantsParking ? loadParkingData() : null,
    wantsFood ? loadRestaurantData() : null,
    wantsShopping ? loadShopData() : null,
    wantsSights ? loadSightData() : null,
    wantsEmergency ? loadEmergencyData() : null,
  ]);
  // Notfall zuerst: Diese Regel soll vor allen anderen Abschnitten stehen.
  const extraSections = [
    ...(wantsEmergency ? [emergencySection(emergency, nonce, lead !== null)] : []),
    ...(wantsParking ? [parkingSection(parking, nonce)] : []),
    ...(wantsFood
      ? [
          restaurantSection(
            restaurants,
            nonce,
            new Date(),
            recentQuestions.join("\n"),
          ),
        ]
      : []),
    ...(wantsShopping
      ? [shoppingSection(shops, nonce, new Date(), recentQuestions.join("\n"))]
      : []),
    ...(wantsSights
      ? [sightSection(sights, nonce, recentQuestions.join("\n"))]
      : []),
  ];

  // Orte, deren Kartenlinks der Server unter die Antwort hängt (#63) — in
  // derselben Reihenfolge wie die Abschnitte, Notfall zuerst.
  const places: PlaceRef[] = [
    ...(emergency ? emergencyPlaces(emergency) : []),
    ...(parking ? parkingPlaces(parking) : []),
    ...(restaurants ? restaurantPlaces(restaurants) : []),
    ...(shops ? shopPlaces(shops) : []),
    ...(sights ? sightPlaces(sights) : []),
  ];

  appendSessionTurn(
    session.id,
    { role: "user", text: newContent },
    guard.maxHistoryMessages,
  );

  // Kein `temperature`: Claude-5-Modelle lehnen abweichende Sampling-Parameter
  // ab. Das AI SDK setzt seit v5 keinen Default mehr, der Parameter wird also
  // nur gesendet, wenn er hier gesetzt ist — weglassen ist korrekt und passt
  // auch für Mistral, das den Default des Modells verwendet.
  const system = systemPrompt(nonce, extraSections, {
    simpleLanguage: parsed.data.simpleLanguage === true,
  });
  const result = streamText({
    model: llmModel(llm),
    system,
    messages: modelMessages,
    // Deckel auf die Antwortlänge: begrenzt die teuren Output-Token und
    // verhindert, dass jemand den Assistenten als Textgenerator ausnutzt.
    maxOutputTokens: guard.maxOutputTokens,
    // Bricht den Modellaufruf ab, wenn der Client die Verbindung schließt —
    // sonst läuft die Abrechnung weiter, obwohl niemand mehr zuhört.
    abortSignal: req.signal,
    // Vervollständigt die Sitzung um die Antwort — erst hier liegt der volle
    // Text vor (`messageMetadata` unten bekommt beim „finish"-Event nur die
    // Usage, keinen Text). Feuert nicht bei einem Fehler/Abbruch, dann bleibt
    // die Sitzung einfach bei der neuen Frage stehen.
    onFinish: ({ text }) => {
      // Ohne Marker speichern: ein ausgegebener `<fremdquelle>`-Tag sähe im
      // nächsten Modellkontext sonst wie eine echte eingebundene Quelle aus.
      const cleaned = stripInternalMarkers(text).trim();
      if (cleaned.length > 0) {
        appendSessionTurn(
          session.id,
          { role: "assistant", text: cleaned },
          guard.maxHistoryMessages,
        );
      }
    },
  });

  const onError = (error: unknown) => {
    // Server-seitig vollständig loggen, Client nur eine generische Meldung geben.
    console.error("[api/chat]", error);
    return "Es ist ein Fehler bei der Chat-Anfrage aufgetreten.";
  };

  // Verbrauch genau einmal buchen: aufs Tagesbudget und in den Verlauf für die
  // öffentliche Kostenseite (#48, nur Tagessummen).
  let booked = false;
  const book = (inputTokens: number, outputTokens: number) => {
    booked = true;
    const cost = costEur({ inputTokens, outputTokens }, llm.price);
    recordTokens(inputTokens, outputTokens);
    recordUsage({ inputTokens, outputTokens, costEur: cost });
    return cost;
  };

  const stream = createUIMessageStream<ChatMessage>({
    onError,
    execute: async ({ writer }) => {
      // Die Modellantwort unverändert durchreichen, nur ohne „finish" — danach
      // kommt noch der Anhang mit Kartenlinks und Quelle (#63).
      let failed = false;
      let aborted = false;
      let outputChars = 0;
      try {
        for await (const chunk of result.toUIMessageStream<ChatMessage>({
          sendFinish: false,
          onError,
        })) {
          if (chunk.type === "error" || chunk.type === "abort") failed = true;
          if (chunk.type === "abort") aborted = true;
          if (chunk.type === "text-delta") outputChars += chunk.delta.length;
          writer.write(chunk);
          // Notruf-Satz vor dem ersten Modell-Token (#74). Erst nach „start":
          // der setzt die Nachrichten-ID, Text davor landete im Client in einer
          // zweiten Nachricht.
          if (chunk.type === "start" && lead) {
            writer.write({ type: "text-start", id: "notruf" });
            writer.write({ type: "text-delta", id: "notruf", delta: `${lead}\n\n` });
            writer.write({ type: "text-end", id: "notruf" });
          }
        }
        if (!failed) {
          // Erst hier liegen die echten Zahlen des Anbieters vor.
          const usage = await result.totalUsage;
          book(usage.inputTokens ?? 0, usage.outputTokens ?? 0);
        }
      } finally {
        // Bei einem Abbruch nennt der Anbieter keine Zahlen, abgerechnet wird
        // trotzdem. Ohne Schätzung ließe sich das Tagesbudget umgehen, indem man
        // die Verbindung kurz vor Schluss trennt (#163). Ein Fehler ganz ohne
        // Antworttext (z. B. falscher Key) kostet nichts und zählt nicht.
        if (!booked && (aborted || req.signal.aborted || outputChars > 0)) {
          const inputChars =
            system.length +
            modelMessages.reduce((sum, message) => sum + String(message.content).length, 0);
          book(estimateTokens(inputChars), estimateTokens(outputChars));
        }
      }
      if (failed) return;

      const appendix = attributionMarkdown(await result.text, places);
      if (appendix) {
        writer.write({ type: "text-start", id: "quelle" });
        writer.write({ type: "text-delta", id: "quelle", delta: `\n\n${appendix}` });
        writer.write({ type: "text-end", id: "quelle" });
      }

      // Token-Usage und Kosten für die Anzeige im Footer an den Client
      // durchreichen. Gebucht sind sie oben schon.
      const usage = await result.totalUsage;
      const inputTokens = usage.inputTokens ?? 0;
      const outputTokens = usage.outputTokens ?? 0;
      const cost = costEur({ inputTokens, outputTokens }, llm.price);

      // Kosten serverseitig rechnen: Preise gehören zum Provider, nicht in den
      // Client. Ohne hinterlegten Preis bleibt `costEur` leer — dann zeigt die
      // UI bewusst keine Schätzung statt einer falschen.
      writer.write({
        type: "finish",
        finishReason: await result.finishReason,
        messageMetadata: {
          inputTokens,
          outputTokens,
          model: llm.modelId,
          costEur: cost,
          price: llm.price
            ? { ...llm.price, usdToEur: llm.usdToEur }
            : undefined,
        },
      });
    },
  });

  return createUIMessageStreamResponse({ stream, headers: cookie });
}
