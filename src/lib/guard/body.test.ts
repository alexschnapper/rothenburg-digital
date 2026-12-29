import { describe, expect, it } from "vitest";

import { readTextLimited } from "@/lib/guard/body";

/** Body in Stücken zu je 10 Bytes, zählt mit, wie viele abgeholt wurden. */
function chunked(chunks: number) {
  const state = { pulled: 0, cancelled: false };
  const body = new ReadableStream<Uint8Array<ArrayBuffer>>(
    {
      pull(controller) {
        if (state.pulled >= chunks) return controller.close();
        state.pulled += 1;
        controller.enqueue(new Uint8Array(10).fill(97));
      },
      cancel() {
        state.cancelled = true;
      },
    },
    { highWaterMark: 0 },
  );
  return { state, source: { body, headers: new Headers() } };
}

describe("readTextLimited", () => {
  it("liest bis genau zur Grenze", async () => {
    expect(await readTextLimited(chunked(3).source, 30)).toBe("a".repeat(30));
  });

  it("hört auf zu lesen, sobald die Grenze überschritten ist", async () => {
    const { source, state } = chunked(1000);
    expect(await readTextLimited(source, 30)).toBeNull();
    expect(state).toEqual({ pulled: 4, cancelled: true });
  });

  it("liest gar nicht erst, wenn schon Content-Length zu groß ist", async () => {
    const { source, state } = chunked(1000);
    source.headers.set("content-length", "10000");
    expect(await readTextLimited(source, 30)).toBeNull();
    expect(state).toEqual({ pulled: 0, cancelled: true });
  });

  it("zählt Bytes statt Zeichen und setzt geteilte Umlaute zusammen", async () => {
    const bytes = new TextEncoder().encode("Käthe");
    const body = new ReadableStream<Uint8Array<ArrayBuffer>>({
      start(controller) {
        controller.enqueue(bytes.slice(0, 2));
        controller.enqueue(bytes.slice(2));
        controller.close();
      },
    });
    expect(await readTextLimited({ body, headers: new Headers() }, 6)).toBe("Käthe");
    expect(await readTextLimited(new Response("Käthe"), 5)).toBeNull();
  });

  it("liefert ohne Body einen leeren Text", async () => {
    expect(await readTextLimited({ body: null, headers: new Headers() }, 10)).toBe("");
  });
});
