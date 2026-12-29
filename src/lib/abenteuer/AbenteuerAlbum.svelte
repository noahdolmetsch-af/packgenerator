<script>
  /**
   * «Dein Abenteuer-Jahr» (Abenteuer › Erlebt): the adventures you kept this year as small cards with their photo, and what you added
   * lately to the collection wall (stamps, passes, summits). A tap on a kept adventure opens it to change; «All» opens the collection
   * wall. Older years stay one tap away. Only to look at: no goal, no count of what is missing.
   */
  import { liveQuery } from 'dexie';
  import { Images, ChevronRight, Stamp, Mountain, MountainSnow } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, num, locale } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { PASS_KEY, stateOf as stampsOf, newestFirst as newestStamps } from '../tourenpass/pass.js';
  import { readRiden } from '../paesse/gefahren.js'; // the passes are those of New ground (one list, one number)
  import { readRaw } from '../neuland/store.js';
  import { GB_KEY, bookOf } from '../gipfelbuch.js';
  import { recent } from '../sammlung/wand.js';
  import Empty from '../ui/Empty.svelte';
  import { listOf } from './festhalten.js';

  let { value = null, onopen = null } = $props();
  const year = localDay().slice(0, 4);
  const dataQ = liveQuery(async () => {
    const [pass, gb] = await Promise.all([db.settings.get(PASS_KEY), db.settings.get(GB_KEY)]);
    return { stamps: stampsOf(pass?.value).stamps, book: bookOf(gb?.value) };
  });
  const rawQ = liveQuery(() => readRaw(db)); // the passes: what New ground reached
  let passes = $state.raw([]);
  $effect(() => {
    if (!$rawQ) return;
    let live = true;
    readRiden(db, localDay()).then((l) => live && (passes = l)).catch((err) => console.error(err));
    return () => (live = false);
  });
  const lately = $derived($dataQ ? recent({ stamps: newestStamps($dataQ.stamps), passes, book: $dataQ.book }, 3) : []);
  const all = $derived(listOf(value));
  let older = $state(false);
  const items = $derived(older ? all : all.filter((x) => String(x.day).startsWith(year)));
  const hidden = $derived(all.length - all.filter((x) => String(x.day).startsWith(year)).length);
  const dayText = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const AGAIN = { yes: 'Would do it again', other: 'Would do it differently', no: 'Rather not again' };
  const KIND = { stamp: Stamp, pass: Mountain, place: MountainSnow };
</script>

<section class="card pad al" aria-labelledby="al-h" data-abenteuer-album>
  <div class="top">
    <h2 id="al-h"><Images size={20} aria-hidden="true" />{t('Your adventure year')}</h2>
    <a href="#/debrief/sammlung" data-album-all>{t('All')} ›</a>
  </div>
  {#if items.length}
    <ul class="grid">
      {#each items as it (it.id)}
        <li>
          <button type="button" class="card-i" onclick={() => onopen?.(it)} data-album-item={it.id}>
            {#if it.photo}<img src={it.photo} alt="" loading="lazy" />{:else}<span class="ph" aria-hidden="true"><Mountain size={24} /></span>{/if}
            <span class="tx"><b>{it.name}</b><small>{dayText(it.day)}{#if it.km != null}{' · '}{num(Math.round(it.km))} km{/if}</small>{#if it.again}<small class="ag">{t(AGAIN[it.again])}</small>{/if}</span>
          </button>
        </li>
      {/each}
    </ul>
  {:else}
    <Empty size="klein" text={t('Nothing kept this year yet. Keep a ride above and it lands here with its photo.')} action={{ label: t('Keep an adventure'), onclick: () => document.getElementById('fk-h')?.scrollIntoView({ block: 'center' }) }} />
  {/if}
  {#if hidden > 0 && !older}<button type="button" class="more" onclick={() => (older = true)} data-album-older>{t('Show earlier years')} ({num(hidden)})</button>{/if}
  {#if lately.length}
    <h3>{t('Added to the collection lately')}</h3>
    <ul class="lately">
      {#each lately as r (r.kind + r.id)}
        {@const Icon = KIND[r.kind]}
        <li><a href={r.href}><Icon size={16} aria-hidden="true" /><span>{r.name}{#if r.m}{' · '}{num(r.m)} m{/if}</span><ChevronRight size={16} aria-hidden="true" /></a></li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .pad { padding: var(--sp-3); }
  .al { display: grid; gap: var(--sp-2); }
  .top { display: flex; gap: 8px; align-items: center; justify-content: space-between; }
  h2 { display: flex; gap: 8px; align-items: center; margin: 0; font-size: var(--fs-section); font-weight: 700; }
  h2 :global(svg) { flex: none; color: var(--accent-ink); }
  h3 { margin: var(--sp-2) 0 0; font-size: var(--fs-sub); color: var(--ink-2); }
  .grid { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 150px), 1fr)); }
  .card-i { width: 100%; display: grid; gap: 6px; text-align: left; padding: 0 0 8px; border: 1px solid var(--line); border-radius: 12px; background: var(--card); color: var(--ink); font: inherit; cursor: pointer; overflow: hidden; align-content: start; }
  .card-i img, .ph { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: grid; place-items: center; background: var(--paper-2); color: var(--ink-3); }
  .tx { display: grid; padding: 0 10px; min-width: 0; }
  .tx b { overflow-wrap: break-word; }
  .tx small { color: var(--ink-3); }
  .tx .ag { color: var(--accent-ink); }
  .more { justify-self: start; min-height: var(--tap); background: none; border: 0; color: var(--accent-ink); font: inherit; font-weight: 600; cursor: pointer; padding: 0; }
  .lately { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .lately a { display: flex; gap: 8px; align-items: center; min-height: var(--tap); color: var(--ink); text-decoration: none; }
  .lately a span { flex: 1; min-width: 0; overflow-wrap: break-word; }
</style>
