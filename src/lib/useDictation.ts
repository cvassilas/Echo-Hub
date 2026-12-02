import { useEffect, useRef, useState } from "react";
import { startDictation, StopDictation } from "./dictation";

/**
 * Continuous dictation that hands over each finished phrase once it has been stable for `settleMs`
 * (so partial guesses aren't acted on). `transcript` is everything heard for display.
 */
export function useDictation(onPhrase: (phrase: string) => void, settleMs = 900) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<StopDictation | null>(null);
  const done = useRef(0); // characters already handed over
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cb = useRef(onPhrase);
  cb.current = onPhrase;

  const flush = (full: string) => {
    const fresh = full.slice(done.current).trim();
    done.current = full.length;
    if (fresh) cb.current(fresh);
  };

  const start = async () => {
    setError(null); setTranscript(""); done.current = 0;
    try {
      stopRef.current = await startDictation({
        onText: (t) => {
          setTranscript(t);
          if (t.length < done.current) done.current = 0; // recogniser restarted its text
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => flush(t), settleMs);
        },
        onEnd: (err) => { setListening(false); if (err) setError(err); },
      });
      setListening(true);
    } catch (e: any) { setError(e?.message || "Couldn't start voice input."); setListening(false); }
  };
  const stop = () => { stopRef.current?.(); stopRef.current = null; setListening(false); if (timer.current) clearTimeout(timer.current); };
  /** Forget what's been heard so far (e.g. after moving to a new step). */
  const reset = () => { done.current = transcript.length; };

  useEffect(() => () => { stopRef.current?.(); if (timer.current) clearTimeout(timer.current); }, []);
  return { listening, transcript, error, start, stop, toggle: () => (listening ? stop() : start()), reset };
}
