// Bereich: Kochen und Alltag
// Gesperrte Videos in der Meditations-Playlist werden übersprungen (Noah 22.12.2026 «a»): Nachrichten des Players lesen
import { describe, it, expect } from 'vitest';
import { embedUrl, ytError, isBlocked, SKIP_MAX, YT_ORIGIN, YT_LISTEN, YT_NEXT } from '../src/lib/medplaylist.js';

describe('Player-Nachrichten', () => {
  it('reads the error code of an «onError» message', () => {
    expect(ytError('{"event":"onError","info":101}')).toBe(101);
    expect(ytError({ event: 'onError', info: 150 })).toBe(150);
  });
  it('ignores every other message', () => {
    expect(ytError('{"event":"onReady"}')).toBeNull();
    expect(ytError('{"event":"infoDelivery","info":{"currentTime":3}}')).toBeNull();
    expect(ytError('kein json')).toBeNull();
    expect(ytError(null)).toBeNull();
    expect(ytError(42)).toBeNull();
  });
  it('skips only videos that cannot play here', () => {
    expect([100, 101, 150].every(isBlocked)).toBe(true);
    expect([2, 5, 0, 200].some(isBlocked)).toBe(false);
  });
  it('the player address stays as it was unless the page asks for messages', () => {
    const pl = { list: 'PLabcdefghijklmnop', video: null };
    expect(embedUrl(pl)).not.toContain('enablejsapi');
    const u = embedUrl(pl, { api: 'https://example.org' });
    expect(u).toContain('enablejsapi=1');
    expect(u).toContain('origin=https%3A%2F%2Fexample.org');
  });
  it('has a limit and clear messages', () => {
    expect(SKIP_MAX).toBeGreaterThan(5);
    expect(YT_ORIGIN).toBe('https://www.youtube-nocookie.com');
    expect(JSON.parse(YT_NEXT)).toEqual({ event: 'command', func: 'nextVideo', args: [] });
    expect(JSON.parse(YT_LISTEN).event).toBe('listening');
  });
});
