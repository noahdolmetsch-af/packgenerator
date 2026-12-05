<script>
  /**
   * «Training am Handy: eine Wahl statt vier Reihen» (Noah «1a 2a 3a» 04.12.2026, impeccable-Gesamttest, P-4): one strip under the page head,
   * Training (Woche, Aktivitäten, Analysen). The three pages of the week (Meine Woche, Mein Trainingsplan, Trainingspläne) no longer have a
   * second row of their own (since 27.11.2026 «4a» they had one): «Mein Trainingsplan» and «Trainingspläne» are two quiet links in the head of
   * «Meine Woche» on Training › Woche, and both pages keep «Woche» lit here. Their addresses stay (#/flow/trainingsplan, #/flow/plans).
   */
  import Seg from '../ui/Seg.svelte';
  import { t } from '../i18n.svelte.js';

  // view: 'week' | 'plan' | 'plans' | 'list' | 'ana'
  let { view = 'week' } = $props();
  const inWeek = $derived(view === 'week' || view === 'plan' || view === 'plans');
  const TOP = { week: '#/flow/training', list: '#/flow/training?view=list', ana: '#/flow/training?view=ana' };
  const go = (h) => (location.hash = h);
</script>

<div class="tabs" data-training-tabs>
  <Seg full={false} label={t('View')} value={inWeek ? 'week' : view} onchange={(k) => go(TOP[k])} options={[{ key: 'week', name: t('Week|training') }, { key: 'list', name: t('Activities') }, { key: 'ana', name: t('Analyses|training') }]} />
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
