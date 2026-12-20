<script>
  /**
   * The collections of the summit book as pages of the album (Noah «2a» 19.12.2026, docs/decisions/gipfelbuch-album.md):
   * one chip per collection, then its page: the places you have as cards in colour, the others grey with name, height
   * and «I was there». Only «n of m» stands above, no bar and no goal (docs/decisions/gipfel-sammlungen.md). Long lists
   * show the first SLOTS_FIRST open places and «Show all». Own lists can be changed, built-in ones hidden, with Undo.
   */
  import { Plus } from '@lucide/svelte';
  import Cols from '../ui/Cols.svelte';
  import AlbumKarte from './AlbumKarte.svelte';
  import ShowMore from '../ui/ShowMore.svelte';
  import { SLOTS_FIRST } from '../gipfelalbum.js';
  import { t } from '../i18n.svelte.js';

  let { colls = [], hiddenColls = [], cards = new Map(), verbsFor = () => ({}), onthere, onedit, onhide, onnew, onshow } = $props();

  let pick = $state(null);
  const coll = $derived(colls.find((c) => c.id === pick) ?? colls[0] ?? null);
  const name = (c) => (c.own ? c.name : t(c.name));
  let all = $state(false);
  const open = $derived(coll ? coll.rows.filter((r) => !r.place) : []);
  const shownOpen = $derived(all ? open : open.slice(0, SLOTS_FIRST));
  const choose = (id) => {
    pick = id;
    all = false;
  };
</script>

<section class="as" aria-labelledby="gb-coll-h" data-gb-colls>
  <h2 id="gb-coll-h" class="vh">{t('Collections')}</h2>
  {#if colls.length}
    <nav class="chips" aria-label={t('Collections')}>
      {#each colls as c (c.id)}<button type="button" class="chip" aria-pressed={coll?.id === c.id} onclick={() => choose(c.id)} data-gb-coll={c.id}>{name(c)}</button>{/each}
    </nav>
  {/if}
  {#if coll}
    <div class="head" data-gb-page={coll.id}>
      <h3>{name(coll)} <span class="num sub">· {t('{have} of {total}', { have: coll.have, total: coll.total })}</span></h3>
      <p class="sub">{coll.hint ? `${t(coll.hint)} ` : ''}{t('What you have stands in colour; the others are grey. There is no goal.')} <a href="#/flow/gipfelbuch/karte" data-gb-map>{t('See them on the map')}</a></p>
    </div>
    {#if !coll.total}<p class="sub">{t('No places in this list yet. Tap «Change list» to add some.')}</p>{/if}
    <Cols min={168} gap="var(--sp-3)" rowGap="var(--sp-3)" data-gb-grid>
      {#each coll.rows.filter((r) => r.place && cards.get(r.place.id)) as r (r.it.key)}<AlbumKarte card={cards.get(r.place.id)} verbs={verbsFor(cards.get(r.place.id))} />{/each}
      {#each shownOpen as r (r.it.key)}<AlbumKarte slot={{ name: r.it.name, m: r.it.m, it: r.it }} onthere={(s) => onthere(s.it)} />{/each}
    </Cols>
    {#if open.length > shownOpen.length}<ShowMore n={open.length - shownOpen.length} text={t('Show all {n} open places', { n: open.length })} onclick={() => (all = true)} data-gb-slots-all />{/if}
    <p class="acts">
      {#if coll.own}<button type="button" class="btn sm" onclick={() => onedit(coll)} data-gb-list-edit>{t('Change list')}</button>
      {:else}<button type="button" class="link" onclick={() => onhide(coll)} data-gb-list-hide>{t('Hide this list')}</button>{/if}
    </p>
  {/if}
  <p class="acts">
    <button type="button" class="btn sm" onclick={onnew} data-gb-list-new><Plus size={16} aria-hidden="true" />{t('New list')}</button>
    {#each hiddenColls as c (c.id)}<button type="button" class="link" onclick={() => onshow(c)}>{t('Show «{name}» again', { name: t(c.name) })}</button>{/each}
  </p>
</section>

<style>
  .as {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
  }
  .vh {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .chips {
    display: flex;
    gap: var(--sp-2);
    overflow-x: auto;
    min-width: 0;
    padding-bottom: 2px;
  }
  .chip {
    flex: none;
    min-height: var(--tap);
    padding: 6px 14px;
    border: 1px solid var(--line-strong);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .head {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  h3 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
    overflow-wrap: break-word;
  }
  .sub {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 400;
    overflow-wrap: break-word;
  }
  p {
    margin: 0;
  }
  /* «Hide this list», «Show … again»: a quiet underlined line, not a grey browser button (design test 20.12.2026 F-19;
     the .link of Gipfelbuch.svelte is scoped there and never reached this component). */
  .link {
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    text-decoration: underline;
    text-align: left;
    cursor: pointer;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2) var(--sp-4);
    align-items: center;
  }
</style>
