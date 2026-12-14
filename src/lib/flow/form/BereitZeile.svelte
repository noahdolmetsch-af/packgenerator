<script>
  /**
   * «Bereit nur an einem Ort» (Noah «1 ja» 14.12.2026, impeccable Auswerten 08.12. Frage 1): the answer of the day
   * (Normal 70/100, «Heute passt ein normales Training») stands as a card only on Auswerten › Stand. Übersicht and
   * «Form und Erholung» show this one quiet line that leads there. Same answer, same number (dayAnswer over formQuery).
   */
  import { ChevronRight } from '@lucide/svelte';
  import { formQuery } from '../../form-data.js';
  import { dayAnswer } from './tagesantwort.js';
  import { levelWord } from './words.js';
  import TagesVorschlag from './TagesVorschlag.svelte';
  import { t, num } from '../../i18n.svelte.js';

  /** suggest: the quiet «what fits today» line under it (Tagesvorschlag, Noah 24.11.2026 «1-5a»), outside the link */
  let { today, suggest = true } = $props();
  const q = formQuery(today);
  const f = $derived($q);
  const r = $derived(f?.ready);
  const ans = $derived(dayAnswer(r));
</script>

{#if f}
  <a class="bz" href="#/auswerten" data-bereit-zeile data-section="form" data-level={ans?.level ?? 'none'}>
    {#if r && ans}
      <span class="lb">{t('Today|bereit')}</span>
      <b>{levelWord(ans.level)}</b>
      <span class="num sc" data-bereit-score>{num(r.score)}<small>/100</small></span>
    {:else}
      <span class="lb">{t('Readiness')}</span>
      <span class="wait">{t('comes with Strava or Fitbit')}</span>
    {/if}
    <span class="go">{t('On Status|bereit')}<ChevronRight size={16} aria-hidden="true" /></span>
  </a>
  {#if suggest && r && ans}<TagesVorschlag level={ans.level} />{/if}
{/if}

<style>
  .bz {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 8px;
    min-height: var(--row);
    padding: 10px 0;
    border-bottom: 1px solid var(--line);
    color: var(--ink);
    text-decoration: none;
  }
  .bz:hover b {
    text-decoration: underline;
  }
  .lb,
  .wait {
    color: var(--ink-2);
  }
  .sc small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .go {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin-left: auto;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
