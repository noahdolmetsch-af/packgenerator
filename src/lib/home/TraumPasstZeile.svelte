<script>
  /**
   * «Dein Traum passt» on Heute (Abenteuer, Noah 29.11.2026): one calm line when a dream with a trigger fits today or tomorrow, e.g.
   * «Your dream «Fog sea ride» fits tomorrow». A tap opens Touren › Abenteuer › Als Nächstes. No tile; «Not today» hides it for the day.
   * Tempo: the line reads only the small answer kept in db.meta. When it is old and a dream has a trigger, the days are worked out once
   * at rest (abenteuer/snapshot.js, laden.js imported only then). Without a trigger on any dream nothing is worked out.
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Sparkles } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { DREAMS_KEY } from '../dreams.js';
  import { SNAP_KEY, SKIP_KEY, snapOf, stale, lineOf, refreshSnap, withTrigger, sigOf } from '../abenteuer/snapshot.js';

  let { today = localDay() } = $props();
  const tomorrow = $derived.by(() => {
    const d = new Date(`${today}T12:00:00Z`); // calendar-day arithmetic, no 864e5 on the clock
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const snapQ = liveQuery(async () => snapOf((await db.meta.get(SNAP_KEY))?.value));
  const skipQ = liveQuery(async () => (await db.meta.get(SKIP_KEY))?.value ?? null);
  const items = $derived($snapQ ? lineOf($snapQ, today, tomorrow, $skipQ?.day ?? null) : []);
  const first = $derived(items[0] ?? null);

  onMount(() => {
    let live = true;
    const idle = globalThis.requestIdleCallback ?? ((fn) => setTimeout(fn, 1500));
    idle(async () => {
      try {
        const snap = snapOf((await db.meta.get(SNAP_KEY))?.value);
        const sig = sigOf(withTrigger((await db.settings.get(DREAMS_KEY))?.value));
        if (live && stale(snap, Date.now(), today, sig)) await refreshSnap(db, async (d, o) => (await import('../abenteuer/laden.js')).ladeLagen(d, o));
      } catch (err) {
        console.error(err);
      }
    });
    return () => (live = false);
  });
  const hide = () => db.meta.put({ key: SKIP_KEY, value: { day: today } });
</script>

{#if first}
  <div class="tp" data-section="traum-passt" data-traum-passt>
    <a class="row" href="#/trips/abenteuer/naechstes">
      <Sparkles size={20} aria-hidden="true" />
      <span class="tx"><b>{first.today ? t('Your dream «{name}» fits today', { name: first.title }) : t('Your dream «{name}» fits tomorrow', { name: first.title })}</b><small>{items.length > 1 ? t('and {n} more. A tap shows them.', { n: items.length - 1 }) : t('A tap opens the day and «Go».')}</small></span>
    </a>
    <button type="button" class="btn sm no" onclick={hide} data-traum-passt-hide>{t('Not today')}</button>
  </div>
{/if}

<style>
  .tp { display: flex; flex-wrap: wrap; align-items: center; gap: 0 var(--sp-2); margin: 0 0 14px; padding-right: 10px; border: 1px solid var(--line); border-radius: var(--radius-card); background: var(--card); }
  .row { display: flex; flex: 1 1 14em; min-width: 0; align-items: center; gap: 12px; min-height: var(--row); padding: 8px 4px 8px 14px; color: var(--ink); text-decoration: none; }
  .row :global(svg) { flex: none; color: var(--accent-ink); }
  .tx { display: grid; flex: 1; min-width: 0; gap: 2px; overflow-wrap: break-word; }
  b { font-size: var(--fs-body); font-weight: 600; }
  small { font-size: var(--fs-small); color: var(--ink-2); }
  .no { flex: none; margin: 0 0 8px 14px; }
  @media (min-width: 560px) { .no { margin: 0; } }
</style>
