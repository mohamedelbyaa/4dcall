// Shared password in front of the public demo link (workers.dev), plus noindex.
// This is not product auth: roles and permissions stay in the app's own server
// checks. Used only by worker.ts, so local `npm run dev` is not affected.

export type DemoGateEnv = {
  /** Cloudflare secret. Never put its value in the repo. */
  DEMO_PASSWORD?: string;
  /** "off" only in `previews`, which already sit behind Cloudflare Access. */
  DEMO_GATE?: string;
};

const encoder = new TextEncoder();

async function samePassword(given: string, expected: string) {
  // Compare fixed-length hashes so timing says nothing about the password.
  const [a, b] = await Promise.all(
    [given, expected].map(
      async (value) => new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))),
    ),
  );
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

/** Password from a Basic Authorization header. The username is ignored. */
function readPassword(header: string | null) {
  const encoded = header?.match(/^Basic\s+(\S+)$/i)?.[1];
  if (!encoded) return null;
  try {
    const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const colon = decoded.indexOf(":");
    return colon === -1 ? null : decoded.slice(colon + 1);
  } catch {
    return null;
  }
}

function refuse(status: 401 | 503, headers?: HeadersInit) {
  return new Response(null, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

/** Returns the response to send instead of the app, or null to let it through. */
export async function checkDemoGate(request: Request, env: DemoGateEnv) {
  if (env.DEMO_GATE === "off") return null;
  // Stay closed when the secret is missing, so a setup mistake never opens the link.
  if (!env.DEMO_PASSWORD) return refuse(503);

  const given = readPassword(request.headers.get("Authorization"));
  if (given !== null && (await samePassword(given, env.DEMO_PASSWORD))) {
    return null;
  }
  return refuse(401, {
    "WWW-Authenticate": 'Basic realm="Demo", charset="UTF-8"',
  });
}

/** Keeps every response, files included, out of search engines. */
export function withNoindex(response: Response) {
  const copy = new Response(response.body, response);
  copy.headers.set("X-Robots-Tag", "noindex, nofollow");
  return copy;
}
