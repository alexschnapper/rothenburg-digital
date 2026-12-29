"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";

import ChatError, { type ChatFailure } from "@/components/ChatError";
import {
  isAllowedLinkHref,
  isInternalLinkHref,
  toSafeLinkHref,
} from "@/lib/guard/links";
import { stripInternalMarkers } from "@/lib/guard/output";
import {
  usageMetadataSchema,
  type ChatMessage,
  type UsageMetadata,
} from "@/lib/chat";

// Kein rehype-raw: eingebettetes HTML aus einer Antwort wird als Text
// dargestellt statt ausgeführt. `img` wird unterdrückt — für einen Text-Chat
// gibt es keinen legitimen Grund für eingebettete Bilder, und ein von außen
// beeinflusster Bild-Link könnte sonst beim Laden unbemerkt Daten (z. B. die
// IP-Adresse) an Dritte melden. `a` prüft das Ziel gegen eine Domain-Allowlist
// (Issue #15) — alles außerhalb wird als Text statt als Link dargestellt,
// damit eine injizierte Antwort keinen echten Klick-Link auf eine fremde
// Domain erzeugen kann. Eigene Seiten (`/parken` usw.) öffnen ebenfalls in
// einem neuen Tab: Der Gesprächsverlauf lebt nur in diesem Tab und wäre nach
// einem Seitenwechsel weg.
const markdownComponents: Components = {
  a: ({ href, children }) =>
    isInternalLinkHref(href) ? (
      <Link
        href={href}
        target="_blank"
        className="underline decoration-1 underline-offset-2 hover:decoration-2"
      >
        {children}
        <span className="sr-only"> (öffnet in neuem Tab)</span>
      </Link>
    ) : isAllowedLinkHref(href) ? (
      <a
        href={toSafeLinkHref(href)}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-1 underline-offset-2 hover:decoration-2"
      >
        {children}
        <span className="sr-only"> (öffnet in neuem Tab)</span>
      </a>
    ) : (
      <span>{children}</span>
    ),
  img: ({ alt }) => <>{alt}</>,
};

// Keine Preisliste im Client: welcher Provider und welches Modell laufen,
// entscheidet die Umgebung (Issue #12). Der Server schickt Modellname, Kosten
// und Preisbasis in den Message-Metadaten mit — hier wird nur angezeigt.
// Eine eingebaute Preistabelle wäre nach dem ersten Providerwechsel falsch.

/** Sichtbarer Text einer Nachricht — ab AI SDK v5 stehen Inhalte in `parts`. */
function messageText(message: ChatMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");
}

const nfEur = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 4,
  maximumFractionDigits: 6,
});
const nfInt = new Intl.NumberFormat("de-DE");
/** Preise pro 1 Mio. Token — je nach Modell 0,15 oder 15, daher variable Stellen. */
const nfPrice = new Intl.NumberFormat("de-DE", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const nfRate = new Intl.NumberFormat("de-DE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Merkt sich den Umschalter „Einfache Sprache" (#2) im Browser. */
const SIMPLE_LANGUAGE_KEY = "rd.simpleLanguage";

function readSimpleLanguage(): boolean {
  try {
    return window.localStorage.getItem(SIMPLE_LANGUAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function storeSimpleLanguage(on: boolean) {
  try {
    window.localStorage.setItem(SIMPLE_LANGUAGE_KEY, on ? "1" : "0");
  } catch {
    // Privater Modus o. ä.: der Schalter gilt dann nur für diese Seite.
  }
}

export default function Chat() {
  const [input, setInput] = useState("");
  const [simpleLanguage, setSimpleLanguage] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage gibt es erst im Browser
    setSimpleLanguage(readSimpleLanguage());
  }, []);
  const toggleSimpleLanguage = (on: boolean) => {
    setSimpleLanguage(on);
    storeSimpleLanguage(on);
  };
  // Geht bei jeder Anfrage mit, auch bei „Erneut versuchen".
  const requestOptions = { body: { simpleLanguage } };
  const [lastUsage, setLastUsage] = useState<UsageMetadata | null>(null);
  const [totals, setTotals] = useState({
    inputTokens: 0,
    outputTokens: 0,
    requests: 0,
    /** Summe der gemeldeten Kosten; `null`, solange keine vorlagen. */
    costEur: null as number | null,
  });

  // Status und `Retry-After` der letzten Antwort — `useChat` gibt bei einem
  // Fehler nur den Text weiter, die Anzeige braucht aber den Code (#54).
  const [failure, setFailure] = useState<ChatFailure | null>(null);
  const [transport] = useState(
    () =>
      new DefaultChatTransport<ChatMessage>({
        api: "/api/chat",
        fetch: async (input, init) => {
          try {
            const response = await fetch(input, init);
            const retryAfter = Number(response.headers.get("Retry-After"));
            setFailure(
              response.ok
                ? null
                : {
                    status: response.status,
                    retryAt:
                      Number.isFinite(retryAfter) && retryAfter > 0
                        ? Date.now() + retryAfter * 1000
                        : null,
                  },
            );
            return response;
          } catch (networkError) {
            setFailure({ status: null, retryAt: null });
            throw networkError;
          }
        },
      }),
  );

  const { messages, sendMessage, status, error, stop, regenerate } = useChat<ChatMessage>({
    transport,
    messageMetadataSchema: usageMetadataSchema,
    onFinish: ({ message }) => {
      const usage = message.metadata;
      if (!usage) return;
      setLastUsage(usage);
      setTotals((t) => ({
        inputTokens: t.inputTokens + usage.inputTokens,
        outputTokens: t.outputTokens + usage.outputTokens,
        requests: t.requests + 1,
        // Kosten aufsummieren statt aus Token neu zu rechnen: so bleibt die
        // Summe richtig, auch wenn sich Modell oder Preis während der Sitzung
        // ändern.
        costEur:
          usage.costEur === undefined
            ? t.costEur
            : (t.costEur ?? 0) + usage.costEur,
      }));
    },
  });

  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    logRef.current?.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  // Das deaktivierte Eingabefeld verliert beim Senden den Fokus. Danach kommt
  // er zurück, außer die Person hat inzwischen etwas anderes angesteuert oder
  // Text markiert. Auf Touch-Geräten bleibt er weg: dort würde die eingeblendete
  // Tastatur die gerade eingetroffene Antwort verdecken.
  const wasLoadingRef = useRef(false);
  useEffect(() => {
    const finished = wasLoadingRef.current && !isLoading;
    wasLoadingRef.current = isLoading;
    if (!finished || !window.matchMedia("(pointer: fine)").matches) return;

    const active = document.activeElement;
    const focusMoved =
      active && active !== document.body && !active.matches(":disabled");
    if (focusMoved || !window.getSelection()?.isCollapsed) return;
    inputRef.current?.focus();
  }, [isLoading]);

  const submit = () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    sendMessage({ text }, requestOptions);
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submit();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <section
      aria-labelledby="chat-heading"
      className="flex flex-col gap-4 rounded-card border border-[color:var(--color-border)] bg-[color:var(--color-muted)] p-card"
    >
      <h2 id="chat-heading" className="sr-only">
        Chat mit dem digitalen Assistenten
      </h2>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-atomic="false"
        aria-label="Chat-Verlauf"
        className={
          messages.length === 0
            ? "flex flex-col gap-3 overflow-y-auto transition-[min-height] duration-300"
            : "flex max-h-[60vh] min-h-[240px] flex-col gap-3 overflow-y-auto transition-[min-height] duration-300"
        }
      >
        {messages.length === 0 ? (
          <p className="text-muted">
            Stellen Sie eine Frage, um das Gespräch zu beginnen.
          </p>
        ) : (
          messages.map((m) => (
            <article
              key={m.id}
              aria-label={
                m.role === "user" ? "Ihre Nachricht" : "Antwort des Assistenten"
              }
              className={
                m.role === "user"
                  ? "self-end rounded-card bg-brand px-3 py-2 text-brand-fg max-w-[85%]"
                  : "self-start rounded-card bg-[color:var(--color-bg)] px-3 py-2 border border-[color:var(--color-border)] max-w-[85%]"
              }
            >
              <span className="sr-only">
                {m.role === "user" ? "Sie: " : "Assistent: "}
              </span>
              {m.role === "user" ? (
                <p className="whitespace-pre-wrap">{messageText(m)}</p>
              ) : (
                <div className="prose-chat">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkBreaks]}
                    components={markdownComponents}
                  >
                    {stripInternalMarkers(messageText(m))}
                  </ReactMarkdown>
                </div>
              )}
            </article>
          ))
        )}
        {isLoading && (
          <p role="status" className="text-sm text-muted">
            Antwort wird geschrieben…
          </p>
        )}
        {error && (
          <ChatError
            message={error.message}
            failure={failure}
            onRetry={() => void regenerate(requestOptions)}
          />
        )}
      </div>

      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-2"
        aria-label="Nachricht senden"
      >
        <label htmlFor="chat-input" className="sr-only">
          Ihre Nachricht
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ihre Frage… (Eingabetaste = senden, Umschalt+Eingabe = neue Zeile)"
          rows={3}
          disabled={isLoading}
          className="w-full resize-y rounded-control border border-[color:var(--color-border)] bg-[color:var(--color-bg)] px-3 py-2 disabled:opacity-50"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="rounded-control bg-brand px-4 py-2 font-semibold text-brand-fg disabled:opacity-50"
          >
            Senden
          </button>
          {isLoading && (
            <button
              type="button"
              onClick={stop}
              className="rounded-control border border-[color:var(--color-border)] px-4 py-2"
            >
              Abbrechen
            </button>
          )}
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              role="switch"
              checked={simpleLanguage}
              onChange={(e) => toggleSimpleLanguage(e.target.checked)}
              aria-describedby="simple-language-hint"
              className="h-4 w-4 accent-brand"
            />
            Einfache Sprache
          </label>
        </div>
        <p id="simple-language-hint" className="text-xs text-muted">
          {simpleLanguage
            ? "Einfache Sprache ist an: kurze Sätze, bekannte Wörter. Automatisch erstellt, nicht von Menschen geprüft."
            : "Mit „Einfache Sprache“ antwortet der Assistent in kurzen Sätzen mit bekannten Wörtern."}
        </p>
      </form>

      <footer
        aria-live="polite"
        className="flex flex-col gap-1 border-t border-[color:var(--color-border)] pt-3 text-xs text-muted"
      >
        {lastUsage ? (
          <p>
            Letzte Anfrage: {nfInt.format(lastUsage.inputTokens)} Eingabe- +{" "}
            {nfInt.format(lastUsage.outputTokens)} Ausgabe-Token
            {lastUsage.costEur !== undefined
              ? ` ≈ ${nfEur.format(lastUsage.costEur)}`
              : ""}
          </p>
        ) : (
          <p>Noch keine Anfrage gesendet.</p>
        )}
        {totals.requests > 0 && (
          <p>
            Sitzung gesamt ({nfInt.format(totals.requests)}{" "}
            {totals.requests === 1 ? "Anfrage" : "Anfragen"}):{" "}
            {nfInt.format(totals.inputTokens + totals.outputTokens)} Token
            {totals.costEur !== null
              ? ` ≈ ${nfEur.format(totals.costEur)}`
              : ""}
          </p>
        )}
        {/* Fußnote erklärt sich aus den Metadaten der letzten Antwort — kein
            fest eingetragenes Modell, kein fest eingetragener Preis. */}
        {lastUsage?.model && (
          <p className="text-muted">
            {lastUsage.price
              ? `Schätzung auf Basis der Listenpreise für ${lastUsage.model} (${nfPrice.format(lastUsage.price.inputUsdPerMTok)} $/${nfPrice.format(lastUsage.price.outputUsdPerMTok)} $ pro 1 Mio. Token); Kurs 1 $ ≈ ${nfRate.format(lastUsage.price.usdToEur)} €.`
              : `Modell ${lastUsage.model}: kein Preis hinterlegt, deshalb keine Kostenschätzung.`}
          </p>
        )}
      </footer>
    </section>
  );
}
