// Renders the date comparison, the client email and the date card with the same Hyper Elements templates the CLI uses. It runs in the
// browser (src/lib/render-local.ts), so the site is static files on Cloudflare.
// POST { output: "report" | "brief" | "card", values } -> a PDF, { html, text } for the email, a PNG.
import { createElement } from "react";
import { ElementsError, render } from "@hyper-elements/react";
import { renderImage } from "@hyper-elements/react/image";
import { renderPdf } from "@hyper-elements/react/pdf";
import Report from "@templates/report";
import Brief from "@templates/brief";
import Card from "@templates/card";

type Diagnostic = { severity: string; code: string; message: string; path?: string };

const FONT_FILES: Array<[string, string, number]> = [
  ["DM Serif Display", "DMSerifDisplay-Regular.ttf", 400],
  ["Lato", "Lato-Regular.ttf", 400],
  ["Lato", "Lato-Bold.ttf", 700],
  ["Lato", "Lato-Black.ttf", 900],
];

// In the browser: fonts and the resvg WebAssembly come from /public; Buffer (used for base64) from the buffer package.
let ready: Promise<void> | undefined;
async function fontFile(file: string) {
  ready ??= (async () => {
    const { Buffer } = await import("buffer");
    (globalThis as { Buffer?: unknown }).Buffer ??= Buffer;
    const { initWasm } = await import("@resvg/resvg-wasm");
    await initWasm(fetch("/resvg.wasm"));
  })();
  await ready;
  return new Uint8Array(await (await fetch(`/fonts/${file}`)).arrayBuffer());
}
let fonts: Promise<Array<{ family: string; src: Uint8Array; weight: number }>> | undefined;
const loadFonts = () => (fonts ??= Promise.all(FONT_FILES.map(async ([family, file, weight]) => ({ family, weight, src: await fontFile(file) }))));

const brief = (list: readonly unknown[] = []): Diagnostic[] =>
  (list as Diagnostic[]).filter((d) => d.severity === "error" || d.severity === "warning").map(({ severity, code, message, path }) => ({ severity, code, message, path }));

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { output?: string; values?: Record<string, unknown> } | null;
  if (!body?.values || !["report", "brief", "card"].includes(body.output ?? "")) return Response.json({ error: 'Send { output: "report" | "brief" | "card", values }' }, { status: 400 });
  const { output, values } = body;
  try {
    if (output === "report") {
      const { pdf } = await renderPdf(createElement(Report as never, { ...values, format: "a4" }), { fonts: await loadFonts() });
      return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf" } });
    }
    if (output === "card") {
      const { image } = await renderImage(createElement(Card as never, { ...values, format: "card" }), { fonts: await loadFonts() });
      return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/png" } });
    }
    const { html, text, diagnostics } = await render(createElement(Brief as never, values));
    return Response.json({ html, text, diagnostics: brief(diagnostics) });
  } catch (e) {
    if (e instanceof ElementsError) return Response.json({ diagnostics: brief(e.diagnostics) }, { status: 422 });
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
