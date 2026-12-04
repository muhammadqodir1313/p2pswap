import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activateFeedbackAudio,
  isEnabled,
  playFeedback,
  setEnabled,
} from "../src/features/learning/activities/feedback-audio.ts";

test("feedback audio safely deduplicates, mutes, unlocks and disposes bounded tones", async (t) => {
  function globalValue(key, value) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, writable: true, configurable: true });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  const storage = new Map();
  globalValue("window", new EventTarget());
  globalValue("localStorage", {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  });
  globalValue("AudioContext", undefined);
  assert.equal(isEnabled(), true);
  assert.doesNotThrow(activateFeedbackAudio);
  assert.doesNotThrow(() => playFeedback("correct", "unsupported"));

  const telemetry = { contexts: 0, resumes: 0, starts: 0, disconnects: 0, notes: [], gain: [] };
  let failUnlock = true;
  let failOscillator = false;
  globalThis.AudioContext = class {
    state = "suspended";
    currentTime = 1;
    destination = {};
    constructor() {
      telemetry.contexts++;
    }
    async resume() {
      telemetry.resumes++;
      if (failUnlock) throw new Error("suspended");
      this.state = "running";
    }
    createGain() {
      return {
        gain: {
          setValueAtTime: () => {},
          exponentialRampToValueAtTime: (value) => telemetry.gain.push(value),
        },
        connect() {},
        disconnect() {
          telemetry.disconnects++;
        },
      };
    }
    createOscillator() {
      if (failOscillator) throw new Error("oscillator unavailable");
      return {
        frequency: {
          setValueAtTime: (hz) => telemetry.notes.push(hz),
          exponentialRampToValueAtTime: (hz) => telemetry.notes.push(hz),
        },
        connect: (gain) => gain,
        start: () => telemetry.starts++,
        stop(when) {
          if (when === undefined) this.onended?.();
        },
        disconnect() {
          telemetry.disconnects++;
        },
      };
    }
  };
  activateFeedbackAudio();
  await Promise.resolve();
  playFeedback("incorrect", "suspended");
  assert.equal(telemetry.starts, 0);
  failUnlock = false;
  activateFeedbackAudio();
  await Promise.resolve();
  playFeedback("correct", "once");
  playFeedback("incorrect", "once");
  assert.equal(telemetry.starts, 1);
  playFeedback("incorrect", "second");
  assert.equal(telemetry.disconnects, 2);
  setEnabled(false);
  playFeedback("correct", "muted");
  assert.equal(isEnabled(), false);
  assert.equal(telemetry.disconnects, 4);
  assert.equal(telemetry.starts, 2);
  assert.equal(telemetry.contexts, 1);
  assert.equal(telemetry.resumes, 2);
  assert.ok(telemetry.notes[0] < telemetry.notes[1]);
  assert.ok(telemetry.notes[2] > telemetry.notes[3]);
  assert.ok(telemetry.gain.every((gain) => gain <= 0.065));
  setEnabled(true);
  failOscillator = true;
  assert.doesNotThrow(() => playFeedback("correct", "failed-playback"));
  assert.equal(telemetry.starts, 2);
});
