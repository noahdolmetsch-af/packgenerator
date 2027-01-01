<script>
  /**
   * «Neues Jahr» (Noah «alles umsetzen» 01.01.2027, Impeccable Aktiv «Jahreswechsel»): in January one quiet row of two chips on Aktiv, for the year that just ended:
   * «Your sports year 2026» opens the Sportjahr with the whole of last year (the page's own numbers, none are counted here) and «Goals for 2027» opens «Ziele im Blick».
   * Nothing is decided for the person. The period is the page's own remembered choice (`pg.period.sportjahr`, zeitraum.svelte.js), set to last year on the tap.
   */
  import { ChevronRight } from '@lucide/svelte';
  import LinkRow from '../ui/LinkRow.svelte';
  import { t } from '../i18n.svelte.js';

  let { today } = $props();
  const year = $derived(Number(today.slice(0, 4)) - 1);
  const show = $derived(today.slice(5, 7) === '01');

  function openYear() {
    try {
      localStorage.setItem('pg.period.sportjahr', JSON.stringify({ mode: 'custom', from: `${year}-01-01`, to: `${year}-12-31` }));
    } catch {
      /* not saved: the page opens on its own period */
    }
    location.hash = '#/auswerten/sportjahr';
  }
</script>

{#if show}
  <LinkRow class="jz" fill style="margin-top: var(--sp-2)" data-neues-jahr>
    <button type="button" class="btn btn-link sm" onclick={openYear} data-jahr-zurueck>{t('Your sports year {year}', { year })}<ChevronRight size={16} aria-hidden="true" /></button>
    <a class="btn btn-link sm" href="#/flow/ziele" data-jahr-ziele>{t('Goals for {year}', { year: year + 1 })}<ChevronRight size={16} aria-hidden="true" /></a>
  </LinkRow>
{/if}
