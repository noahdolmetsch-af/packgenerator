<script>
  /**
   * «Wo willst du einkehren?» (Noah «1a» 07.12.2026): the places for a bite of a tour as a list to tick, in the window «Plan the tour» and, afterwards,
   * under the line «Food for the way» on the packing list. What is ticked is «planned» (orte/strecke.js); the rest of what the app found stays known.
   * places: [{ id, name, kind, km, off?, state?: 'open' | 'closed' | 'unknown', arrive?: ms, today?: text, hours?: text }] by km;
   * star: true on a place the person starred (shared list, Noah «Stern 1-5» 13.12.2026): a small filled star stands by its name;
   * picked: the ticked ids (bound); onchange(ids) after every tap (the packing list saves at once).
   * The state is only shown when the page knows the time you get there (state is set); on the packing list the hours text of the place stands instead.
   * A long list (a tour through towns, 20.12.2026) shows the ticked places and SHOW more spread along the whole tour (spreadPick, Noah «4a»), the rest behind «Show all».
   */
  import { untrack } from 'svelte';
  import { t, num, locale } from '../i18n.svelte.js';
  import { Check, Star, TriangleAlert } from '@lucide/svelte';
  import MeineLine from '../orte/MeineLine.svelte';
  import { spreadPick } from './einkehr.js';

  let { places = [], picked = $bindable([]), onchange = undefined } = $props();

  const KIND = { hut: 'Mountain hut|poi', restaurant: 'Restaurant', cafe: 'Café|poi', shop: 'Shop or bakery|ek' };
  const clock = (ms) => new Date(ms).toLocaleTimeString(locale(), { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' });
  const isOn = (id) => picked.includes(id);
  const SHOW = 8;
  let all = $state(false);
  // the short list is made once from the ticks there were (a tap must not make a row jump away); new places make it again
  const few = $derived.by(() => {
    if (places.length <= SHOW + 2) return null;
    const on = untrack(() => new Set(picked));
    const rest = places.filter((s) => !on.has(s.id));
    const ids = new Set([...on, ...spreadPick(rest, Math.max(3, SHOW - on.size), 0, null, { isStar: (s) => !!s.star }).map((s) => s.id)]);
    return places.filter((s) => ids.has(s.id));
  });
  const list = $derived(all || !few ? places : few);
  function flip(id) {
    picked = isOn(id) ? picked.filter((x) => x !== id) : [...picked, id];
    onchange?.(picked);
  }
</script>

<ul class="ea" data-ea-list>
  {#each list as s (s.id)}
    <li>
      <label class="row" class:closed={s.state === 'closed'}>
        <input type="checkbox" checked={isOn(s.id)} onchange={() => flip(s.id)} data-ea-place={s.id} />
        <span class="tx">
          <span class="nm"><b>{s.name || t(KIND[s.kind] ?? 'Restaurant')}</b>{#if s.star}{' '}<span class="stern" data-ea-star role="img" aria-label={t('Your star|ek')}><Star size={14} fill="currentColor" aria-hidden="true" /></span>{/if} <span class="mt">{t(KIND[s.kind] ?? 'Restaurant')} · {t('km {a}', { a: num(s.km) })}</span></span>
          {#if s.state === 'open'}
            <span class="st ok" data-ea-state="open"><Check size={14} aria-hidden="true" />{t('Open when you get there (about {time})', { time: clock(s.arrive) })}</span>
          {:else if s.state === 'closed'}
            <span class="st bad" data-ea-state="closed"><TriangleAlert size={14} aria-hidden="true" />{t('Closed when you get there (about {time}).', { time: clock(s.arrive) })}</span>
          {:else if s.state === 'unknown'}
            <span class="st" data-ea-state="unknown">{t('Hours not known: ask before you go.')}</span>
          {:else if s.hours}
            <span class="st" data-ea-hours>{s.hours}</span>
          {/if}
          <MeineLine place={{ id: s.id, name: s.name, kind: s.kind }} readonly />
        </span>
      </label>
    </li>
  {/each}
</ul>
{#if few}<button type="button" class="btn sm more" onclick={() => (all = !all)} data-ea-all>{all ? t('Show fewer') : t('Show all {n}', { n: places.length })}</button>{/if}

<style>
  .ea {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }
  .row {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    min-height: var(--tap);
    padding: 6px 2px;
    cursor: pointer;
  }
  .row input {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 2px 0 0;
    accent-color: var(--hi);
  }
  .tx {
    display: grid;
    gap: 2px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .mt {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .st {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .st :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .st.ok {
    color: var(--ok);
    font-weight: 600;
  }
  .st.bad {
    color: var(--warn);
    font-weight: 600;
  }
  .stern { color: var(--accent); vertical-align: -1px; }
  .more { margin-top: 6px; }
</style>
