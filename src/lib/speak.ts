/** Spoken prompts ("TAPSE", "Kept 2.9") through the phone's text-to-speech, or the browser's. */
import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

let busyUntil = 0;
/** True while a prompt is playing (and briefly after), so the microphone doesn't act on our own voice. */
export const speaking = () => Date.now() < busyUntil;

export async function speak(text: string) {
  const t = text.trim();
  if (!t) return;
  busyUntil = Date.now() + 1500 + t.length * 90; // estimate, refined when speech ends
  try {
    if (Capacitor.isNativePlatform()) {
      await TextToSpeech.stop().catch(() => {});
      await TextToSpeech.speak({ text: t, lang: "en-GB", rate: 1.05, category: "playback" });
    } else if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
      await new Promise<void>((res) => { const u = new SpeechSynthesisUtterance(t); u.lang = "en-GB"; u.rate = 1.05; u.onend = () => res(); u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, 8000); });
    }
  } catch { /* no TTS engine: prompts are optional */ }
  busyUntil = Date.now() + 700; // let the recogniser's echo of the prompt settle
}

/** How a field's name is read aloud: drop brackets and expand a few abbreviations. */
export function spokenLabel(label: string): string {
  return label.replace(/\s*\(.*?\)/g, "")
    .replace(/\bVmax\b/g, "V max").replace(/\bVTI\b/g, "V T I").replace(/\bLVOT\b/g, "L V O T").replace(/\bRVOT\b/g, "R V O T")
    .replace(/\bEDV\b/g, "E D V").replace(/\bESV\b/g, "E S V").replace(/\bIVC\b/g, "I V C").replace(/\bPISA\b/g, "PEEZA")
    .replace(/\be′/g, "e prime").replace(/′/g, " prime").replace(/\bA4C\b/g, "4 chamber").replace(/\bA2C\b/g, "2 chamber");
}
