import { useSyncExternalStore } from "react";
import type { AnswerOutcome } from "./feedback-state";

const preferenceKey = "peerswap:learning-feedback-sound";
const preferenceEvent = "peerswap:learning-feedback-sound-change";
const played = new Set<string | symbol>();
let context: AudioContext | undefined;
let current: OscillatorNode | undefined;
let memoryPreference: boolean | undefined;

export function isEnabled() {
  if (typeof window === "undefined") return true;
  try {
    const stored = localStorage.getItem(preferenceKey);
    return stored === null ? (memoryPreference ?? true) : stored !== "off";
  } catch {
    return memoryPreference ?? true;
  }
}

export function setEnabled(enabled: boolean) {
  memoryPreference = enabled;
  try {
    localStorage.setItem(preferenceKey, enabled ? "on" : "off");
  } catch {
    // Keep the in-memory preference when storage is unavailable.
  }
  if (!enabled) stopCurrent();
  window.dispatchEvent(new Event(preferenceEvent));
}

function subscribe(update: () => void) {
  window.addEventListener(preferenceEvent, update);
  function onStorage(event: StorageEvent) {
    if (event.key !== preferenceKey && event.key !== null) return;
    if (!isEnabled()) stopCurrent();
    update();
  }
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(preferenceEvent, update);
    window.removeEventListener("storage", onStorage);
  };
}

export function useFeedbackSound() {
  return useSyncExternalStore(subscribe, isEnabled, () => true);
}

function stopCurrent() {
  try {
    current?.stop();
  } catch {
    // It may already have ended.
  }
}

/** Call synchronously from a submit or toggle interaction while activation is available. */
export function activateFeedbackAudio() {
  if (!isEnabled() || typeof AudioContext === "undefined") return;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => undefined);
  } catch {
    // Visual and accessible feedback are independent of audio availability.
  }
}

export function playFeedback(outcome: AnswerOutcome, event: string | symbol) {
  if (played.has(event)) return;
  played.add(event);
  if (played.size > 64) played.delete(played.values().next().value!);
  if (!isEnabled() || context?.state !== "running") return;
  let oscillator: OscillatorNode | undefined;
  let gain: GainNode | undefined;
  try {
    stopCurrent();
    oscillator = context.createOscillator();
    gain = context.createGain();
    const start = context.currentTime;
    const correct = outcome === "correct";
    const duration = correct ? 0.205 : 0.162;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(correct ? 523.25 : 392, start);
    oscillator.frequency.exponentialRampToValueAtTime(
      correct ? 783.99 : 293.66,
      start + duration * 0.66,
    );
    gain.gain.setValueAtTime(0.0003, start);
    gain.gain.exponentialRampToValueAtTime(correct ? 0.065 : 0.047, start + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0003, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.onended = () => {
      oscillator?.disconnect();
      gain?.disconnect();
      if (current === oscillator) current = undefined;
    };
    oscillator.start(start);
    oscillator.stop(start + duration);
    current = oscillator;
  } catch {
    oscillator?.disconnect();
    gain?.disconnect();
  }
}
