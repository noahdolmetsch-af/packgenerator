<script>
  /**
   * «Kursblick» eine Zeile, wenn sich das Depot klar bewegt hat (Noah «5d» 27.12.2026): in the day card, outside the night, one quiet
   * line when the real portfolios together moved 2 % or more at the last close; a tap opens the portfolio. It speaks only then; on a
   * calm day nothing shows. Journal and prices come from this device (kurse/heutedepot.js, loaded with import() because Heute imports
   * nothing of Kursblick at the start); nothing goes out from Heute. What happened, never advice.
   */
  import { TrendingUp, TrendingDown, ChevronRight } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';

  let { now = new Date() } = $props();
  let mod = $state.raw(null); // kurse/heutedepot.js, once loaded
  let bew = $state.raw(null); // the move, when it is clear
  // the words are made here, in the template, so they follow the language once the German texts have come in
  const zeile = $derived(mod && bew ? mod.depotZeile(bew, t) : null);

  $effect(() => {
    const heute = localDay(now);
    let live = true;
    // the cheap look first: without a real portfolio with entries nothing of Kursblick is loaded (Tempo)
    import('../db.js')
      .then(async (d) => {
        const saved = (await d.db.settings.get('kurse.journal'))?.value;
        if (!saved?.depots?.some?.((x) => x?.art === 'echt' && x?.eintraege?.length)) return null;
        const m = await import('../kurse/heutedepot.js');
        const b = await m.heuteDepot({ lese: async () => saved, heute });
        return b && { m, b };
      })
      .then((r) => {
        if (!live) return;
        mod = r?.m ?? null;
        bew = r?.b ?? null;
      })
      .catch(() => {});
    return () => (live = false);
  });
</script>

{#if zeile}
  <a class="kd" href="#/kurse/anlagen/depot" data-kurs-depot-heute data-art={zeile.pct > 0 ? 'hoch' : 'tief'}>
    {#if zeile.pct > 0}<TrendingUp size={20} aria-hidden="true" />{:else}<TrendingDown size={20} aria-hidden="true" />{/if}
    <span class="tx"><small>{t('Kursblick')} · {zeile.kopf}</small><b>{zeile.text}</b></span>
    <ChevronRight class="chev" size={16} aria-hidden="true" />
  </a>
{/if}

<style>
  .kd {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    padding: 8px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--r-3);
    background: var(--paper);
    color: var(--ink);
    text-decoration: none;
  }
  .kd > :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .tx {
    display: grid;
    flex: 1;
    min-width: 0;
    gap: 2px;
    overflow-wrap: break-word;
  }
  small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  b {
    font-weight: 600;
  }
</style>
