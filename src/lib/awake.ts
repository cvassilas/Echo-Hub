/** Keep the screen on (Android: window flag; browser: Screen Wake Lock, re-taken when the tab returns). */
import { Capacitor, registerPlugin } from "@capacitor/core";

const Launcher = registerPlugin<{ keepAwake(o: { on: boolean }): Promise<void> }>("AppLauncher");
let lock: any = null;
let wanted = false;

const onVisible = () => { if (wanted && document.visibilityState === "visible") take(); };
async function take() {
  try { lock = await (navigator as any).wakeLock?.request("screen"); } catch { /* not supported or refused */ }
}

export async function keepAwake(on: boolean) {
  wanted = on;
  if (Capacitor.isNativePlatform()) { await Launcher.keepAwake({ on }).catch(() => {}); return; }
  if (on) { await take(); document.addEventListener("visibilitychange", onVisible); }
  else { document.removeEventListener("visibilitychange", onVisible); try { await lock?.release(); } catch { /* */ } lock = null; }
}
