// What the player's frames and the app say to each other. The in-frame
// script (frame.js) reports PlayerState; the app sends PlayerCommand.
// protocol.ts checks both before they're used.

export interface Track {
  label: string;
  language?: string;
}

export interface PlayerState {
  /** 'state' for a normal report; 'ended' when the video reached its end. */
  event: 'state' | 'ended';
  playing: boolean;
  buffering: boolean;
  /** Seconds. */
  time: number;
  duration: number;
  /** How far ahead is loaded, in seconds. */
  buffered: number;
  rate: number;
  volume: number;
  muted: boolean;
  tracks: Track[];
  /** The showing subtitle track, or -1 for none. */
  track: number;
  /** Qualities the server's player can switch between, best first ("1080p"); empty when it can't. */
  qualities: string[];
  /** The one picked, or "auto" when the server's player chooses. */
  quality: string;
}

export type PlayerCommand =
  | { action: 'play' | 'pause' | 'toggle' | 'report' }
  | { action: 'seek'; time: number }
  | { action: 'seekBy'; delta: number }
  | { action: 'setRate'; rate: number }
  | { action: 'setVolume'; volume: number }
  | { action: 'setMuted'; muted: boolean }
  | { action: 'setTrack'; index: number }
  | { action: 'setQuality'; quality: string }
  | { action: 'clean'; on: boolean };

export interface PlayableMedia {
  type: 'movie' | 'tv';
  id: number;
  title: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  imdbId?: string | null;
  season?: number;
  episode?: number;
  episodeTitle?: string | null;
}

export interface PlayerHandle {
  command(command: PlayerCommand): void;
}
