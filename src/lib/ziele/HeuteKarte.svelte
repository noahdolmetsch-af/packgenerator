<script>
  /**
   * «Ziele im Blick» on Heute (Noah 05.12.2026 «1c»): the entry to the overview. One sentence («4 von 6 Zielen sind auf Kurs»), the bar and at most three
   * offers «Jetzt etwas Gas»; «Alle Ziele» opens the page. It sits below «Für heute», never above the content, and shows nothing while no goal has a time
   * frame. Tempo: nothing is read at the start of Heute; the goals are read a moment after the first paint (as «Gestern»).
   */
  import { onMount } from 'svelte';
  import { ChevronRight } from '@lucide/svelte';
  import ZieleKopf from './ZieleKopf.svelte';
  import { zieleQuery } from './daten.svelte.js';
  import { itemsOf } from './quellen.js';
  import { headline } from './modell.js';
  import { shownLevel } from '../tag/lage-lokal.js';
  import { heute } from '../home/heute/kontext.js';
  import { t } from '../i18n.svelte.js';

  let { today } = $props();
  const hh = heute();
  // «Jede Sache nur einmal» (Noah 07.12.2026): «Draussen fehlen heute noch …» is the line of the card «Für heute» (+30 min there); here the offer would say it a second time
  const gasOhne = $derived(hh?.draussenInZeile ? ['outdoor'] : []);
  let ready = $state(false);
  let level = $state(null);
  onMount(() => {
    const id = setTimeout(() => (ready = true), 900); // Tempo: after the first paint
    return () => clearTimeout(id);
  });
  const q = $derived(ready ? zieleQuery(today) : null);
  const bundle = $derived(q ? $q : null);
  const items = $derived(bundle ? itemsOf(bundle) : []);
  const has = $derived(!!headline(items));
  $effect(() => {
    if (!has) return;
    let live = true;
    shownLevel(today)
      .then((l) => live && (level = l))
      .catch(() => {});
    return () => (live = false);
  });
</script>

{#if has}
  <section class="zc" aria-label={t('Goals at a glance|ziele')} data-ziele-karte>
    <ZieleKopf {items} {level} acts={bundle.acts} compact {gasOhne} />
    <a class="all" href="#/flow/ziele" data-ziele-alle>{t('All goals|ziele')}<ChevronRight size={16} aria-hidden="true" /></a>
  </section>
{/if}

<style>
  .zc {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
    min-width: 0;
  }
  .all {
    display: inline-flex;
    align-items: center;
    justify-self: start;
    gap: 2px;
    min-height: var(--tap);
    color: var(--ink);
    font-size: var(--fs-small);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
