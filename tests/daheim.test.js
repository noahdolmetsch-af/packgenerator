// Bereich: Gipfelbuch und Rückblick
// «Darf das zu Hause bleiben?» (Noah «2a 3a 4a 5a» 19.12.2026, docs/decisions/daheim-bleiben.md): after 3 answered trips in a
// row without use the debrief asks about every item, never about tools, first aid, worn things, bags, bike parts and food.
// Three answers; «Bleibt dabei» asks again only after 3 more trips. Fictional data.
import { describe, it, expect } from 'vitest';
import { homeAsks, answerFields, beforeFields, homeTotal, secondChoice, neverAsk, NIGHT_HOME } from '../src/lib/daheim.js';
import { unusedStreak, history, packBadges } from '../src/lib/packhints.js';
import { inView, VIEWS } from '../src/lib/gear/material.js';
import { leaveHome, inStandard } from '../src/lib/blocks2026.js';

const items = [
  { id: 'PB', name: 'Power bank', category: 'elec', weightG: 180, ownership: 'owned', sets: ['standard'] },
  { id: 'AW', name: 'Arm warmers', category: 'onbike', weightG: 70, ownership: 'owned', sets: ['standard'] },
  { id: 'TL', name: 'Multi tool', category: 'tools', weightG: 150, ownership: 'owned', sets: ['standard'] },
  { id: 'FA', name: 'Plasters', category: 'hyg', weightG: 30, ownership: 'owned', sets: ['firstaid'] },
  { id: 'JE', name: 'Jersey', category: 'onbike', weightG: 120, ownership: 'owned', role: 'worn' },
  { id: 'BK', name: 'Book', category: 'lux', weightG: 200, ownership: 'owned', sets: ['comfort'] },
];
const ids = items.map((i) => i.id);
const on = (...list) => list.map((itemId) => ({ itemId, slot: 'seat', qty: 1 }));
const trip = (id, day) => ({ id, title: `Trip ${id}`, startDate: `2026-${day}`, entries: on(...ids) });
const trips = [trip('a', '10-01'), trip('b', '10-10'), trip('c', '10-20'), trip('now', '11-01'), trip('later', '12-01')];
const none = Object.fromEntries(ids.map((id) => [id, 'unused']));
const done = (tripId, marks = none) => ({ tripId, status: 'done', items: { ...marks }, gearAnswer: 'tapped' });
const now = trips[3];

describe('homeAsks', () => {
  it('asks after the 3rd answered trip in a row, this one included, never about tools, first aid or worn things', () => {
    const debriefs = [done('a'), done('b')];
    const asks = homeAsks(now, { items: { ...none }, gearAnswer: 'tapped' }, items, trips, debriefs);
    expect(asks.map((a) => a.item.id).sort()).toEqual(['AW', 'BK', 'PB']);
    expect(asks.every((a) => a.n === 3)).toBe(true);
    expect(asks.find((a) => a.item.id === 'PB').titles).toEqual(['Trip now', 'Trip b', 'Trip a']);
  });
  it('does not ask after 2 trips, and not when the item was used in between', () => {
    expect(homeAsks(now, { items: { ...none } }, items, trips, [done('b')])).toEqual([]);
    const used = done('b', { ...none, PB: undefined });
    delete used.items.PB;
    expect(homeAsks(now, { items: { ...none } }, items, trips, [done('a'), used]).map((a) => a.item.id)).not.toContain('PB');
  });
  it('a trip without an answer is skipped, never counted as used', () => {
    const asks = homeAsks(now, { items: { ...none } }, items, trips, [done('a'), { tripId: 'b', status: 'done', items: {} }, done('c')]);
    expect(asks.map((a) => a.item.id)).toContain('PB');
  });
  it('only asks about what is marked not used on this trip and does not stay at home already', () => {
    const debriefs = [done('a'), done('b')];
    expect(homeAsks(now, { items: { AW: 'unused' } }, items, trips, debriefs).map((a) => a.item.id)).toEqual(['AW']);
    const home = items.map((i) => (i.id === 'PB' ? { ...i, leaveHome: true, sets: [] } : i));
    expect(homeAsks(now, { items: { ...none } }, home, trips, debriefs).map((a) => a.item.id)).not.toContain('PB');
  });
  it('a later trip does not count for an older debrief', () => {
    const asks = homeAsks(trips[1], { items: { ...none } }, items, trips, [done('a'), done('c'), done('now')]);
    expect(asks).toEqual([]);
  });
});

describe('the answers', () => {
  it('the second answer: clothing gets the cold limit, an item in Standard the night, the rest none', () => {
    expect(secondChoice(items[1])).toBe('cold');
    expect(secondChoice(items[0])).toBe('night');
    expect(secondChoice(items[5])).toBe(null);
    expect(secondChoice({ ...items[1], coldBelow: 8 })).toBe('night');
    expect(neverAsk(items[2]) && neverAsk(items[3]) && neverAsk(items[4])).toBe(true);
  });
  it('«Bleibt zu Hause» takes it out of Standard and marks it', () => {
    const f = answerFields(items[0], 'home');
    const after = { ...items[0], ...f };
    expect(leaveHome(after)).toBe(true);
    expect(inStandard(after)).toBe(false);
    expect(inView('home', after)).toBe(true);
  });
  it('«Unter n °C» takes clothing out of Standard with the cold limit, «Nur über Nacht» puts it into the night blocks', () => {
    const cold = { ...items[1], ...answerFields(items[1], 'cold', { coldC: 12 }) };
    expect(cold.coldBelow).toBe(12);
    expect(inStandard(cold)).toBe(false);
    expect(leaveHome(cold)).toBe(false);
    const night = { ...items[0], ...answerFields(items[0], 'night') };
    expect(inStandard(night)).toBe(false);
    expect(night.sets).toEqual(NIGHT_HOME);
  });
  it('«Bleibt dabei» changes nothing but the day; the streak and the badge start again after it', () => {
    const keep = { ...items[0], ...answerFields(items[0], 'keep', { day: now.startDate }) };
    expect(inStandard(keep)).toBe(true);
    const debriefs = [done('a'), done('b'), done('c'), done('now')];
    const hist = history(trips[4], trips, debriefs);
    expect(unusedStreak('PB', hist, items[0]).n).toBe(3);
    expect(unusedStreak('PB', hist, keep).n).toBe(0);
    expect(packBadges(trips[4], trips, debriefs, {}, [keep]).PB).toBeUndefined();
    const all = [...items.filter((i) => i.id !== 'PB'), keep];
    expect(homeAsks(trips[4], { items: { ...none } }, all, trips, debriefs).map((a) => a.item.id)).not.toContain('PB');
  });
  it('Undo brings every field back as it was, also the ones that were missing', () => {
    const f = answerFields(items[1], 'cold', { coldC: 10 });
    const before = beforeFields(items[1], f);
    expect(before.sets).toEqual(['standard']);
    expect('coldBelow' in before && before.coldBelow === undefined).toBe(true);
  });
});

describe('Leichter geworden and the view', () => {
  it('sums what stays at home, only owned items', () => {
    const list = [{ ...items[0], leaveHome: true }, { ...items[5], leaveHome: true, weightG: null }, { id: 'W', name: 'Wish', ownership: 'wishlist', leaveHome: true, weightG: 500 }, items[1]];
    expect(homeTotal(list)).toEqual({ n: 2, g: 180, unweighed: 1 });
  });
  it('the view «Bleibt zu Hause» comes after «Nie gebraucht»', () => {
    expect(VIEWS.indexOf('home')).toBe(VIEWS.indexOf('never') + 1);
    expect(inView('home', items[0])).toBe(false);
  });
});
