<script>
  /**
   * «Für die Fahrt» (Noah 20.12.2026 «1a»): inside the card «Ready for the tour?» (Packen, Unterwegs) a list that fills the riding time of this
   * tour: your saved episodes, the next chapters of your audiobook, then fitting episodes of the topic for this kind of tour (fahrt.js).
   * «Play» plays them one after the other in the player of Hören; «Save to phone» keeps them on this phone for the ride without the internet
   * (offline.js; heard ones go after 7 days). It reads the saved answers of Hören only; the chapters of a book you are listening to are asked
   * from the Internet Archive once, at rest.
   * trip: the tour (its riding time, situation.js hoursOf); domain: its kind (tour.js).
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Route, Headphones, BookOpen, Download, Check, Play, Pause, CircleAlert } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { hoursOf } from '../situation.js';
  import Btn from '../ui/Btn.svelte';
  import ActionRow from '../ui/ActionRow.svelte';
  import { HOEREN_KEY, HOEREN_CACHE, stateOf, savedEpisodes, shelfEpisodes, lengthOf } from './hoeren.js';
  import { shelfForKind } from './tour.js';
  import { BOOKPOS_KEY, goingOn, chapterItems } from './buecher.js';
  import { fillRide, chained, rideMinutes } from './fahrt.js';
  import { OFFLINE_KEY, indexOf, keepOffline, canKeep, sizeOf, KEEP_DAYS } from './offline.js';
  import { pl, play, toggle } from './player.svelte.js';

  let { trip, domain } = $props();
  const today = localDay();
  const q = liveQuery(async () => ({
    st: (await db.settings.get(HOEREN_KEY))?.value ?? null,
    cache: (await db.meta.get(HOEREN_CACHE))?.value ?? null,
    pos: (await db.meta.get(BOOKPOS_KEY))?.value ?? null,
    off: (await db.meta.get(OFFLINE_KEY))?.value ?? null,
  }));
  const st = $derived(stateOf($q?.st, t));
  const off = $derived(indexOf($q?.off));
  const book = $derived(goingOn($q?.pos, 1)[0] ?? null);
  let chapters = $state.raw([]);

  onMount(() => {
    let live = true;
    const idle = globalThis.requestIdleCallback ?? ((fn) => setTimeout(fn, 1500));
    idle(async () => {
      const b = goingOn((await db.meta.get(BOOKPOS_KEY).catch(() => null))?.value, 1)[0];
      if (!b) return;
      try {
        const list = await (await import('./buecher-api.js')).chaptersOf(b.id);
        if (live) chapters = chapterItems(b, list, b.author ? `${b.author} · ${b.title}` : b.title).slice(Math.max(0, b.ch - 1));
      } catch {
        /* offline: the list fills from the episodes */
      }
    });
    return () => (live = false);
  });

  const target = $derived(rideMinutes(hoursOf(trip)));
  const heard = $derived(Object.entries(st.marks).filter(([, m]) => m.s === 'heard' || m.s === 'hidden').map(([id]) => id));
  const topic = $derived.by(() => {
    const shelf = !st.off && $q?.cache?.byShelf ? shelfForKind(st, domain) : null;
    return shelf ? shelfEpisodes(shelf, $q.cache, st.marks, 8, { today }) : [];
  });
  const ride = $derived(fillRide({ target, saved: savedEpisodes(st), chapters: book ? chapters : [], topic, heard }));
  const share = $derived(Math.min(1, ride.total / ride.target));
  const keptAll = $derived(ride.items.length > 0 && ride.items.every((x) => off.items[x.audio]));
  const onIt = $derived(ride.items.some((x) => pl.e?.id === x.id));

  function playAll() {
    if (onIt) return toggle();
    const list = chained(ride.items);
    if (list[0]) play(list[0]);
  }

  // keeping on the phone, one after the other
  let busy = $state(false);
  let prog = $state({}); // url → 0…1
  let blocked = $state(0);
  async function keepAll() {
    busy = true;
    blocked = 0;
    for (const x of ride.items) {
      if (off.items[x.audio]) continue;
      const r = await keepOffline({ ...x, url: x.audio, kind: x.book ? 'chap' : 'ep' }, { onProgress: (p) => (prog = { ...prog, [x.audio]: p }) });
      if (r === 'blocked' || r === 'failed') blocked += 1;
    }
    busy = false;
  }
  const kindLine = (x) => (x.book ? t('Chapter {n} of {m}', { n: x.chapter, m: x.chapters }) : x.show);
</script>

<div class="fdf" data-fuer-die-fahrt>
  <h3 class="uw-h3"><Route size={20} aria-hidden="true" /> {t('For the ride · {time}', { time: lengthOf(ride.target) })}</h3>
  {#if ride.items.length}
    <p class="tp-small tp-muted">{t('Put together from your saved episodes, your audiobook and the topic of this kind of tour.')}</p>
    <div class="bar" role="img" aria-label={t('{a} of {b} filled', { a: lengthOf(ride.total), b: lengthOf(ride.target) })}><i style:width="{Math.round(share * 100)}%"></i></div>
    <ol class="list" data-fdf-list>
      {#each ride.items as x (x.id)}
        <li data-fdf-item={x.id} class:on={pl.e?.id === x.id}>
          <span class="ic" aria-hidden="true">{#if x.book}<BookOpen size={16} />{:else}<Headphones size={16} />{/if}</span>
          <span class="tx"><b>{x.title}</b><small>{kindLine(x)} · {lengthOf(x.min)}</small></span>
          {#if off.items[x.audio]}<span class="st ok" title={t('On this phone')}><Check size={16} aria-hidden="true" /><span class="sr">{t('On this phone')}</span></span>
          {:else if prog[x.audio] != null && busy}<span class="st">{Math.round(prog[x.audio] * 100)} %</span>{/if}
        </li>
      {/each}
    </ol>
    <ActionRow>
      <Btn kind="hi" icon={onIt && pl.playing ? Pause : Play} label={onIt && pl.playing ? t('Pause') : onIt ? t('Go on') : t('Play all')} explain={t('Plays the list one after the other in the player of Hören')} onclick={playAll} data-fdf-play />
      {#if canKeep() && !keptAll}
        <Btn icon={Download} label={busy ? t('Saving …') : t('Save to phone|short')} explain={t('Keeps the list on this phone, for the ride without the internet')} onclick={keepAll} disabled={busy} data-fdf-keep />
      {/if}
    </ActionRow>
    {#if keptAll}<p class="tp-small tp-muted" data-fdf-kept>{t('Everything is on this phone. Heard items go after {n} days.', { n: off.keepDays || KEEP_DAYS })}</p>
    {:else if blocked}<p class="tp-small" role="alert" data-fdf-blocked><CircleAlert size={14} aria-hidden="true" /> {tn(blocked, 'One item could not be saved: its server does not allow it. It plays with the internet.', '{n} items could not be saved: their servers do not allow it. They play with the internet.')}</p>
    {:else}<p class="tp-small tp-muted">{t('Best on Wi-Fi. Heard items go from the phone after {n} days.', { n: off.keepDays || KEEP_DAYS })}</p>{/if}
  {:else}
    <p class="tp-small tp-muted" data-fdf-empty>{t('Save episodes in Hören (… › Save for later): the app then fills the riding time with them.')} <a href="#/hoeren">{t('To Hören ›')}</a></p>
  {/if}
</div>

<style>
  .fdf { margin-top: var(--sp-3); display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-2); }
  .bar { height: 6px; border-radius: var(--r-pill); background: var(--line); overflow: hidden; }
  .bar i { display: block; height: 100%; background: var(--accent); }
  .list { margin: 0; padding: 0; list-style: none; display: grid; }
  .list li { display: flex; align-items: center; gap: var(--sp-2); padding: 6px 0; border-top: 1px solid var(--line); }
  .list li:first-child { border-top: 0; }
  .list li.on { background: var(--accent-soft); }
  .ic { display: grid; place-items: center; flex: none; width: 28px; height: 28px; border-radius: var(--r-1); background: var(--accent-soft); color: var(--accent); }
  .tx { flex: 1; min-width: 0; display: grid; }
  .tx b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tx small { color: var(--ink-2); font-size: var(--fs-small); }
  .st { flex: none; color: var(--ink-2); font-size: var(--fs-small); }
  .st.ok { color: var(--accent); }
</style>
