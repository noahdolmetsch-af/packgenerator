<script>
  /**
   * «Kursblick» Neue Titel entdecken (Noah 30.11.2026): suggestions by kind (ETFs, metals, raw materials, tech) at the end of
   * Märkte. A tap adds the title to the list (onadd), the row goes away; nothing is bought or advised.
   * state: the Märkte list; onadd({ name, symbol, art, gruppe }).
   */
  import { Plus } from '@lucide/svelte';
  import Seg from '../ui/Seg.svelte';
  import { t } from '../i18n.svelte.js';
  import { ENTDECKEN_ARTEN, nochNicht, uebrig } from './entdecken.js';

  let { state: st, onadd } = $props();
  let kind = $state('etf');
  const liste = $derived(nochNicht(st, kind));
  const rest = $derived(uebrig(st));
  const nameOf = (x) => x.name || t(x.std);
</script>

<section class="card e-karte" data-entdecken>
  <h2>{t('Discover new titles')}</h2>
  <p class="muted small">{t('Suggestions by kind, you decide. A tap puts the title into your list; you can rename, move and delete it like any other. Only a start, no advice.')}</p>
  <div class="kseg">
    <Seg label={t('Kind of title')} value={kind} options={ENTDECKEN_ARTEN.map((a) => ({ key: a.key, name: t(a.name) }))} onchange={(k) => (kind = k)} />
  </div>
  {#if liste.length}
    <ul class="e-liste">
      {#each liste as x (x.symbol)}
        <li data-vorschlag={x.symbol}>
          <span><b>{nameOf(x)}</b> <small class="muted">{x.symbol}</small></span>
          <button type="button" class="btn" onclick={() => onadd?.({ name: nameOf(x), symbol: x.symbol, art: x.art, gruppe: x.gruppe })} aria-label={t('Take {name} into the list', { name: nameOf(x) })}><Plus size={16} aria-hidden="true" /> {t('Take over')}</button>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="muted" data-entdecken-leer>{t('You follow all suggestions of this kind. Add your own title with «Add a title» at the top.')}</p>
  {/if}
  {#if rest && Object.values(rest).every((n) => n === 0)}<p class="muted small">{t('All suggestions are in your list.')}</p>{/if}
</section>

<style>
  .e-karte {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .e-karte h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .kseg {
    margin: var(--sp-1) 0;
  }
  .e-liste {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .e-liste li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-3);
    padding: var(--sp-1) 0;
    border-bottom: 1px solid var(--line);
  }
</style>
