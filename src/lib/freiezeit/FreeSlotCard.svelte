<script>
  /**
   * Idee A3 «Freie Zeit plus gutes Wetter gibt einen Vorschlag»: one calm card with the best free and dry
   * window of the shown week, from your Google calendar (when it is on), your own dates and the weather at your
   * home place (freiezeit/slots.js). «Planen 2a» (Noah 05.11.2026): the whole shown week (also next week), a
   * 3-hour round when it fits, «Plan it» puts it into the week, and the day carries a mark (onfound).
   * Needs a home place; «Not now» hides that window.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { HOME_PLACE } from '../know.js';
  import { prefsOf, AGENDA_KEY } from '../agenda.js';
  import { PACE_KEY, paceOf } from '../pace.js';
  import { loadCore } from '../wetter/kern.js';
  import { localDay } from '../localday.js';
  import { t, locale } from '../i18n.svelte.js';
  import { HIDE_KEY, weekSlot, hideSlot } from './slots.js';
  import { ITEMS_KEY, cleanItem } from '../woche.js';
  import { hours } from '../woche/words.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { Bike, ChevronRight } from '@lucide/svelte';

  /** monday: the Monday of the shown week; onfound(slot | null): lets the week mark the day. */
  let { monday = null, onfound = null } = $props();

  const setQ = liveQuery(() => db.settings.bulkGet([HOME_PLACE, AGENDA_KEY, PACE_KEY, HIDE_KEY, ITEMS_KEY]));
  const today = localDay();
  const evQ = liveQuery(() => db.gEvents.where('day').aboveOrEqual(today).limit(300).toArray().catch(() => []));
  const place = $derived($setQ?.[0]?.value && Number.isFinite(Number($setQ[0].value.lat)) ? $setQ[0].value : null);
  const calOn = $derived(prefsOf($setQ?.[1]?.value).calendar);
  const kmh = $derived(paceOf($setQ?.[2]?.value).kmh);
  const hidden = $derived(Array.isArray($setQ?.[3]?.value) ? $setQ[3].value : []);
  let core = $state(null);
  let key = '';
  $effect(() => {
    const k = place ? `${place.lat},${place.lon}` : '';
    if (k === key) return;
    key = k;
    core = null;
    if (k) loadCore(db, place).then((c) => k === key && (core = c)).catch(() => {});
  });
  const ownItems = $derived(Array.isArray($setQ?.[4]?.value) ? $setQ[4].value : []);
  const slot = $derived(core && $evQ && monday ? weekSlot(core, calOn ? $evQ : [], { monday, now: Date.now(), kmh, hidden, items: ownItems }) : null);
  $effect(() => {
    onfound?.(slot ? { date: slot.date, start: slot.start, end: slot.end, hours: slot.hours, km: slot.km } : null);
  });
  // «Planen als verbindende Mitte» 4a: a to-do without a day whose time needed fits into the window can be put there
  const BUFFER = 30; // minutes of the window that stay free
  const slotMins = $derived(slot ? Math.floor((slot.end - slot.start) / 60000) : 0);
  const fits = $derived(slot ? (Array.isArray($setQ?.[4]?.value) ? $setQ[4].value : []).find((x) => x.kind === 'todo' && !x.day && !x.done && x.mins && x.mins <= slotMins - BUFFER) ?? null : null);
  async function putHere() {
    const at = new Date(slot.start);
    const time = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
    const items = (Array.isArray($setQ?.[4]?.value) ? $setQ[4].value : []).map((x) => (x.id === fits.id ? { ...x, day: slot.date, time } : x));
    await db.settings.put({ key: ITEMS_KEY, value: JSON.parse(JSON.stringify(items)) });
  }
  const hm = (ms) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  const dayWord = (date) => (date === today ? t('Today|day') : new Date(`${date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long' }));
  // «Plan it»: the window becomes a date «Ride» in the week, as long as the window; Undo takes it out again
  async function planIt() {
    const before = ownItems;
    const at = new Date(slot.start);
    const time = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
    const it = cleanItem({ kind: 'date', title: t('Ride|week'), day: slot.date, time, mins: Math.round((slot.end - slot.start) / 60000) });
    if (!it) return;
    await db.settings.put({ key: ITEMS_KEY, value: JSON.parse(JSON.stringify([...before, it])) });
    offerDone(t('«{name}» planned for {day}.', { name: t('Ride|week'), day: dayWord(slot.date) }), () => db.settings.put({ key: ITEMS_KEY, value: JSON.parse(JSON.stringify(before)) }));
  }
  async function notNow() {
    await db.settings.put({ key: HIDE_KEY, value: hideSlot(hidden, slot.start) });
  }
</script>

{#if slot}
  <div class="card fz" data-free-slot>
    <span class="fz-ib" aria-hidden="true"><Bike size={20} /></span>
    <p class="fz-t">
      <b>{t('{day} {from}–{to} free and dry', { day: dayWord(slot.date), from: hm(slot.start), to: hm(slot.end) })}</b>
      <small data-fz-basis>{calOn ? t('Based on your calendar, your own dates and your home place; 30 minutes of the window stay free as a buffer.') : t('Based on your own dates and your home place; 30 minutes of the window stay free as a buffer.')}</small>
      <small data-fz-round>{t('Here a {n}-hour round fits: about {km} km.', { n: slot.hours, km: slot.km })}</small>
      {#if !calOn}<small>{t('Without the calendar, only your own dates count.')}</small>{/if}
    </p>
    <span class="fz-acts">
      <a class="btn sm" href="#/wetter">{t('Weather')}<ChevronRight size={14} aria-hidden="true" /></a>
      <button type="button" class="btn sm hi" onclick={planIt} data-fz-plan>{t('Plan the ride')}</button>
      {#if fits}<button type="button" class="btn sm hi" onclick={putHere} data-fz-put>{t('Put «{title}» here ({min})', { title: fits.title, min: hours(fits.mins) })}</button>{/if}
      <button type="button" class="btn sm" onclick={notNow}>{t('Not now')}</button>
    </span>
  </div>
{:else}
  <p class="fz-hint" data-free-slot-hint>
    <b>{t('Free time and good weather')}</b>: {place ? t('no free and dry window in this week yet.') : t('with your home place set, the best free and dry window of the week shows here.')}<span class="fz-btns">{#if !calOn}<a class="btn sm" href="#/me/agenda" data-fz-cal>{t('Connect calendar')}</a>{/if}{#if !place}<a class="btn sm" href="#/me" data-fz-place>{t('Set home place|week')}</a>{/if}</span>
  </p>
{/if}

<style>
  .fz-btns {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-left: 8px;
  }
  .fz {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 12px;
    padding: 12px 16px;
    margin: 0 0 12px;
  }
  .fz-ib {
    display: grid;
    flex: none;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: var(--hi-soft);
    color: var(--hi);
  }
  .fz-t {
    display: grid;
    gap: 2px;
    flex: 1 1 220px;
    min-width: 0;
    margin: 0;
  }
  .fz-t small {
    color: var(--ink-2);
  }
  .fz-hint {
    margin: 0 0 12px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fz-acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .fz-acts .btn {
    min-height: var(--tap);
  }
</style>
