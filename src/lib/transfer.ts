/**
 * "Send to PC": end-to-end encrypted hand-over of report text to a hospital computer.
 * The phone makes a one-off 10-character code. From it both sides derive (PBKDF2) an AES-256-GCM key
 * and a relay topic name, so the relay (ntfy.sh, which keeps messages ~12 h) only ever holds ciphertext
 * and can't work out the code. The PC opens /r/ on the Echo Hub website and types the code.
 * public/r/index.html holds the matching decryptor; keep the two in step.
 */
export const RELAY = "https://ntfy.sh";
export const RECEIVE_URL = "https://cvassilas.github.io/Echo-Hub/r/";
const ALPHA = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // no 0/O, 1/I/L
const SALT = "echohub-transfer-v1";

export const normaliseCode = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, "").split("").filter((ch) => ALPHA.includes(ch)).join("");
export const prettyCode = (c: string) => `${c.slice(0, 3)}-${c.slice(3, 6)}-${c.slice(6)}`;

export function makeCode(len = 10): string {
  const out: string[] = [];
  const buf = new Uint8Array(1);
  while (out.length < len) { crypto.getRandomValues(buf); if (buf[0] < 248) out.push(ALPHA[buf[0] % 31]); } // 248 = 8×31, unbiased
  return out.join("");
}

async function derive(code: string) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey("raw", enc.encode(normaliseCode(code)), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(SALT), iterations: 100000 }, base, 384));
  const key = await crypto.subtle.importKey("raw", bits.slice(0, 32), "AES-GCM", false, ["encrypt", "decrypt"]);
  const topic = "eh_" + Array.from(bits.slice(32, 48), (b) => b.toString(16).padStart(2, "0")).join("");
  return { key, topic };
}

const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function deflate(data: Uint8Array): Promise<Uint8Array | null> {
  if (typeof (window as any).CompressionStream === "undefined") return null;
  const s = new Blob([data as BlobPart]).stream().pipeThrough(new (window as any).CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

/** Encrypt and post the text; returns the code to type on the PC. */
export async function sendToPc(text: string, label?: string): Promise<string> {
  const code = makeCode();
  const { key, topic } = await derive(code);
  const plain = new TextEncoder().encode(JSON.stringify({ v: 1, text, label: label || "", at: Date.now() }));
  const z = await deflate(plain);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, z ?? plain));
  const body = `EH1${z ? "z" : "n"}.${b64u(new Uint8Array([...iv, ...ct]))}`;
  const r = await fetch(`${RELAY}/${topic}`, { method: "POST", body, headers: { "Content-Type": "text/plain" } }).catch(() => null);
  if (!r || !r.ok) throw new Error(r ? `The relay refused it (${r.status}). Try again, or use Email to me.` : "No connection to the relay. Check the phone's data/Wi-Fi, or use Email to me.");
  return code;
}
