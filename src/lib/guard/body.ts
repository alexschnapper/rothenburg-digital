/**
 * Body höchstens bis `maxBytes` lesen, sonst `null`.
 *
 * `req.text()` lädt erst alles in den Speicher, die Größe ließe sich nur
 * hinterher prüfen. Hier endet das Lesen, sobald die Grenze überschritten ist
 * (#163). `Content-Length` dient nur als Abkürzung: Die Angabe kommt vom
 * Client und fehlt bei gestückelter Übertragung, gezählt wird deshalb immer.
 */
export async function readTextLimited(
  source: Pick<Request, "body" | "headers">,
  maxBytes: number,
): Promise<string | null> {
  if (Number(source.headers.get("content-length")) > maxBytes) {
    await source.body?.cancel().catch(() => {});
    return null;
  }
  if (!source.body) return "";

  const reader = source.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel().catch(() => {});
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}
