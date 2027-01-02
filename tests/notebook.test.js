// v0.48.0 «Notizen»: kept notes, topics, tags, pinning, checklists, Markdown, the line on Today.
import { describe, it, expect } from 'vitest';
import { tagsOf, linkFrom, checklistFrom, newKeptNote, togglePin, noteList, filterCounts, todayNotes, notesMarkdown, noteTitle, addLink, MAX_PINNED, continueList, topicLabel, cleanTitle, notePreview, sinceDay, contextCounts } from '../src/lib/notebook.js';

const P = 'test_data_gtp_';
const kept = (id, extra = {}) => ({ id, kind: 'note', status: 'kept', at: '2026-10-01T08:00:00.000Z', title: `${P} ${id}`, text: '', topic: 'general', ...extra });

describe('capture', () => {
  it('reads #tags, a link and checklist lines', () => {
    expect(tagsOf('Vorne 2,1 bar #druck #Gravel #druck')).toEqual(['druck', 'gravel']);
    expect(linkFrom(`${P} Route https://example.org/r?x=1).`)).toEqual({ title: `${P} Route`, url: 'https://example.org/r?x=1', host: 'example.org' });
    expect(linkFrom('no link')).toBeNull();
    expect(checklistFrom('Einkaufen\n- Gas\n[x] Wachs\n[ ] Riegel')).toEqual({ items: [{ text: 'Gas', done: false }, { text: 'Wachs', done: true }, { text: 'Riegel', done: false }], text: 'Einkaufen' });
    // Paket NE: Markdown ticks «- [ ] …» / «- [x] …» are ticks, not points «[ ] …»
    expect(checklistFrom('- [ ] Gas\n- [x] Wachs').items).toEqual([{ text: 'Gas', done: false }, { text: 'Wachs', done: true }]);
  });

  it('makes a kept note: title from the first line, topic from the text, the link kept, nothing fetched', () => {
    const n = newKeptNote({ text: `${P} Jura-Wochenende\nRoute über den Pass\n- Gas` }, { id: 'n1', now: '2026-10-09T07:00:00.000Z' });
    expect(n).toMatchObject({ status: 'kept', title: `${P} Jura-Wochenende`, text: 'Route über den Pass', topic: 'trips', checklist: [{ text: 'Gas', done: false }], pinned: false });
    const l = newKeptNote({ text: `${P} Via Valtellina https://example.org/route` }, { id: 'n2' });
    expect(l.link).toEqual({ title: `${P} Via Valtellina`, url: 'https://example.org/route' });
    expect(newKeptNote({ text: 'Intervalle 4×8 min Schwelle' }, { id: 'n3' }).topic).toBe('training');
    expect(newKeptNote({ text: 'irgendwas', topic: 'gear' }, { id: 'n4' }).topic).toBe('gear');
  });
});

describe('pinning, lists and Today', () => {
  const notes = [
    kept('a', { pinned: true, checklist: [{ text: 'x', done: true }, { text: 'y', done: false }] }),
    kept('b', { pinned: true, topic: 'bike', link: { title: 'L', url: 'https://example.org' }, at: '2026-10-05T08:00:00.000Z' }),
    kept('c', { pinned: true, checklist: [{ text: 'z', done: true }] }),
    kept('d', { topic: 'trips', text: 'Mit Zug #zug', at: '2026-10-08T08:00:00.000Z' }),
    { id: 'open', status: 'open', text: 'inbox entry', at: '2026-10-09T08:00:00.000Z' },
  ];
  it('pins at most 3', () => {
    expect(MAX_PINNED).toBe(3);
    expect(togglePin(notes, 'd')).toEqual({ ok: false, full: true });
    expect(togglePin(notes, 'a')).toEqual({ ok: true, pinned: false });
  });
  it('filters and searches only kept notes, newest first', () => {
    expect(noteList(notes).map((n) => n.id)).toEqual(['d', 'b', 'a', 'c']);
    expect(noteList(notes, { filter: 'topic:bike' }).map((n) => n.id)).toEqual(['b']);
    expect(noteList(notes, { filter: 'check' }).map((n) => n.id)).toEqual(['a', 'c']);
    expect(noteList(notes, { query: '#zug' }).map((n) => n.id)).toEqual(['d']);
    expect(filterCounts(notes)).toMatchObject({ all: 4, pinned: 3, link: 1, 'topic:trips': 1 });
  });
  it('Today: one line only for pinned notes with an open checklist', () => {
    expect(todayNotes(notes)).toEqual([{ id: 'a', title: `${P} a`, open: 1, total: 2 }]);
  });
  it('exports Markdown by topic with checklists and links', () => {
    const md = notesMarkdown(notes, { topicName: (k) => ({ __title: 'Notes', __pinned: 'pinned', bike: 'Bike', trips: 'Trip ideas', general: 'General' })[k] ?? k });
    expect(md).toContain('# Notes');
    expect(md).toContain('## Bike');
    expect(md).toContain(`### ${P} a (pinned)`);
    expect(md).toContain('- [x] x\n- [ ] y');
    expect(md).toContain('[L](https://example.org)');
    expect(md).not.toContain('inbox entry');
  });
  it('keeps the note when something is made from it', () => {
    const n = addLink(kept('e'), { kind: 'wish', ref: 'LX01', label: 'Wishlist' }, 'now');
    expect(n.links).toEqual([{ kind: 'wish', ref: 'LX01', label: 'Wishlist' }]);
    expect(noteTitle({ text: 'first\nsecond' })).toBe('first');
  });
});

describe('checklist in the capture field (Impeccable Notizen F1, Noah «1-5a» 01.01.2027)', () => {
  it('Enter on a «- » line starts the next point, on an empty «- » the list ends', () => {
    const t1 = '- Regenjacke';
    expect(continueList(t1, t1.length)).toEqual({ text: '- Regenjacke\n- ', caret: 15 });
    expect(continueList('- [ ] Gas', 9)).toEqual({ text: '- [ ] Gas\n- [ ] ', caret: 16 });
    // in the middle of the text: the rest of the line moves to the new point
    expect(continueList('- Akku laden', 6)).toEqual({ text: '- Akku\n-  laden', caret: 9 });
    // an empty point ends the list: the dash goes, the line stays empty
    expect(continueList('- Regenjacke\n- ', 15)).toEqual({ text: '- Regenjacke\n', caret: 13 });
    // other lines, a range of selected text and the start of a line: Enter does its normal work
    expect(continueList('Regenjacke', 10)).toBeNull();
    expect(continueList('- Regenjacke', 3, 8)).toBeNull();
    expect(continueList('- Regenjacke', 0)).toBeNull();
    expect(continueList('Kopf\n- a\nSchluss', 17)).toBeNull();
  });
  it('an empty «- » left by the checklist button is no text and no point', () => {
    expect(checklistFrom('Regenjacke\n- ')).toEqual({ items: [], text: 'Regenjacke' });
    expect(checklistFrom('- ')).toEqual({ items: [], text: '' });
    expect(checklistFrom('Packliste\n- Regenjacke\n- \n- Akku')).toEqual({ items: [{ text: 'Regenjacke', done: false }, { text: 'Akku', done: false }], text: 'Packliste' });
    const n = newKeptNote({ text: 'Regenjacke\nAkku laden\n- ' }, { id: 'n1' });
    expect(n.text).toBe('Akku laden');
    expect(n.checklist).toBeUndefined();
  });
});

describe('the topic under a note (Impeccable Notizen F7)', () => {
  const tr = (x) => x;
  it('says nothing for «General», a real topic is named', () => {
    expect(topicLabel('general', tr)).toBe('');
    expect(topicLabel('bike', tr)).toBe('Topic Bike|topic');
  });
});

describe('name and preview of a note (Impeccable Notizen, Noah «alle» 01.01.2027)', () => {
  it('cleans the marks and #tags from the name, a line of only a tag keeps the word', () => {
    expect(cleanTitle('-. Eins sollte sein')).toBe('Eins sollte sein');
    expect(cleanTitle('- Regenjacke')).toBe('Regenjacke');
    expect(cleanTitle('#velo Kette ölen')).toBe('Kette ölen');
    expect(cleanTitle('#velo')).toBe('velo');
    expect(cleanTitle('10. Mai Tour')).toBe('10. Mai Tour');
    expect(noteTitle({ text: '-. Eins\nzwei' })).toBe('Eins');
    // a title saved earlier shows clean too: no list mark, no #tag (Noah «ja» 02.01.2027); the edit field keeps what was typed
    expect(noteTitle({ title: '#mein Titel', text: 'x' })).toBe('Titel');
    expect(noteTitle({ title: '-. Kette oelen #velo', text: 'x' })).toBe('Kette oelen');
    expect(noteTitle({ title: '#velo', text: 'x' })).toBe('velo');
  });
  it('a new note takes the cleaned first line as its title', () => {
    const n = newKeptNote({ text: '#velo Kette ölen\nnach dem Regen' }, { id: 'n1' });
    expect(n.title).toBe('Kette ölen');
    expect(n.text).toBe('nach dem Regen');
  });
  it('the preview is the next line, else the first open point, else nothing', () => {
    expect(notePreview({ text: 'Titelzeile\nDie zweite Zeile' })).toBe('Die zweite Zeile');
    expect(notePreview({ title: 'Mein Titel', text: 'Erste Zeile' })).toBe('Erste Zeile');
    expect(notePreview({ title: 'Liste', text: '', checklist: [{ text: 'Eins', done: true }, { text: 'Zwei', done: false }] })).toBe('Zwei');
    expect(notePreview({ text: 'Nur eine Zeile' })).toBe('');
    expect(notePreview({ title: 'T', text: 'x'.repeat(200) }).length).toBe(110);
  });
});

describe('find again faster: holds together with a time chip', () => {
  const today = '2026-10-15'; // a Thursday
  const a = kept('a', { editedAt: '2026-10-14T09:00:00Z', checklist: [{ text: 'x', done: false }], link: { title: 'L', url: 'https://example.org' } });
  const b = kept('b', { editedAt: '2026-10-05T09:00:00Z', checklist: [{ text: 'y', done: false }] });
  const c = kept('c', { editedAt: '2026-09-20T09:00:00Z', link: { title: 'L', url: 'https://example.org/2' } });
  const all = [a, b, c];
  it('knows the first day of a time chip', () => {
    expect(sinceDay('week', today)).toBe('2026-10-12');
    expect(sinceDay('week', '2026-10-18')).toBe('2026-10-12'); // a Sunday
    expect(sinceDay('month', today)).toBe('2026-10-01');
    expect(sinceDay('', today)).toBe('');
  });
  it('holds are all at once, the time chip narrows further', () => {
    expect(noteList(all, { holds: ['check'], today }).map((n) => n.id)).toEqual(['a', 'b']);
    expect(noteList(all, { holds: ['check', 'link'], today }).map((n) => n.id)).toEqual(['a']);
    expect(noteList(all, { holds: ['check'], since: 'week', today }).map((n) => n.id)).toEqual(['a']);
    expect(noteList(all, { since: 'month', today }).map((n) => n.id)).toEqual(['a', 'b']);
    expect(noteList(all, { holds: ['no-such-key'], today })).toHaveLength(3);
  });
  it('a chip counts what the list would show with it', () => {
    const k = contextCounts(all, { holds: ['check'], today });
    expect(k.link).toBe(1);
    expect(k.check).toBe(2);
    expect(k['since:week']).toBe(1);
    expect(k['since:month']).toBe(2);
    expect(k['topic:general']).toBe(2);
  });
});
