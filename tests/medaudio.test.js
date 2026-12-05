// Bereich: Training, Woche und Challenge
// «Eigene Audios» auf der Meditationsseite (Noah 05.12.2026 «4a», «1a 2a 3a»): Regeln der Liste, Grenzen, der eigene Speicher
// der Dateien und der Player (Pause mit der Sitzung, Ende, kein Wiederholen). Alles erfundene Daten, nachgebautes Audio.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import 'fake-indexeddb/auto';
import { AUDIO_KEY, MB, MAX_FILE, WARN_TOTAL, checkFile, titleFromFile, audiosOf, curAudio, newAudio, addAudio, pickAudio, renameAudio, refileAudio, removeAudio, restoreAudio, totalBytes, isMuch, sizeText } from '../src/lib/medaudio.js';
import { putFile, getFile, hasFile, delFile, fileIds, _reset } from '../src/lib/medaudiostore.js';
import { bowlTimes } from '../src/lib/flowbowl.js';

const mk = (name, size = 5 * MB) => newAudio({ name, size, type: 'audio/mpeg' }, 1000);

describe('the files that are offered', () => {
  it('takes audio files and refuses everything else', () => {
    expect(checkFile({ name: 'a.mp3', type: 'audio/mpeg', size: 1000 })).toEqual({ ok: true });
    expect(checkFile({ name: 'a.m4a', type: '', size: 1000 })).toEqual({ ok: true }); // some phones give no type
    expect(checkFile({ name: 'a.jpg', type: 'image/jpeg', size: 1000 })).toEqual({ ok: false, why: 'type' });
    expect(checkFile({ name: 'a.txt', type: '', size: 1000 })).toEqual({ ok: false, why: 'type' });
    expect(checkFile({ name: 'a.mp3', type: 'audio/mpeg', size: 0 })).toEqual({ ok: false, why: 'empty' });
  });
  it('answer 2a: a file may be 100 MB at most', () => {
    expect(MAX_FILE).toBe(100 * MB);
    expect(checkFile({ name: 'a.mp3', type: 'audio/mpeg', size: 100 * MB }).ok).toBe(true);
    expect(checkFile({ name: 'a.mp3', type: 'audio/mpeg', size: 100 * MB + 1 })).toEqual({ ok: false, why: 'big' });
  });
  it('a name from the file name', () => {
    expect(titleFromFile('Morgen_Meditation_10min.mp3')).toBe('Morgen Meditation 10min');
    expect(titleFromFile('  a   b .WAV')).toBe('a b');
    expect(titleFromFile('x'.repeat(80) + '.mp3')).toHaveLength(60);
  });
});

describe('the list', () => {
  it('a stored setting is made safe', () => {
    expect(audiosOf(null)).toEqual({ cur: null, items: [] });
    expect(audiosOf({ cur: 'zzz', items: [{ id: 'a', title: ' Eins ', size: '12', type: 'audio/mpeg' }, { title: 'no id' }, null] })).toEqual({ cur: 'a', items: [{ id: 'a', title: 'Eins', size: 12, type: 'audio/mpeg', at: 0 }] });
  });
  it('add chooses the new one; an empty name becomes «Audio 2»', () => {
    const a = { ...mk('Eins.mp3') };
    const b = { ...mk('x.mp3'), id: 'b', title: '' };
    const s1 = addAudio(null, a, 'Audio');
    expect(s1.cur).toBe(a.id);
    const s2 = addAudio(s1, b, 'Audio');
    expect(s2.cur).toBe('b');
    expect(s2.items.map((x) => x.title)).toEqual(['Eins', 'Audio 2']);
  });
  it('rename, pick, refile, remove and Undo', () => {
    let s = addAudio(addAudio(null, { ...mk('Eins.mp3'), id: 'a' }), { ...mk('Zwei.mp3'), id: 'b' });
    s = renameAudio(s, 'a', ' Neu ');
    expect(s.items[0].title).toBe('Neu');
    expect(renameAudio(s, 'a', '   ').items[0].title).toBe('Neu'); // an empty name is no rename
    s = pickAudio(s, 'a');
    expect(curAudio(s).id).toBe('a');
    s = refileAudio(s, 'a', { size: 7 * MB, type: 'audio/ogg' });
    expect(s.items[0]).toMatchObject({ title: 'Neu', size: 7 * MB, type: 'audio/ogg' });
    const gone = s.items[0];
    s = removeAudio(s, 'a');
    expect(s.items.map((x) => x.id)).toEqual(['b']);
    expect(s.cur).toBe('b');
    s = restoreAudio(s, gone, 0);
    expect(s.items.map((x) => x.id)).toEqual(['a', 'b']);
    expect(restoreAudio(s, gone, 0).items).toHaveLength(2); // not twice
  });
  it('answer 2a: from 300 MB together the card says it is a lot', () => {
    expect(WARN_TOTAL).toBe(300 * MB);
    const s = { cur: 'a', items: [{ id: 'a', title: 'A', size: 200 * MB }] };
    expect(totalBytes(s)).toBe(200 * MB);
    expect(isMuch(s)).toBe(false);
    expect(isMuch(s, 100 * MB)).toBe(true);
    expect(isMuch({ ...s, items: [...s.items, { id: 'b', title: 'B', size: 100 * MB }] })).toBe(true);
  });
  it('sizes are written with a comma', () => {
    expect(sizeText(0)).toBe('<1 MB');
    expect(sizeText(1.5 * MB)).toBe('1,5 MB');
    expect(sizeText(23.4 * MB)).toBe('23 MB');
    expect(sizeText(2048 * MB)).toBe('2,0 GB');
  });
  it('the key is its own setting', () => {
    expect(AUDIO_KEY).toBe('flow.medAudios');
  });
});

describe('answer 3a: no start gong, the file does not repeat', () => {
  it('a session with an audio has only the end gong', () => {
    expect(bowlTimes(1200, { mode: 'none', start: false })).toEqual([1200]);
  });
});

describe('the store of the files (own database, not the app database)', () => {
  beforeEach(() => _reset());
  it('keeps a file, finds it again and forgets it', async () => {
    const blob = new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'audio/wav' });
    await putFile('au-1', blob);
    expect(await hasFile('au-1')).toBe(true);
    const back = await getFile('au-1');
    expect(back.size).toBe(4);
    expect(await fileIds()).toContain('au-1');
    await delFile('au-1');
    expect(await hasFile('au-1')).toBe(false);
    expect(await getFile('au-1')).toBeNull();
  });
  it('is no table of the app database', async () => {
    const names = (await indexedDB.databases?.())?.map((d) => d.name) ?? [];
    if (names.length) expect(names).toContain('pack-generator-audio');
    const { createDb } = await import('../src/lib/db.js');
    const d = createDb('pack-generator-audiocheck');
    await d.open();
    expect(d.tables.map((x) => x.name)).not.toContain('files');
    d.close();
  });
});

describe('the player', () => {
  let player;
  let made;
  beforeEach(async () => {
    vi.useFakeTimers();
    made = [];
    globalThis.Audio = class {
      constructor(src) {
        this.src = src;
        this.listeners = {};
        this.paused = true;
        this.volume = 1;
        made.push(this);
      }
      addEventListener(n, f) {
        this.listeners[n] = f;
      }
      play() {
        this.paused = false;
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
      removeAttribute() {}
      load() {}
    };
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:test');
    globalThis.URL.revokeObjectURL = vi.fn();
    vi.resetModules();
    player = await import('../src/lib/med/ownaudio.svelte.js');
  });
  afterEach(() => {
    vi.useRealTimers();
    delete globalThis.Audio;
  });
  const blob = () => new Blob([new Uint8Array(8)], { type: 'audio/wav' });

  it('plays from the start and is not repeated', () => {
    expect(player.startOwn(blob(), { title: 'Eins', session: true })).toBe(true);
    expect(player.own).toMatchObject({ on: true, paused: false, title: 'Eins', session: true });
    expect(made[0].loop).toBeFalsy();
    made[0].listeners.ended(); // the file is over: quiet, no repeat
    expect(player.own.on).toBe(false);
    expect(made).toHaveLength(1);
  });
  it('the session pause pauses the audio of the session and goes on with it', () => {
    player.startOwn(blob(), { title: 'Eins', session: true });
    player.pauseSessionAudio(true);
    expect(made[0].paused).toBe(true);
    expect(player.own.paused).toBe(true);
    player.pauseSessionAudio(false);
    expect(made[0].paused).toBe(false);
    expect(player.own.paused).toBe(false);
  });
  it('a pause of the session does not touch an audio that was only played', () => {
    player.startOwn(blob(), { title: 'Eins' });
    player.pauseSessionAudio(true);
    expect(made[0].paused).toBe(false);
    player.endSessionAudio();
    expect(player.own.on).toBe(true);
  });
  it('the end of a session fades the audio out softly, then it is gone', () => {
    player.startOwn(blob(), { title: 'Eins', session: true });
    player.endSessionAudio();
    expect(player.own.on).toBe(true); // still fading
    vi.advanceTimersByTime(2500);
    expect(player.own.on).toBe(false);
    expect(made[0].paused).toBe(true);
    expect(URL.revokeObjectURL).toHaveBeenCalled();
  });
  it('a file that cannot be played says so and leaves nothing running', async () => {
    globalThis.Audio = class {
      constructor() {
        this.listeners = {};
      }
      addEventListener() {}
      play() {
        return Promise.reject(new Error('no'));
      }
      pause() {}
      removeAttribute() {}
      load() {}
    };
    player.startOwn(blob(), { title: 'Kaputt' });
    await vi.advanceTimersByTimeAsync(0);
    expect(player.own.on).toBe(false);
    expect(player.own.failed).toBe(true);
  });
  it('stop (without fade) ends it at once', () => {
    player.startOwn(blob(), { title: 'Eins' });
    player.stopOwn(0);
    expect(player.own.on).toBe(false);
  });
});
