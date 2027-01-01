import { readFile } from "node:fs/promises";

import { ImageResponse } from "next/og";

import {
  CHART_FONT,
  CHART_NAMES,
  CHART_TEXT,
  EXPORT_SIZE,
  chartSvg,
  splitLabels,
  type ChartLabel,
  type ChartName,
} from "@/lib/opendata/charts";
import { chartData } from "@/lib/opendata/reportFiles";

/**
 * Schrift fürs PNG (#193), vom Build mit ausgeliefert. Der Renderer liest kein
 * WOFF2, deshalb nicht die Dateien aus `public/fonts/`.
 */
async function loadFonts() {
  const [regular, bold] = await Promise.all([
    readFile(new URL("../../../../fonts/atkinson-hyperlegible-next-latin-400-normal.woff", import.meta.url)),
    readFile(new URL("../../../../fonts/atkinson-hyperlegible-next-latin-700-normal.woff", import.meta.url)),
  ]);
  return [
    { name: CHART_FONT, data: regular, weight: 400 as const, style: "normal" as const },
    { name: CHART_FONT, data: bold, weight: 700 as const, style: "normal" as const },
  ];
}

/** Abstand von der Oberkante zur Grundlinie bei Zeilenhöhe 1, Anteil der Schriftgröße. */
const BASELINE = 0.83;
/** Kasten, in dem der Text links, mittig oder rechts an `x` ausgerichtet wird. */
const LABEL_BOX = 800;
const ALIGN = {
  start: { shift: 0, justifyContent: "flex-start" },
  middle: { shift: LABEL_BOX / 2, justifyContent: "center" },
  end: { shift: LABEL_BOX, justifyContent: "flex-end" },
};

function Label({ text, x, y, size, bold, anchor }: ChartLabel) {
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        left: x - ALIGN[anchor].shift,
        width: LABEL_BOX,
        justifyContent: ALIGN[anchor].justifyContent,
        top: y - size * BASELINE,
        fontSize: size,
        fontWeight: bold ? 700 : 400,
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
}

/**
 * Export je Chart (#93): `/daten/charts/ampel-heute.svg` bzw. `.png`, mit
 * Titel, Legende, Stand und Quelle. Daten aus dem eingecheckten Bericht wie
 * `/daten`, kein Live-Abruf.
 *
 * PNG für Google Docs/Slides und E-Mails, die kein SVG annehmen. Gerendert
 * mit `ImageResponse` aus Next.js (Satori und Resvg), also ohne zusätzliche
 * Abhängigkeit: Die Formen gehen als SVG-Bild hinein, der Text liegt darüber.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ datei: string }> }) {
  const { datei } = await params;
  const match = datei.match(/^([a-z-]+)\.(svg|png)$/);
  const name = match?.[1] as ChartName | undefined;
  if (!match || !name || !CHART_NAMES.includes(name)) {
    return new Response("Unbekannter Chart.", { status: 404 });
  }

  const data = chartData();
  const svg = chartSvg(name, data, { frame: true });
  const filename = `${name}-${data.date}.${match[2]}`;
  const disposition = `inline; filename="${filename}"`;

  if (match[2] === "svg") {
    return new Response(svg, {
      headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Content-Disposition": disposition },
    });
  }

  const { shapes, labels } = splitLabels(svg);
  const src = `data:image/svg+xml;base64,${Buffer.from(shapes).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", fontFamily: CHART_FONT, color: CHART_TEXT }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori kennt nur <img> */}
        <img src={src} width={EXPORT_SIZE.width} height={EXPORT_SIZE.height} alt="" />
        {labels.map((label, index) => (
          <Label key={index} {...label} />
        ))}
      </div>
    ),
    { ...EXPORT_SIZE, fonts: await loadFonts(), headers: { "Content-Disposition": disposition } },
  );
}
