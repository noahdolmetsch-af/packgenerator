<script>
  /**
   * «Neues Jahr» (Noah «alles umsetzen» 01.01.2027, Impeccable Aktiv «Jahreswechsel»): in January one quiet row of two chips on Aktiv, for the year that just ended:
   * «My year 2026» opens the page «Mein Jahr» (`#/flow/jahr`, it opens on last year in January and February; the numbers are its own, none are counted here)
   * and «Goals for 2027» opens «Ziele im Blick». Nothing is decided for the person.
   */
  import { ChevronRight } from '@lucide/svelte';
  import LinkRow from '../ui/LinkRow.svelte';
  import { t } from '../i18n.svelte.js';

  let { today } = $props();
  const year = $derived(Number(today.slice(0, 4)) - 1);
  const show = $derived(today.slice(5, 7) === '01');

</script>

{#if show}
  <LinkRow class="jz" fill style="margin-top: var(--sp-2)" data-neues-jahr>
    <a class="btn btn-link sm" href="#/flow/jahr" data-jahr-zurueck>{t('My year {year}|chip', { year })}<ChevronRight size={16} aria-hidden="true" /></a>
    <a class="btn btn-link sm" href="#/flow/ziele" data-jahr-ziele>{t('Goals for {year}', { year: year + 1 })}<ChevronRight size={16} aria-hidden="true" /></a>
  </LinkRow>
{/if}
