<script>
  /**
   * «Vorschlag des Tages» on Heute (Noah «1-5a» 02.01.2027, Paket C of the sketch «Tourenplanung: der ideale Ablauf»): while no tour is planned, ONE calm card with the idea that
   * fits today best (weather, free time, your body) and the one button «Plan it». It takes the place of the loose lines «Your dream fits», the tile «Dream of the week» and the
   * line «Municipalities» (they stay where a tour is planned). The ranking and the words of the reason are in rechnen.js (pure). It says nothing on a day your numbers ask for rest
   * (same answer as «Für heute» and «Fenster der Woche»: fensterStand.level) and never stands above the content of the day. «Not today» puts it away until tomorrow (db.meta).
   * Tempo: it reads only small kept answers (the dream answer of Abenteuer, the count of Neuland, the dreams and their forecast, the trip tip of the day) and, on a dry day, the calendar copy.
   * The trip tip (Touren › Träume) needs the whole Neuland calculation: it is made once a day at rest, after the first paint, and only when no dream already fits (tipp.js).
   * «A round from home» (Noah «beides ja jetzt» 02.01.2027) is the last idea; «Plan it» opens the round builder of «Runde für mich» right here (it is never offered
   * while the line «Fenster der Woche» names today: nothing twice).
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Sparkles, Target, CalendarClock, ChevronRight, Trees, MapPin } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import ActionRow from '../ui/ActionRow.svelte';
  import { DREAMS_KEY } from '../dreams.js';
  import { DREAM_WX, refreshDreamWx } from '../dreams/wetterfenster.js';
  import { wochentraum, candidates } from '../dreams/wochentraum.js';
  import { SNAP_KEY as PASST_KEY, SKIP_KEY as PASST_SKIP, snapOf, stale, lineOf, refreshSnap, withTrigger, sigOf } from '../abenteuer/snapshot.js';
  import { SNAP_KEY as GEM_KEY, ROW_KEY as GEM_ROW, snapRead, rowOn } from '../neuland/jagd.js';
  import { freeTime } from '../neuland/tipps.js';
  import { planHref } from '../suche/say.js';
  import { fensterStand } from '../fenster/stand.svelte.js';
  import { ideas, facts, tippOf, TIPP_KEY, QUIET_LEVELS, LAST_HOUR } from './rechnen.js';
  import { buildTipp } from './tipp.js';

  let { today, hour = 12, place = null, dry = null, settings = {} } = $props();

  const SKIP = 'vorschlag.skip'; // db.meta: { day } = «Not today»
  const tomorrow = $derived.by(() => {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1); // calendar-day arithmetic, no 864e5 on the clock
    return d.toISOString().slice(0, 10);
  });

  const passtQ = liveQuery(async () => snapOf((await db.meta.get(PASST_KEY))?.value));
  const passtSkipQ = liveQuery(async () => (await db.meta.get(PASST_SKIP))?.value ?? null);
  const gemQ = liveQuery(async () => snapRead((await db.meta.get(GEM_KEY))?.value));
  const gemRowQ = liveQuery(async () => (await db.settings.get(GEM_ROW))?.value ?? null);
  const dreamsQ = liveQuery(async () => (await db.settings.get(DREAMS_KEY))?.value ?? null);
  const wxQ = liveQuery(async () => (await db.meta.get(DREAM_WX)) ?? null);
  const skipQ = liveQuery(async () => (await db.meta.get(SKIP))?.value ?? null);
  const tippQ = liveQuery(async () => (await db.meta.get(TIPP_KEY))?.value ?? null);
  let roundOpen = $state(false); // «Runde für mich»: the round builder, opened here on first use
  let events = $state(null); // the calendar copy, read once an idea asks for the free time

  const traum = $derived($passtQ ? lineOf($passtQ, today, tomorrow, $passtSkipQ?.day ?? null) : []);
  const woche = $derived($dreamsQ !== undefined ? wochentraum($dreamsQ, place, $wxQ ?? null, today) : null);
  const gemeinde = $derived($gemQ && $gemRowQ !== undefined && rowOn($gemRowQ) ? { left: $gemQ.left, total: $gemQ.total } : null);
  const free = $derived(events && events.length ? freeTime(events, today, new Date().toISOString()) ?? { hours: 0 } : null);
  const level = $derived(fensterStand.level);
  const tipp = $derived($tippQ !== undefined ? tippOf($tippQ, today, place) : null);
  const runde = $derived(!!place && fensterStand.day !== today);
  const list = $derived(fensterStand.pending ? [] : ideas({ today, hour, traum, woche, gemeinde, dry, free, level, tipp: tipp?.fresh ? tipp : null, runde }));
  const main = $derived(list[0] ?? null);
  const more = $derived(list[1] ?? null);
  const hidden = $derived($skipQ?.day === today);
  const why = $derived(main ? facts({ dry: ['gemeinde', 'tipp', 'runde'].includes(main.kind) || (main.kind === 'traum' && main.today) ? dry : null, free, level }) : []);

  onMount(() => {
    let live = true;
    const idle = globalThis.requestIdleCallback ?? ((fn) => setTimeout(fn, 1500));
    idle(async () => {
      try {
        // the dream answer of Abenteuer, made once at rest when it is old (as the line «Your dream fits» did)
        const snap = snapOf((await db.meta.get(PASST_KEY))?.value);
        const sig = sigOf(withTrigger((await db.settings.get(DREAMS_KEY))?.value));
        if (live && stale(snap, Date.now(), today, sig)) await refreshSnap(db, async (d, o) => (await import('../abenteuer/laden.js')).ladeLagen(d, o));
        // the forecast of the dreams of the week: kept for 3 hours
        const ds = candidates((await db.settings.get(DREAMS_KEY))?.value, today);
        if (live && ds.length && place) await refreshDreamWx(db, ds, place);
      } catch (err) {
        console.error(err);
      }
    });
    return () => (live = false);
  });
  // the calendar copy only on a dry day before the evening: the ideas for an outing need the free time
  $effect(() => {
    if (events || dry !== true || hour >= LAST_HOUR) return;
    let live = true;
    (db.gEvents ? db.gEvents.toArray() : Promise.resolve([])).then((e) => live && (events = e)).catch(() => live && (events = []));
    return () => (live = false);
  });

  // the trip tip of the day: made once at rest, and only when no dream of the first three ranks already fits
  let tippAsked = false;
  $effect(() => {
    if (tippAsked || !place || dry !== true || hour >= LAST_HOUR || hidden || fensterStand.pending || events === null || $tippQ === undefined) return;
    if (QUIET_LEVELS.includes(level) || tipp?.fresh || list.some((x) => x.rank <= 3)) return;
    tippAsked = true;
    const idle = globalThis.requestIdleCallback ?? ((fn) => setTimeout(fn, 1500));
    idle(() => buildTipp(db, { today, home: place, events }).catch((err) => console.error(err)));
  });

  const Icon = $derived(main?.kind === 'gemeinde' ? Target : main?.kind === 'tipp' ? MapPin : main?.kind === 'runde' ? Trees : Sparkles);
  const KIND_NAME = { passes: 'Pass', lakes: 'Lake', municipalities: 'Municipality' };
  const LEVEL_NAME = { easy: 'Easy|tip', medium: 'Medium|tip', hard: 'Hard|tip' };
  const title = $derived.by(() => {
    const x = main;
    if (!x) return '';
    if (x.kind === 'traum') return x.today ? t('Your dream «{name}» fits today', { name: x.title }) : t('Your dream «{name}» fits tomorrow', { name: x.title });
    if (x.kind === 'woche') return !x.dated ? t('«{name}» fits now', { name: x.title }) : x.until > 0 ? tn(x.until, '«{name}» in {n} day', '«{name}» in {n} days', { name: x.title }) : t('«{name}» is under way', { name: x.title });
    if (x.kind === 'tipp') return t('A trip to «{name}»', { name: x.title });
    if (x.kind === 'runde') return t('A round from home');
    return t('A ride to a new municipality');
  });
  const sub = $derived.by(() => {
    const x = main;
    if (!x) return '';
    const bits = why.map((f) => (f.key === 'dry' ? t('dry today|vorschlag') : f.key === 'free' ? t('Free {from}–{to}', { from: f.from, to: f.to }) : t('your numbers are in your usual range')));
    if (x.kind === 'tipp') bits.unshift(...[KIND_NAME[x.cid] ? t(KIND_NAME[x.cid]) : '', t('≈ {km} km there and back', { km: x.roundKm }), t(LEVEL_NAME[x.level])].filter(Boolean));
    if (x.kind === 'runde') bits.unshift(t('Gravel or mountain bike, length and hills as you like'));
    if (x.kind === 'gemeinde') bits.unshift(t('Municipalities: {n} of {total}', { n: x.total - x.left, total: x.total }));
    return bits.join(' · ');
  });
  const openHref = (x) => (x.kind === 'traum' ? '#/trips/abenteuer/naechstes' : x.kind === 'woche' || x.kind === 'tipp' ? '#/trips/dreams' : x.kind === 'runde' ? '#/trips/vorschlaege' : '#/trips/gemeinden');
  const planen = (x) => (x.kind === 'gemeinde' ? '#/trips/gemeinden' : planHref({ title: x.title, start: x.day }));
  const hide = () => db.meta.put({ key: SKIP, value: { day: today } });
</script>

{#snippet body()}
  <Icon size={20} aria-hidden="true" />
  <span class="tx"><b>{title}</b>{#if sub}<small data-vorschlag-why>{sub}</small>{/if}</span>
  <ChevronRight size={16} aria-hidden="true" />
{/snippet}

{#if main && !hidden}
  <section class="vt" aria-labelledby="vt-h" data-section="vorschlag" data-vorschlag data-vorschlag-kind={main.kind}>
    <p class="eb" id="vt-h">{t('Suggestion of the day')}</p>
    {#if main.kind === 'runde'}
      <button type="button" class="row" onclick={() => (roundOpen = true)} data-vorschlag-open>{@render body()}</button>
    {:else}
      <a class="row" href={openHref(main)} data-vorschlag-open>{@render body()}</a>
    {/if}
    <ActionRow class="act">
      {#if main.kind === 'runde'}
        <button type="button" class="btn hi" onclick={() => (roundOpen = true)} data-vorschlag-planen><CalendarClock size={16} aria-hidden="true" />{t('Plan it|vorschlag')}</button>
      {:else}
        <a class="btn hi" href={planen(main)} data-vorschlag-planen><CalendarClock size={16} aria-hidden="true" />{t('Plan it|vorschlag')}</a>
      {/if}
      <button type="button" class="btn sm" onclick={hide} data-vorschlag-nicht>{t('Not today')}</button>
    </ActionRow>
    {#if more}
      {#if more.kind === 'runde'}
        <button type="button" class="mehr" onclick={() => (roundOpen = true)} data-vorschlag-mehr>{t('One more idea for you ›')}</button>
      {:else}
        <a class="mehr" href={openHref(more)} data-vorschlag-mehr>{t('One more idea for you ›')}</a>
      {/if}
    {/if}
  </section>
{/if}
{#if roundOpen}{#await import('../ueberraschung/SurpriseSheet.svelte') then m}<m.default mode="round" onclose={() => (roundOpen = false)} />{:catch}{/await}{/if}

<style>
  .vt {
    display: grid;
    gap: var(--sp-2);
    margin: 0 0 14px;
    padding: 10px 14px 12px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--card);
  }
  .eb {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .row {
    width: 100%;
    border: 0;
    background: none;
    font: inherit;
    text-align: left;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    color: var(--ink);
    text-decoration: none;
  }
  .row :global(svg:first-child) {
    flex: none;
    color: var(--accent-ink);
  }
  .row :global(svg:last-child) {
    flex: none;
    margin-left: auto;
    color: var(--ink-3);
  }
  .tx {
    display: grid;
    flex: 1;
    min-width: 0;
    gap: 2px;
    overflow-wrap: break-word;
  }
  b {
    font-size: var(--fs-body);
    font-weight: 600;
  }
  small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .mehr {
    justify-self: start;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    cursor: pointer;
    color: var(--ink-2);
    font-size: var(--fs-small);
    text-decoration: none;
  }
</style>
