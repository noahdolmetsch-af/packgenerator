<script>
  /**
   * «Bestes Material» (Noah «2a 3a 4a 5a» 01.01.2027, `docs/decisions/rennsetups-bestes-material.md`): the best pieces for bikepacking in
   * eight areas (Schlafen, Kochen, Kleider, Taschen, Elektronik, Hygiene, Reparatur, Riding Gear), each one a card with a link to a page you
   * chose (shop, test, video). The card is your own note; the app copies no text and no photo. «I have it» and «I want it» make the piece in
   * Material (owned or on the wishlist, with weight, price and the link in its note), and the card always shows where the piece stands there.
   * Reads `lib/bestes/karten.js`, writes `lib/rennsetup/speichern.js` (setting `bestesMaterial`).
   */
  import { liveQuery } from 'dexie';
  import { Plus, ExternalLink, Check } from '@lucide/svelte';
  import { db } from '../lib/db.js';
  import PathHead from '../lib/ui/PathHead.svelte';
  import Btn from '../lib/ui/Btn.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import ActionRow from '../lib/ui/ActionRow.svelte';
  import ItemMenu from '../lib/ui/ItemMenu.svelte';
  import LinkRow from '../lib/ui/LinkRow.svelte';
  import Cols from '../lib/ui/Cols.svelte';
  import BereichSheet from '../lib/bestes/BereichSheet.svelte';
  import KarteDialog from '../lib/bestes/KarteDialog.svelte';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { domainOf } from '../lib/rig.js';
  import { BEREICHE, BEREICH } from '../lib/bestes/bereiche.js';
  import { BESTES_KEY, BEISPIEL_KEY, cardsOf, inArea, newCard, upsertCard, dropCard, moveCard, copyCard, stateOf, exampleCard, wunschSumme } from '../lib/bestes/karten.js';
  import { changeSetting, ownCard, uid } from '../lib/rennsetup/speichern.js';
  import { gearHref } from '../lib/ideen/uebersicht.js';
  import { t, tn, locale } from '../lib/i18n.svelte.js';

  const cardsQ = liveQuery(() => db.settings.get(BESTES_KEY));
  const itemsQ = liveQuery(() => db.items.toArray());
  const exQ = liveQuery(() => db.settings.get(BEISPIEL_KEY));
  const cards = $derived(cardsOf($cardsQ?.value));
  const items = $derived($itemsQ ?? []);
  const loaded = $derived($cardsQ !== undefined || $itemsQ !== undefined);
  const showExample = $derived($exQ?.value !== 'weg' && !cards.length);
  const filled = $derived(BEREICHE.filter((b) => inArea(cards, b.key).length));
  const empty = $derived(BEREICHE.filter((b) => !inArea(cards, b.key).length));

  // «What does the missing cost?» (Noah «4a» 01.01.2027): the sum of what is on the wishlist, by area and in all
  const sum = $derived(wunschSumme(cards, items));
  const chf = (n) => `CHF ${n.toLocaleString(locale(), { maximumFractionDigits: 2 })}`;

  let dialog = $state(null); // { card, area }
  let moving = $state(null); // the card to move

  const sub = (c) => [c.g ? `${c.g} g` : '', c.priceChf ? `CHF ${String(c.priceChf).replace('.', ',')}` : '', c.url ? domainOf(c.url) : ''].filter(Boolean).join(' · ');

  async function save(f) {
    const isNew = !f.id;
    const card = f.id ? { ...newCard(f, { id: f.id }), itemId: cards.find((c) => c.id === f.id)?.itemId ?? null, addedAt: cards.find((c) => c.id === f.id)?.addedAt } : newCard(f, { id: uid('best') });
    const undo = await changeSetting(BESTES_KEY, (v) => upsertCard(v, card));
    offerDone(isNew ? t('Saved.') : t('Changed.'), undo);
  }
  async function remove(c) {
    if (c.id === 'beispiel') {
      const undo = await changeSetting(BEISPIEL_KEY, () => 'weg');
      return offerDone(t('Example put away.'), undo);
    }
    const undo = await changeSetting(BESTES_KEY, (v) => dropCard(v, c.id));
    offerDone(t('"{name}" deleted.', { name: c.name }), undo); // the piece in Material stays, it is yours
  }
  async function copy(c) {
    const undo = await changeSetting(BESTES_KEY, (v) => copyCard(v, c.id, { newId: uid('best') }));
    offerDone(t('Copied.'), undo);
  }
  async function moveTo(c, area) {
    const undo = await changeSetting(BESTES_KEY, (v) => moveCard(v, c.id, area));
    offerDone(t('Moved to {area}.', { area: t(BEREICH[area].name) }), undo);
  }
  async function own(c, want, item) {
    const r = await ownCard($state.snapshot(c), want, item ? $state.snapshot(item) : null);
    offerDone(want ? t('"{name}" is in your Material now.', { name: c.name }) : t('"{name}" is on your wishlist now.', { name: c.name }), r.undo);
  }
  const verbs = (c) => ({
    rename: c.id === 'beispiel' ? null : () => (dialog = { card: c }),
    copy: c.id === 'beispiel' ? null : () => copy(c),
    move: c.id === 'beispiel' ? null : { run: () => (moving = c), explain: 'To another area' },
    remove: () => remove(c),
  });
</script>

{#snippet card(c, ex)}
  {@const st = ex ? { state: null, item: null } : stateOf(c, items)}
  <li class="bk-card card" data-bestes-card={c.id} data-bestes-state={st.state ?? 'none'} data-bestes-example={ex ? '' : undefined}>
    <ItemMenu name={ex ? t(c.name) : c.name} verbs={verbs(c)}>
      <div class="bk-main">
        <b class="bk-name">{ex ? t(c.name) : c.name}{#if ex}<small class="bk-tag"> · {t('Example')}</small>{/if}</b>
        {#if sub(c)}<small class="bk-sub">{sub(c)}</small>{/if}
        {#if c.note}<small class="bk-note">{ex ? t(c.note) : c.note}</small>{/if}
      </div>
    </ItemMenu>
    {#if !ex}
      <ActionRow class="bk-acts">
        {#if st.state === 'owned'}
          <span class="bk-own" data-bestes-owned><Check size={16} aria-hidden="true" />{t('I have it')}</span>
        {:else}
          <Btn kind="hi" label={t('I have it')} onclick={() => own(c, true, st.item)} data-bestes-have />
          {#if st.state === 'wish'}
            <span class="bk-wish" data-bestes-wished><Check size={16} aria-hidden="true" />{t('I want it')}</span>
          {:else}
            <Btn kind="normal" label={t('I want it')} onclick={() => own(c, false, null)} data-bestes-want />
          {/if}
        {/if}
        {#if c.url}<a class="btn btn-link bk-link" href={c.url} target="_blank" rel="noopener noreferrer" data-bestes-open><ExternalLink size={14} aria-hidden="true" />{t('Open link')}</a>{/if}
        {#if st.item}<a class="btn btn-link" href={gearHref(st.item.id)} data-bestes-inmaterial>{t('In Material')}</a>{/if}
      </ActionRow>
    {/if}
  </li>
{/snippet}

<div class="bk-page" data-page="bestes">
  <PathHead title={t('Best gear')} sub={cards.length ? t('{n} pieces in {m} areas', { n: cards.length, m: filled.length }) : t('The best piece for every area, each with its link')}>
    <Btn kind={cards.length ? 'normal' : 'hi'} icon={Plus} label={t('Add piece')} onclick={() => (dialog = { card: null, area: filled[0]?.key ?? 'sleep' })} data-bestes-add />
  </PathHead>
  {#if loaded}
    {#if cards.length || showExample}
      <Cols min={360} class="bk-cols">
        {#if showExample}
          <section class="bk-area" data-bestes-area="sleep" aria-labelledby="bk-ex">
            <h2 id="bk-ex">{t(BEREICH.sleep.name)}</h2>
            <ul class="bk-list">{@render card(exampleCard(), true)}</ul>
          </section>
        {/if}
        {#each filled as b (b.key)}
          {@const list = inArea(cards, b.key)}
          <section class="bk-area" data-bestes-area={b.key} aria-labelledby={`bk-${b.key}`}>
            <div class="bk-h">
              <h2 id={`bk-${b.key}`}>{t(b.name)} <small class="num">{list.length}</small></h2>
              <button type="button" class="btn btn-link bk-plus" onclick={() => (dialog = { card: null, area: b.key })} data-bestes-add-in={b.key}><Plus size={14} aria-hidden="true" />{t('Add piece')}</button>
            </div>
            <ul class="bk-list">{#each list as c (c.id)}{@render card(c, false)}{/each}</ul>
          </section>
        {/each}
      </Cols>
      {#if cards.length && empty.length}
        <LinkRow class="bk-empty" data-bestes-empty>
          <span class="bk-help">{t('Still empty')}</span>
          {#each empty as b (b.key)}<button type="button" class="btn btn-link" onclick={() => (dialog = { card: null, area: b.key })} data-bestes-empty-area={b.key}><Plus size={14} aria-hidden="true" />{t(b.name)}</button>{/each}
        </LinkRow>
      {/if}
    {:else}
      <Empty text={t('Write down the best piece for every area: sleeping, cooking, clothes, bags, electronics, hygiene, repair and riding gear. Each with the link to the page you trust.')} action={{ label: t('Add piece'), onclick: () => (dialog = { card: null, area: 'sleep' }) }} />
    {/if}
    {#if sum.n}
      <p class="bk-sum" data-bestes-sum>
        <b>{t('On your wishlist')}:</b> {tn(sum.n, '{n} piece', '{n} pieces')}, {chf(sum.chf)}{#if sum.open}{' '}({tn(sum.open, '{n} without a price', '{n} without a price')}){/if}.
        {#if sum.areas.length > 1}<span class="bk-sumareas">{sum.areas.map((a) => `${t(BEREICH[a.area].name)} ${chf(a.chf)}`).join(' · ')}</span>{/if}
      </p>
    {/if}
    <LinkRow class="bk-next" data-bestes-next>
      <span class="bk-help">{t('As next')}</span>
      <a class="btn btn-link" href="#/rennsetups">{t('Race setups')}</a>
      <a class="btn btn-link" href="#/gear?view=wish">{t('Shopping|tab')}</a>
      <a class="btn btn-link" href="#/pack/templates?von=mitnehmen">{t('Templates')}</a>
    </LinkRow>
  {/if}
</div>

{#if dialog}
  <KarteDialog card={dialog.card} area={dialog.area} onsave={save} onclose={() => (dialog = null)} />
{/if}
{#if moving}
  <BereichSheet title={t('Move «{name}»', { name: moving.name })} current={moving.area} onpick={(k) => moveTo(moving, k)} onclose={() => (moving = null)} />
{/if}

<style>
  .bk-page :global(.bk-cols) {
    align-items: start;
    gap: var(--sp-4) var(--sp-5);
  }
  .bk-area {
    min-width: 0;
  }
  .bk-h {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .bk-area h2 {
    margin: 0 0 var(--sp-2);
    font: 700 var(--fs-section) / 1.25 var(--font-body);
  }
  .bk-plus {
    gap: 4px;
  }
  .bk-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-2);
  }
  .bk-card {
    padding: var(--sp-3);
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-2);
  }
  .bk-card :global(.im) {
    display: flex;
    width: 100%;
  }
  .bk-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .bk-name {
    overflow-wrap: break-word;
  }
  .bk-sub,
  .bk-note,
  .bk-tag,
  .bk-help {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* state text, two buttons and two links do not fit one phone row: the row wraps, nothing is squeezed or cut off */
  .bk-card :global(.actrow.bk-acts) {
    flex-wrap: wrap;
  }
  .bk-card :global(.actrow.bk-acts > *) {
    flex: none;
    min-width: 0;
  }
  .bk-sum {
    margin: var(--sp-3) 0 0;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .bk-sumareas {
    display: block;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .bk-own,
  .bk-wish {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    color: var(--ink-2);
  }
  .bk-page :global(.bk-empty),
  .bk-page :global(.bk-next) {
    margin-top: var(--sp-4);
  }
</style>
