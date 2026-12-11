// What may cross between the player's frames and the app. States come from
// the servers' pages (third-party code), commands from the app; both are
// checked here and only plain, bounded values get through. The wrapper page
// runs this same code (scripts/frame.mjs inlines it), and so do the tests.

import type { PlayerCommand, PlayerState, Track } from './types';

const MAX_SECONDS = 86400;
const MAX_TRACKS = 50;
const LABEL_MAX = 80;
const LANGUAGE_MAX = 16;
const MAX_QUALITIES = 12;
const QUALITY = /^\d{3,4}p$/;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function inRange(v: unknown, min: number, max: number): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
}

/** A command from the app, or null if it isn't one the player understands. */
export function checkCommand(input: unknown): PlayerCommand | null {
  if (!isObject(input)) return null;
  switch (input.action) {
    case 'play':
    case 'pause':
    case 'toggle':
    case 'report':
      return { action: input.action };
    case 'seek':
      return inRange(input.time, 0, MAX_SECONDS) ? { action: 'seek', time: input.time } : null;
    case 'seekBy':
      return inRange(input.delta, -3600, 3600) ? { action: 'seekBy', delta: input.delta } : null;
    case 'setRate':
      return inRange(input.rate, 0.25, 4) ? { action: 'setRate', rate: input.rate } : null;
    case 'setVolume':
      return inRange(input.volume, 0, 1) ? { action: 'setVolume', volume: input.volume } : null;
    case 'setMuted':
      return typeof input.muted === 'boolean' ? { action: 'setMuted', muted: input.muted } : null;
    case 'setTrack':
      return Number.isInteger(input.index) && inRange(input.index, -1, MAX_TRACKS) ? { action: 'setTrack', index: input.index } : null;
    case 'setQuality':
      return input.quality === 'auto' || (typeof input.quality === 'string' && QUALITY.test(input.quality)) ? { action: 'setQuality', quality: input.quality } : null;
    case 'clean':
      return typeof input.on === 'boolean' ? { action: 'clean', on: input.on } : null;
    default:
      return null;
  }
}

/** A state from a player frame, cleaned, or null if anything about it is off. */
export function checkState(input: unknown): PlayerState | null {
  if (!isObject(input)) return null;
  const { event, playing, buffering, time, duration, buffered, rate, volume, muted, tracks, track, qualities, quality } = input;
  if (event !== 'state' && event !== 'ended') return null;
  if (typeof playing !== 'boolean' || typeof buffering !== 'boolean' || typeof muted !== 'boolean') return null;
  if (!inRange(time, 0, MAX_SECONDS) || !inRange(duration, 0, MAX_SECONDS) || !inRange(buffered, 0, MAX_SECONDS)) return null;
  if (!inRange(rate, 0.25, 4) || !inRange(volume, 0, 1)) return null;
  if (!Array.isArray(tracks) || tracks.length > MAX_TRACKS) return null;
  const cleanTracks: Track[] = [];
  for (const t of tracks) {
    if (!isObject(t) || typeof t.label !== 'string') return null;
    const clean: Track = { label: t.label.slice(0, LABEL_MAX) };
    if (typeof t.language === 'string' && t.language) clean.language = t.language.slice(0, LANGUAGE_MAX);
    cleanTracks.push(clean);
  }
  const showing = Number.isInteger(track) && (track as number) >= 0 && (track as number) < cleanTracks.length ? (track as number) : -1;
  // Qualities are extra: a frame that sends none (or odd ones) still plays, just without the menu.
  const cleanQualities = Array.isArray(qualities) && qualities.length <= MAX_QUALITIES ? qualities.filter((q): q is string => typeof q === 'string' && QUALITY.test(q)) : [];
  const picked = typeof quality === 'string' && cleanQualities.includes(quality) ? quality : 'auto';
  return { event, playing, buffering, time, duration, buffered, rate, volume, muted, tracks: cleanTracks, track: showing, qualities: cleanQualities, quality: picked };
}

/** Where the wrapper page claims to be (bridge.ts's WRAPPER_BASE_URL). */
const WRAPPER_ORIGIN = 'https://localhost';
const MAX_MESSAGE = 32 * 1024;

export type AppMessage = { c: 'state'; p: PlayerState | null } | { c: 'problem' } | { c: 'load' };

/**
 * A message reaching the app's WebView handler. On Android every frame can
 * call it (ads included), so only the wrapper page's own messages count, and
 * states are checked again.
 */
export function checkAppMessage(data: unknown, origin: unknown): AppMessage | null {
  if (typeof data !== 'string' || data.length > MAX_MESSAGE || typeof origin !== 'string') return null;
  let from: string;
  try {
    from = new URL(origin).origin;
  } catch {
    return null;
  }
  if (from !== WRAPPER_ORIGIN) return null;
  let message: unknown;
  try {
    message = JSON.parse(data);
  } catch {
    return null;
  }
  if (!isObject(message)) return null;
  if (message.c === 'problem') return { c: 'problem' };
  if (message.c === 'load') return { c: 'load' };
  if (message.c !== 'state') return null;
  if (message.p === null) return { c: 'state', p: null };
  const state = checkState(message.p);
  return state ? { c: 'state', p: state } : null;
}
