<script>
  /**
   * «Kursblick» Hintergrund (Noah «2a» 19.12.2026, Ideen 1 und 2): the card under the price history of a title. What the
   * title is (three short sentences at most), what often moves its price, one thing the app sees in the person's own
   * prices («In your prices»: how often the title went the same way as the SMI on its big days) and links to read on.
   * The texts are fixed (hintergrund.js); the observation is counted on the device; nothing is a forecast or advice.
   * titel: { id, name, symbol, art, points }; smi, gold: the points of the SMI and of gold in francs.
   */
  import { ExternalLink } from '@lucide/svelte';
  import LinkRow from '../ui/LinkRow.svelte';
  import { t } from '../i18n.svelte.js';
  import { hintergrund, gemeinsam } from './hintergrund.js';

  let { titel, smi = [], gold = [] } = $props();

  const h = $derived(hintergrund({ id: titel?.id, symbol: titel?.symbol, art: titel?.art }));
  // the SMI is the reference of every title; the SMI itself is compared with gold
  const ref = $derived(titel?.id === 'smi' ? { name: t('Gold'), points: gold } : { name: t('SMI'), points: smi });
  const g = $derived(titel?.points ? gemeinsam(titel.points, ref.points) : null);
</script>

{#if h && titel}
  <section class="card hg" aria-labelledby="hg-h" data-hintergrund>
    <h2 id="hg-h">{t('Background: {name}', { name: titel.name })}</h2>
    {#if h.was}<p class="hg-was">{t(h.was)}</p>{/if}
    {#if h.bewegt.length}
      <div class="hg-teil">
        <p class="hg-etikett">{t('What often moves the price')}</p>
        <ul class="hg-chips" data-bewegt>
          {#each h.bewegt as x (x)}<li>{t(x)}</li>{/each}
        </ul>
      </div>
    {/if}
    {#if g}
      <p class="hg-bei-dir" data-bei-dir>
        <b>{t('In your prices:')}</b>
        {t('on the {n} days of the last 12 months on which {ref} moved more than 1 %, {name} went the same way {k} times.', { n: g.n, ref: ref.name, name: titel.name, k: g.gleich })}
        <small class="muted">{t('The past, not a forecast.')}</small>
      </p>
    {/if}
    {#if h.links.length}
      <div class="hg-teil">
        <p class="hg-etikett">{t('Read on')}</p>
        <LinkRow data-hg-links>
          {#each h.links as l (l.href)}
            <a class="btn btn-link" href={l.href} target="_blank" rel="noopener noreferrer">{t(l.name)} <ExternalLink size={14} aria-hidden="true" /></a>
          {/each}
        </LinkRow>
      </div>
    {/if}
  </section>
{/if}

<style>
  .hg {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-4);
  }
  .hg h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .hg p {
    margin: 0;
  }
  .hg-was {
    max-width: var(--w-text);
  }
  .hg-teil {
    display: grid;
    gap: var(--sp-1);
  }
  .hg-etikett {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .hg-chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .hg-chips li {
    padding: 2px 10px;
    border: 1px solid var(--line);
    border-radius: var(--r-4);
    font-size: var(--fs-small);
  }
  .hg-bei-dir small {
    display: block;
    margin-top: 2px;
  }
  .muted {
    color: var(--ink-2);
  }
</style>
