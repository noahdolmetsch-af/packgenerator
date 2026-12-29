<script>
  /**
   * «Ziele im Blick» (Noah 05.12.2026 «1c 2c 4a»): the entry of the overview, on the page and on Heute: one sentence («4 von 6 Zielen sind auf Kurs»),
   * a bar with one segment per goal, the sentence of the form of the day and at most three offers «Jetzt etwas Gas» (only offers; none at rest).
   * The card on Heute is this part with `compact`: the same numbers, a little less (no form sentence), plus the link to the page.
   */
  import { ChevronRight } from '@lucide/svelte';
  import { headline, segments, gasOffers } from './modell.js';
  import { headlineText, formSentence, gasText, titleOf } from './words.js';
  import { t } from '../i18n.svelte.js';

  // gasOhne: ids of goals that never become an offer here (Heute leaves out «Draussen» while the line of «Für heute» says it, Noah 07.12.2026)
  let { items = [], level = null, acts = [], compact = false, gasOhne = [] } = $props();
  const h = $derived(headline(items));
  const segs = $derived(segments(items));
  const gas = $derived(gasOffers(gasOhne.length ? items.filter((i) => !gasOhne.includes(i.id)) : items, { level }));
  const sentence = $derived(compact ? '' : formSentence(level, gas));
</script>

{#if h}
  <section class="zk" class:compact aria-labelledby="zk-h" data-ziele-kopf>
    <h2 id="zk-h" class="sent" data-ziele-satz>{headlineText(h)}</h2>
    <div class="segs" role="img" aria-label={headlineText(h)} data-ziele-segmente>
      {#each segs as s, i (i)}<i class={s}></i>{/each}
    </div>
    {#if sentence}<p class="lv" data-ziele-form>{sentence}</p>{/if}
    {#if gas.rest}
      <p class="rest" data-ziele-ruhe>{t('Resting counts today. No offers.|ziele')}</p>
    {:else if gas.offers.length}
      <div class="gas" data-ziele-gas>
        <h3>{t('A little gas now|ziele')}</h3>
        <ul>
          {#each gas.offers as o (o.id)}
            <li>
              <a href={o.gas.href || o.href} data-gas={o.id}>
                <span class="tx"><b>{titleOf(o, acts)}</b><small>{gasText(o)}</small></span>
                <ChevronRight size={16} aria-hidden="true" />
              </a>
            </li>
          {/each}
        </ul>
        <p class="note">{t('Only offers. Nothing here is an order.|ziele')}</p>
      </div>
    {/if}
  </section>
{/if}

<style>
  .zk {
    display: grid;
    gap: var(--sp-3);
    min-width: 0;
  }
  .sent {
    margin: 0;
    font-size: var(--fs-section);
    font-weight: 700;
    line-height: 1.25;
    overflow-wrap: break-word;
  }
  .segs {
    display: flex;
    gap: 3px;
    height: 10px;
  }
  .segs i {
    flex: 1 1 0;
    min-width: 4px;
    border-radius: var(--r-1);
    background: var(--bar);
  }
  .segs i.ok {
    background: var(--accent);
  }
  .segs i.done {
    background: var(--ok);
  }
  .segs i.behind {
    background: var(--warn);
  }
  .lv,
  .rest,
  .note {
    margin: 0;
    color: var(--ink-2);
  }
  .lv {
    font-size: var(--fs-body);
  }
  .note {
    font-size: var(--fs-small);
  }
  .gas {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-3) var(--sp-4);
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--warn-soft);
  }
  .gas h3 {
    margin: 0;
    font-size: var(--fs-label);
    letter-spacing: 0.02em;
    color: var(--warn);
  }
  .gas ul {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .gas a {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-height: var(--row);
    padding: var(--sp-1) 0;
    color: var(--ink);
    text-decoration: none;
  }
  .gas a:hover b {
    text-decoration: underline;
  }
  .tx {
    flex: 1 1 auto;
    min-width: 0;
  }
  .tx b {
    display: block;
  }
  .tx small {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .compact .sent {
    font-size: var(--fs-card);
    font-weight: 600;
  }
</style>
