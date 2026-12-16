import "server-only";

export const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Reads a JSON body with a size limit, without trusting the Content-Length header. */
export async function readJson(req: Request, maxBytes = 20_000): Promise<unknown> {
  if (!req.headers.get("content-type")?.includes("application/json") || !req.body) return undefined;
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return undefined;
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return undefined;
  }
}
