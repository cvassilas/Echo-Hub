/**
 * Voice dictation that works in the Android app and in a browser.
 *
 * The Android WebView has no Web Speech API, so the app uses the phone's own speech
 * recogniser through a native plugin. Android's recogniser stops after each pause, so
 * it is restarted until you tap stop, and the text from each stretch is joined up.
 */
import { Capacitor, PluginListenerHandle } from "@capacitor/core";
import { SpeechRecognition as NativeSR } from "@capacitor-community/speech-recognition";

export interface DictationHandlers {
  /** Everything said since dictation started (finished phrases plus the one in progress). */
  onText: (transcript: string) => void;
  /** Called once when dictation ends; `error` is a plain-English reason if it failed. */
  onEnd: (error?: string) => void;
}

export type StopDictation = () => void;

const join = (a: string, b: string) => [a.trim(), b.trim()].filter(Boolean).join(" ");

export async function startDictation(h: DictationHandlers, lang = "en-GB"): Promise<StopDictation> {
  return Capacitor.isNativePlatform() ? startNative(h, lang) : startWeb(h, lang);
}

async function startNative(h: DictationHandlers, lang: string): Promise<StopDictation> {
  const { available } = await NativeSR.available().catch(() => ({ available: false }));
  if (!available) throw new Error("This phone has no speech recogniser turned on. Install or update the Google app (it provides voice typing), then try again.");
  let perm = await NativeSR.checkPermissions().catch(() => ({ speechRecognition: "prompt" as const }));
  if (perm.speechRecognition !== "granted") perm = await NativeSR.requestPermissions();
  if (perm.speechRecognition !== "granted") throw new Error("Microphone access is off for Echo Hub. Turn it on in Android Settings → Apps → Echo Hub → Permissions → Microphone.");

  let active = true;
  let finals = "";
  let partial = "";
  let restarting = false;
  let failures = 0;
  let lastCommitted = "";
  const commit = () => { if (partial.trim()) { finals = join(finals, partial); lastCommitted = partial.trim(); } partial = ""; };
  const handles: PluginListenerHandle[] = [];
  const emit = () => h.onText(join(finals, partial));

  handles.push(await NativeSR.addListener("partialResults", (d: { matches?: string[] }) => {
    const m = d?.matches?.[0];
    if (m === undefined || !active) return;
    if (!partial && m.trim() === lastCommitted) return; // late copy of the phrase just saved
    partial = m; failures = 0; emit();
  }));

  const begin = async () => {
    if (!active) return;
    try {
      await NativeSR.start({ language: lang, maxResults: 1, partialResults: true, popup: false });
    } catch (e: any) {
      if (++failures >= 3) finish(String(e?.message || e || "Dictation stopped."));
    }
  };

  const finish = (err?: string) => {
    if (!active) return;
    active = false;
    clearInterval(timer);
    NativeSR.stop().catch(() => {});
    handles.forEach((x) => x.remove());
    commit();
    emit();
    h.onEnd(err && !/no match|speech timeout|didn't understand/i.test(err) ? friendly(err) : undefined);
  };

  // Android ends recognition after each pause: start again until stop is tapped.
  const timer = setInterval(async () => {
    if (!active || restarting) return;
    const { listening } = await NativeSR.isListening().catch(() => ({ listening: false }));
    if (listening || !active) return;
    restarting = true;
    setTimeout(async () => { // give the last phrase time to arrive
      commit();
      await begin();
      restarting = false;
    }, 900);
  }, 700);

  await begin();
  return () => finish();
}

function friendly(err: string): string {
  if (/permission/i.test(err)) return "Microphone access is off for Echo Hub. Turn it on in Android Settings → Apps → Echo Hub → Permissions.";
  if (/network|server/i.test(err)) return "Voice recognition needs a connection on this phone. Try again with signal, or download offline English in Google voice typing settings.";
  if (/busy/i.test(err)) return "The microphone is busy with another app. Close it and try again.";
  return `Dictation stopped: ${err}`;
}

async function startWeb(h: DictationHandlers, lang: string): Promise<StopDictation> {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) throw new Error("Voice dictation isn't available in this browser. Use the microphone on your keyboard instead.");
  const r = new SR();
  r.continuous = true;
  r.interimResults = true;
  r.lang = lang;
  let stopped = false;
  let lastErr: string | undefined;
  r.onresult = (ev: any) => {
    let t = "";
    for (let i = 0; i < ev.results.length; i++) t = join(t, ev.results[i][0].transcript);
    h.onText(t);
  };
  r.onerror = (ev: any) => { if (ev?.error && ev.error !== "no-speech" && ev.error !== "aborted") lastErr = ev.error === "not-allowed" ? "Microphone access was blocked. Allow it in the browser's site settings." : `Dictation stopped: ${ev.error}`; };
  r.onend = () => { if (!stopped) { stopped = true; h.onEnd(lastErr); } };
  r.start();
  return () => { try { r.stop(); } catch { /* */ } };
}
