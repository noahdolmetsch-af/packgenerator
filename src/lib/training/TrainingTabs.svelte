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
    <div data-week-tabs>
      <Seg small chips full={false} label={t('Week pages')} value={view} onchange={(k) => go(SUB[k])} options={[{ key: 'week', name: t('My week|plan') }, { key: 'plan', name: t('My training plan') }, { key: 'plans', name: t('Training plans') }]} />
    </div>
  {/if}
</div>

<style>
  .tabs {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    min-width: 0;
    max-width: 100%;
  }
</style>
