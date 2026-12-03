<script>
  /**
   * «Planen und Rückschau vereinen» Schritt 2 (Noah 27.11.2026 «4a»): «Mein Trainingsplan» and «Trainingspläne» are tabs of
   * Training › Woche. One strip under the page head, on all three pages: the first row is Training (Woche, Aktivitäten, Analysen);
   * where Woche is open, a second row names the three pages of the week (Meine Woche, Mein Trainingsplan, Trainingspläne).
   * The addresses of the pages stay as they were (#/flow/training, #/flow/trainingsplan, #/flow/plans); a tap only goes there.
   */
  import Seg from '../ui/Seg.svelte';
  import { t } from '../i18n.svelte.js';

  // view: 'week' | 'plan' | 'plans' | 'list' | 'ana'
  let { view = 'week' } = $props();
  const inWeek = $derived(view === 'week' || view === 'plan' || view === 'plans');
  const TOP = { week: '#/flow/training', list: '#/flow/training?view=list', ana: '#/flow/training?view=ana' };
  const SUB = { week: '#/flow/training', plan: '#/flow/trainingsplan', plans: '#/flow/plans' };
  const go = (h) => (location.hash = h);
</script>

<div class="tabs" data-training-tabs>
  <Seg full={false} label={t('View')} value={inWeek ? 'week' : view} onchange={(k) => go(TOP[k])} options={[{ key: 'week', name: t('Week|training') }, { key: 'list', name: t('Activities') }, { key: 'ana', name: t('Analyses|training') }]} />
  {#if inWeek}
    <!-- links, not buttons: every page of the week stays a way to find (the 3-tap test counts links) and opens in a new tab with a long press -->
    <nav data-week-tabs aria-label={t('Week pages')}>
      {#each [{ key: 'week', name: t('My week|plan') }, { key: 'plan', name: t('My training plan') }, { key: 'plans', name: t('Training plans') }] as o (o.key)}
        <a href={SUB[o.key]} class:on={view === o.key} aria-current={view === o.key ? 'page' : undefined}>{o.name}</a>
      {/each}
    </nav>
  {/if}
</div>

<style>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  nav a {
    padding: 4px 14px;
    min-height: var(--tap);
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font-weight: 500;
    font-size: var(--fs-small);
    text-decoration: none;
  }
  nav a.on {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .tabs {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    min-width: 0;
    max-width: 100%;
  }
</style>
