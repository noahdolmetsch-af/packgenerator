<script module>
  import { brauchstDu } from '../../brauchst.js';
  // «Das brauchst du heute» (Noah «1-5a» 13.12.2026, Idee 6): up to three chips under «Heute abhaken» and «Für heute», only when something applies
  export const slot = 'gruss';
  export const order = 6;
  // the bike rows stand in «Jetzt dran» with their buttons: the chips then keep only the rain jacket and the charging (Noah «solution for everything» 02.01.2027, Heute-Test)
  const rowsOf = (h) => (h.careInJetzt ? h.upRows.filter((r) => !/^(care|chain):/.test(String(r?.key))) : h.upRows);
  export const show = (h) => h.ready && !h.night && brauchstDu({ wx: h.wx, upRows: rowsOf(h) }).length > 0;
</script>

<script>
  import { CloudRain, Droplet, Wrench, BatteryCharging } from '@lucide/svelte';
  import { bikesHash } from '../../../bikes.js';
  import { t } from '../../../i18n.svelte.js';
  import { heute } from '../kontext.js';
  const h = heute();
  const chips = $derived(brauchstDu({ wx: h.wx, upRows: rowsOf(h) }));
  const ICON = { rain: CloudRain, chain: Droplet, care: Wrench, charge: BatteryCharging };
  const hrefOf = (c) => (c.kind === 'rain' ? null : c.kind === 'charge' ? c.href : bikesHash({ tab: 'care', bike: c.bikeId, open: true }));
</script>

<section class="brauchst" aria-label={t('What you need today')} data-brauchst>
  <span class="lead">{t('What you need today')}</span>
  <ul>
    {#each chips as c (c.key)}
      {@const Icon = ICON[c.kind]}
      {@const href = hrefOf(c)}
      {@const label = c.raw ? c.text : t(c.text)}
      <li>
        <!-- a long bike name ends in «…» (22ch): the title keeps the whole row text, with the number that is due, for the mouse and the screen reader -->
        {#if href}
          <a class="chip" {href} title={label} data-brauchst-chip={c.kind}><Icon size={16} strokeWidth={2} aria-hidden="true" /><span class="words"><span class="tx">{c.head ?? label}</span>{#if c.tail}<span class="tail">{c.tail}</span>{/if}</span></a>
        {:else}
          <button type="button" class="chip" title={label} onclick={() => h.openWear()} data-brauchst-chip={c.kind}><Icon size={16} strokeWidth={2} aria-hidden="true" /><span class="words"><span class="tx">{c.head ?? label}</span>{#if c.tail}<span class="tail">{c.tail}</span>{/if}</span></button>
        {/if}
      </li>
    {/each}
  </ul>
</section>

<style>
  .brauchst {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-width: 0;
    margin: 4px 0 0;
  }
  .lead {
    flex: none;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  ul {
    display: flex;
    flex-wrap: nowrap;
    gap: var(--sp-2);
    min-width: 0;
    margin: 0;
    padding: 0;
    overflow-x: auto;
    list-style: none;
    scrollbar-width: none;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-1);
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.2 var(--font-body);
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
  }
  .chip :global(svg) {
    flex: none;
    color: var(--warn);
  }
  .tx {
    max-width: 22ch;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* the bike name gives way, the number behind it never does */
  .words {
    display: inline-flex;
    min-width: 0;
  }
  .tx:has(+ .tail) {
    max-width: 16ch;
  }
  @media (max-width: 480px) {
    .tx:has(+ .tail) {
      max-width: 10ch;
    }
  }
  .tail {
    flex: none;
  }
</style>
