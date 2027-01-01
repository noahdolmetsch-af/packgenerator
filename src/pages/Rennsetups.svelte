<script>
  /**
   * «Rennsetups» (Noah «1a 2a 3a 4a 5a» 01.01.2027, `docs/decisions/rennsetups-bestes-material.md`): the setups of others from videos and
   * articles, part by part. A setup is a «Vorbild» of Mein Setup (settings `rigLinks`), so nothing is kept twice; here it also holds its
   * parts: name, bag, area, weight. The view switches between «By bag» and «By area». «Make a template» turns the parts you already have
   * in Material into a template; the parts you are missing can go to the wishlist in one tap. The app copies no text and no photo from a
   * video; you write down what you see. Reads `lib/rennsetup/teile.js`, writes `lib/rennsetup/speichern.js`.
   */
  import { liveQuery } from 'dexie';
  import { Plus, ChevronDown, ChevronRight, ExternalLink, Check } from '@lucide/svelte';
  import { db } from '../lib/db.js';
  import PathHead from '../lib/ui/PathHead.svelte';
  import Btn from '../lib/ui/Btn.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import Seg from '../lib/ui/Seg.svelte';
  import ActionRow from '../lib/ui/ActionRow.svelte';
  import ItemMenu from '../lib/ui/ItemMenu.svelte';
  import RenameSheet from '../lib/ui/RenameSheet.svelte';
  import LinkRow from '../lib/ui/LinkRow.svelte';
  import Cols from '../lib/ui/Cols.svelte';
  import RigLinkDialog from '../lib/bikes/RigLinkDialog.svelte';
  import TeilDialog from '../lib/rennsetup/TeilDialog.svelte';
  import ListeDialog from '../lib/rennsetup/ListeDialog.svelte';
  import VergleichDialog from '../lib/rennsetup/VergleichDialog.svelte';
  import { askDelete } from '../lib/ui/ask.js';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { rigLinks, domainOf, newLink } from '../lib/rig.js';
  import { BEREICH } from '../lib/bestes/bereiche.js';
  import { comparable } from '../lib/rennsetup/vergleich.js';
  import { racesQuery } from '../lib/race/store.js';
  import { raceTrips } from '../lib/race/race.js';
  import { homeTrips } from '../lib/home/heute.js';
  import { localDay } from '../lib/localday.js';
  import { teileOf, newTeil, withTeil, withoutTeil, moveTeil, copyTeil, byBag, byArea, bagsOf, gramsOf, matchGear, exampleSetup } from '../lib/rennsetup/teile.js';
  import { saveSetup, removeSetup, changeSetupParts, addTeile, setRace, makeTemplate, wishMissing, changeSetting, uid, RIG_KEY } from '../lib/rennsetup/speichern.js';
  import { tplOneHref } from '../lib/tpl/view.js';
  import { t, tn } from '../lib/i18n.svelte.js';

  let { hash = '' } = $props();

  const linksQ = liveQuery(() => db.settings.get(RIG_KEY));
  const itemsQ = liveQuery(() => db.items.toArray());
  const exQ = liveQuery(() => db.settings.get('rennsetupBeispiel'));
  const tripsQ = liveQuery(() => db.trips.toArray());
  const racesQ = racesQuery();
  // your coming races, for «For my race» (Noah «3a» 01.01.2027)
  const races = $derived(raceTrips(homeTrips($tripsQ ?? []), $racesQ ?? {}, localDay()).coming);
  const canCompare = $derived(comparable(setups).length >= 2);
  const setups = $derived(rigLinks($linksQ?.value));
  const items = $derived($itemsQ ?? []);
  const loaded = $derived($linksQ !== undefined || $itemsQ !== undefined);
  // the example only while you have no setup with parts of your own, and until you put it away
  const showExample = $derived($exQ?.value !== 'weg' && !setups.some((s) => teileOf(s).length));

  let openId = $state(new URLSearchParams(hash.split('?')[1] ?? '').get('open') ?? null);
  let view = $state('bag'); // 'bag' | 'area'
  let setupDialog = $state(null); // { link } (null link = new)
  let teilDialog = $state(null); // { link, part, bag }
  let bagSheet = $state(null); // { link, part }
  let listeDialog = $state(null); // { link } «Paste a list»
  let vergleich = $state(false); // the window «Compare setups»
  let made = $state(null); // { id, title, tpl, n } after «Make a template»

  const kg = (g) => (g / 1000).toFixed(1).replace('.', ',');
  const weightLine = (s) => {
    const { g, missing } = gramsOf(teileOf(s));
    const total = g ? `${kg(g)} kg` : s.packKg ? `${String(s.packKg).replace('.', ',')} kg` : '';
    return [total, missing && teileOf(s).length ? tn(missing, '{n} without weight', '{n} without weight') : ''].filter(Boolean).join(' · ');
  };
  const sub = (s) => [s.year || '', tn(teileOf(s).length, '{n} part', '{n} parts'), weightLine(s)].filter(Boolean).join(' · ');

  async function saveS(link) {
    const isNew = !setups.some((x) => x.id === link.id);
    const undo = await saveSetup(link);
    if (isNew) openId = link.id;
    offerDone(t('Saved.'), undo);
  }
  async function removeS(s) {
    if (s.id === 'beispiel') {
      const undo = await changeSetting('rennsetupBeispiel', () => 'weg');
      return offerDone(t('Example put away.'), undo);
    }
    // a setup with parts you wrote down is more work than a link: ask first
    if (teileOf(s).length && (await askDelete({ title: t('Delete "{name}"?', { name: s.title }), text: t('The link and the parts you wrote down are deleted. You can bring it back for 8 seconds afterwards.') })) !== 'delete') return;
    const undo = await removeSetup(s.id);
    offerDone(t('"{name}" deleted.', { name: s.title }), undo);
  }
  async function saveTeil(link, f) {
    const teil = newTeil(f, { id: f.id ?? uid('teil') });
    const undo = await changeSetupParts(link.id, (l) => withTeil(l, teil));
    offerDone(t('Saved.'), undo);
  }
  async function saveListe(link, rows) {
    const undo = await addTeile(link.id, rows);
    offerDone(tn(rows.length, '{n} part added.', '{n} parts added.'), undo);
  }
  async function saveRace(s, tripId) {
    const undo = await setRace(s.id, tripId);
    offerDone(t('Saved.'), undo);
  }
  async function removeT(link, part) {
    const undo = await changeSetupParts(link.id, (l) => withoutTeil(l, part.id));
    offerDone(t('"{name}" deleted.', { name: part.name }), undo);
  }
  async function copyT(link, part) {
    const undo = await changeSetupParts(link.id, (l) => copyTeil(l, part.id, { newId: uid('teil') }));
    offerDone(t('Copied.'), undo);
  }
  async function moveT(link, part, bag) {
    const undo = await changeSetupParts(link.id, (l) => moveTeil(l, part.id, bag));
    offerDone(t('Moved.'), undo);
  }
  async function toTemplate(s) {
    const r = await makeTemplate($state.snapshot(s));
    if (!r.n) return offerDone(t('None of the parts is in your Material yet, so there is nothing to put into a template. Add them with «I want it» or «I have it» first.'));
    made = { id: s.id, title: r.tpl.name, href: tplOneHref(r.tpl.id, '#/pack/templates?von=mitnehmen'), n: r.n };
    offerDone(t('Template "{name}" made.', { name: r.tpl.name }), async () => {
      await r.undo();
      made = null;
    });
  }
  async function toWishlist(s) {
    const r = await wishMissing($state.snapshot(s));
    offerDone(r.n ? tn(r.n, '{n} part is on the wishlist now.', '{n} parts are on the wishlist now.') : t('Nothing was missing.'), r.n ? r.undo : null);
  }

  const setupVerbs = (s) => ({ rename: () => (setupDialog = { link: s }), remove: () => removeS(s) });
  const teilVerbs = (s, p) => (s.id === 'beispiel' ? {} : {
    rename: () => (teilDialog = { link: s, part: p }),
    copy: () => copyT(s, p),
    move: { run: () => (bagSheet = { link: s, part: p }), explain: 'To another bag' },
    remove: () => removeT(s, p),
  });
  const groups = (s) => (view === 'bag' ? byBag(teileOf(s)).map((g) => ({ key: g.bag, label: g.bag || t('No bag'), ...g })) : byArea(teileOf(s)).map((g) => ({ key: g.area, label: g.area ? t(BEREICH[g.area].name) : t('No area'), ...g })));
  const viewOptions = $derived([{ key: 'bag', name: t('By bag') }, { key: 'area', name: t('By area') }]);
  const headSub = $derived(setups.length ? tn(setups.length, '{n} setup', '{n} setups') : t('The setups of others, part by part'));
</script>

{#snippet card(s, ex)}
  {@const teile = teileOf(s)}
  {@const open = openId === s.id}
  {@const match = matchGear(teile, items)}
  <article class="card rs-card" class:ex data-rs-card={s.id} data-rs-example={ex ? '' : undefined}>
    <div class="rs-head">
      <ItemMenu name={s.title} verbs={setupVerbs(s)}>
        <button type="button" class="rs-toggle" aria-expanded={open} onclick={() => (openId = open ? null : s.id)} data-rs-toggle>
          {#if open}<ChevronDown size={16} aria-hidden="true" />{:else}<ChevronRight size={16} aria-hidden="true" />{/if}
          <span class="rs-t"><b>{ex ? t(s.title) : s.title}</b><small>{sub(s)}</small></span>
        </button>
      </ItemMenu>
      {#if ex}<span class="rs-tag">{t('Example')}</span>{/if}
    </div>
    {#if open}
      <div class="rs-body">
        <LinkRow>
          {#if s.url}<a class="btn btn-link" href={s.url} target="_blank" rel="noopener noreferrer" data-rs-watch><ExternalLink size={14} aria-hidden="true" />{t('Watch on {site}', { site: domainOf(s.url) })}</a>{/if}
          {#if teile.length > 1}<Seg options={viewOptions} value={view} onchange={(v) => (view = v)} label={t('Show parts')} small full={false} />{/if}
        </LinkRow>
        {#if s.notes?.length}<p class="rs-notes">{s.notes.join(' · ')}</p>{/if}
        {#if teile.length}
          {#each groups(s) as g (g.key)}
            <section class="rs-group" data-rs-group={g.key || 'none'}>
              <h3><span>{g.label}</span><small class="num">{g.g ? `${g.g} g` : ''}</small></h3>
              <ul class="rs-list">
                {#each g.teile as p (p.id)}
                  <li class="rs-part" data-rs-part>
                    <ItemMenu name={ex ? t(p.name) : p.name} verbs={teilVerbs(s, p)}>
                      <span class="rs-pt"><span>{ex ? t(p.name) : p.name}{#if view === 'bag' && p.area}<small class="rs-a"> · {t(BEREICH[p.area].name)}</small>{:else if view === 'area' && p.bag}<small class="rs-a"> · {ex ? t(p.bag) : p.bag}</small>{/if}</span><small class="num">{p.g ? `${p.g} g` : ''}</small></span>
                    </ItemMenu>
                  </li>
                {/each}
              </ul>
            </section>
          {/each}
        {:else}
          <Empty size="klein" text={t('No parts yet. Write down what you see in the video, bag by bag.')} action={{ label: t('Add part'), onclick: () => (teilDialog = { link: s, part: null }) }} />
        {/if}
        {#if !ex}
          <ActionRow class="rs-acts">
            <Btn kind="normal" icon={Plus} label={t('Add part')} onclick={() => (teilDialog = { link: s, part: null, bag: '' })} data-rs-add-part />
            <Btn kind="normal" label={t('Paste a list')} onclick={() => (listeDialog = { link: s })} data-rs-liste />
          </ActionRow>
          {#if races.length || s.tripId}
            <label class="rs-race">
              <span class="rs-help">{t('For my race')}</span>
              <select class="sel" value={s.tripId ?? ''} onchange={(e) => saveRace(s, e.currentTarget.value)} data-rs-race>
                <option value="">{t('None')}</option>
                {#each races as r (r.id)}<option value={r.id}>{r.title}</option>{/each}
              </select>
            </label>
          {/if}
          {#if teile.length}
            <p class="rs-have" data-rs-have>{t('You have {have} of {n} parts in Material.', { have: match.have.length, n: teile.length })}{#if match.wish.length}{' '}{tn(match.wish.length, '{n} is on your wishlist.', '{n} are on your wishlist.')}{/if}</p>
            <ActionRow class="rs-acts">
              <Btn kind="hi" label={t('Make a template')} onclick={() => toTemplate(s)} data-rs-template />
              {#if match.missing.length}<Btn kind="normal" label={t('Missing to wishlist')} explain={t('Puts the {n} parts you do not have on the wishlist', { n: match.missing.length })} onclick={() => toWishlist(s)} data-rs-wish />{/if}
            </ActionRow>
            {#if made?.id === s.id}
              <p class="rs-made" role="status" data-rs-made><Check size={16} aria-hidden="true" /> {t('Template "{name}" made with {n} parts.', { name: made.title, n: made.n })} <a href={made.href}>{t('Open template')}</a></p>
            {/if}
          {/if}
        {/if}
      </div>
    {/if}
  </article>
{/snippet}

<div class="rs-page" data-page="rennsetups">
  <PathHead title={t('Race setups')} sub={headSub}>
    <Btn kind={setups.length ? 'normal' : 'hi'} icon={Plus} label={t('Add setup')} onclick={() => (setupDialog = { link: null })} data-rs-add />
    {#if canCompare}<Btn kind="normal" label={t('Compare')} onclick={() => (vergleich = true)} data-rs-compare />{/if}
  </PathHead>
  {#if loaded}
    {#if setups.length || showExample}
      <Cols min={420} class="rs-cols">
        {#if showExample}{@render card({ ...exampleSetup(), title: 'Example: a 1000 km race, two nights' }, true)}{/if}
        {#each setups as s (s.id)}{@render card(s, false)}{/each}
      </Cols>
    {:else}
      <Empty text={t('Save the setups you like from videos and articles. Write down the parts bag by bag, then turn them into a template.')} action={{ label: t('Add setup'), onclick: () => (setupDialog = { link: null }) }} />
    {/if}
    <LinkRow class="rs-next" data-rs-next>
      <span class="rs-help">{t('As next')}</span>
      <a class="btn btn-link" href="#/bestes-material">{t('Best gear')}</a>
      <a class="btn btn-link" href="#/pack/templates?von=mitnehmen">{t('Templates')}</a>
      <a class="btn btn-link" href="#/bikes?tab=rig">{t('My setup|tab')}</a>
    </LinkRow>
  {/if}
</div>

{#if setupDialog}
  <RigLinkDialog link={setupDialog.link} kind="rig" races={[]} onsave={saveS} ondelete={removeS} onclose={() => (setupDialog = null)} />
{/if}
{#if teilDialog}
  <TeilDialog part={teilDialog.part} bag={teilDialog.bag ?? ''} bags={bagsOf(teileOf(teilDialog.link))} onsave={(f) => saveTeil(teilDialog.link, f)} onclose={() => (teilDialog = null)} />
{/if}
{#if listeDialog}
  <ListeDialog items={items} free={120 - teileOf(listeDialog.link).length} onsave={(rows) => saveListe(listeDialog.link, rows)} onclose={() => (listeDialog = null)} />
{/if}
{#if vergleich}
  <VergleichDialog setups={comparable(setups)} onclose={() => (vergleich = false)} />
{/if}
{#if bagSheet}
  <RenameSheet kicker={t('Bag|part')} title={t('Move «{name}» to a bag', { name: bagSheet.part.name })} value={bagSheet.part.bag} empty={t('Without a bag')} hint={t('Type a new bag or one from this setup. Empty: no bag.')} max={40} onsave={(name) => moveT(bagSheet.link, bagSheet.part, name)} onclose={() => (bagSheet = null)} />
{/if}

<style>
  .rs-page :global(.rs-cols) {
    align-items: start;
    gap: var(--sp-3) var(--sp-5);
  }
  .rs-card {
    padding: var(--sp-3) var(--sp-4);
    min-width: 0;
  }
  .rs-card.ex {
    border-style: dashed;
  }
  .rs-head {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-width: 0;
  }
  .rs-head :global(.im) {
    flex: 1;
    display: flex;
    min-width: 0;
  }
  .rs-toggle {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--row);
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .rs-t {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .rs-t b {
    overflow-wrap: break-word;
  }
  .rs-t small,
  .rs-a,
  .rs-notes,
  .rs-have {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .rs-tag {
    flex: none;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .rs-body {
    margin-top: var(--sp-2);
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-3);
  }
  .rs-notes,
  .rs-have {
    margin: 0;
  }
  .rs-group h3 {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-2);
    margin: 0 0 2px;
    font: 600 var(--fs-small) / 1.3 var(--font-body);
    color: var(--ink-2);
  }
  .rs-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .rs-part :global(.im) {
    display: flex;
    width: 100%;
    gap: var(--sp-2);
  }
  /* two text buttons do not share one phone row: the row wraps and each button keeps its words */
  .rs-body :global(.actrow.rs-acts) {
    flex-wrap: wrap;
  }
  .rs-body :global(.actrow.rs-acts > *) {
    flex: 1 1 auto;
    min-width: 0;
  }
  .rs-pt {
    flex: 1;
    min-width: 0;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--sp-2);
    min-height: var(--row);
    padding-block: 6px;
    border-top: 1px solid var(--line);
  }
  .rs-part:first-child .rs-pt {
    border-top: 0;
  }
  .rs-pt > span {
    overflow-wrap: break-word;
  }
  .rs-pt > small {
    flex: none;
    color: var(--ink-3);
  }
  .rs-race {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
  }
  .rs-race select {
    flex: 1 1 12em;
    min-width: 0;
  }
  .rs-made {
    margin: 0;
    color: var(--ink-2);
  }
  .rs-made :global(svg) {
    vertical-align: -3px;
  }
  .rs-help {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .rs-page :global(.rs-next) {
    margin-top: var(--sp-4);
  }
</style>
