<script>
  /**
   * TR7d–TR7f: the analyses over the weeks, under the look back, in the order and with the switches of
   * «Analysen anpassen» (analyses.js). A card without data draws nothing.
   */
  import AnaHead from '../AnaHead.svelte';
  import { ana } from '../analyses.svelte.js';
  import { keysOf, anaOf } from '../analyses.js';
  import { tick } from 'svelte';
  import { t } from '../../i18n.svelte.js';
  import AnaForm from './AnaForm.svelte';
  import AnaWLoad from './AnaWLoad.svelte';
  import AnaPCurve from './AnaPCurve.svelte';
  import AnaEff from './AnaEff.svelte';
  import AnaMonth from './AnaMonth.svelte';
  import AnaYear from './AnaYear.svelte';
  import AnaPlan from '../inhalt/AnaPlan.svelte';
  import AnaDecouple from '../inhalt/AnaDecouple.svelte';
  import AnaFtp from '../inhalt/AnaFtp.svelte';
  import Help from '../../ui/Help.svelte';
  import { phone } from '../../media.svelte.js';

  let { acts = [], today = '' } = $props();
  const CARDS = { form: AnaForm, wload: AnaWLoad, pcurve: AnaPCurve, eff: AnaEff, month: AnaMonth, year: AnaYear, plan: AnaPlan, decouple: AnaDecouple, ftp: AnaFtp };
  const keys = $derived(keysOf(ana, 'week'));
  // Impeccable 20.10.2026 P3 (Noah «alles umsetzen»): on a phone two analyses are open, the others come with one tap
  const FIRST = 2;
  let all = $state(false);
  const shown = $derived(phone.matches && !all ? keys.slice(0, FIRST) : keys);
  // Impeccable Training 29.12.2026 (F5): on a phone one row of chips jumps to an analysis (it unfolds the others first); «2 of 9 open» says how many show
  const jumpTo = async (k) => {
    all = true;
    await tick();
    const el = document.querySelector(`[data-ana="${k}"]`);
    if (el) {
      el.style.scrollMarginTop = '96px';
      el.scrollIntoView({ block: 'start' });
    }
  };
</script>

<section class="wka" aria-labelledby="wka-h" data-section="week-analyses">
  <AnaHead id="wka-h" title={t('Analyses over the weeks')} groups={['week']} open={shown.length} />
  <p class="words">{t('What the words mean')}
    <Help label={t('What the words mean')}>
      <p>{t('FTP: the power you can hold for about an hour. The app estimates it from your rides.')}</p>
      <p>{t('Load: how hard a ride was, from its time and its intensity (TSS).')}</p>
      <p>{t('Z1 to Z5: the five heart rate or power zones, from very easy (Z1) to very hard (Z5).')}</p>
    </Help>
  </p>
  {#if phone.matches && keys.length > FIRST}
    <div class="jump" role="group" aria-label={t('Jump to an analysis')} data-ana-jump>
      {#each keys as k (k)}<button type="button" class="chip" onclick={() => jumpTo(k)} data-ana-jump-to={k}>{t(anaOf(k)?.title ?? k)}</button>{/each}
    </div>
  {/if}
  <div class="grid">
    {#each shown as k (k)}
      {@const C = CARDS[k]}
      <C {acts} {today} />
    {/each}
  </div>
  {#if shown.length < keys.length}
    <button type="button" class="btn more" onclick={() => (all = true)} data-more-analyses>{t('{n} more analyses', { n: keys.length - shown.length })}</button>
  {/if}
</section>

<style>
  .wka {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
  }
  .words {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-1);
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .more {
    align-self: flex-start;
  }
  .jump {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }
  .chip {
    flex: none;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    white-space: nowrap;
    cursor: pointer;
  }
  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-4);
    align-items: start;
  }
  @media (min-width: 1000px) {
    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .grid > :global(.wide) {
      grid-column: 1 / -1;
    }
  }
</style>
