<script>
  /**
   * «Vereinfachen» 5 Stufe 1 (Noah 01.12.2026 «Stufe 1 jetzt»): Ich › «Träume, Wunschliste, Ideen» (#/me/ideen).
   * Three words, one overview: every place a dream, a wish or an idea lives in, each row with its origin and a way there.
   * Nothing is stored or moved here (the data stay where they are); the page only reads. Pure part: lib/ideen/uebersicht.js.
   */
  import { watchIdeen } from '../lib/ideen/data.js';
  import { SHOWN, IDEEN_HASH, ideenHref, wordOf, gearHref, mixedOrigins } from '../lib/ideen/uebersicht.js';
  import { addTo, renameRow, removeRow, canRename } from '../lib/ideen/aendern.js';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import Cols from '../lib/ui/Cols.svelte';
  import LinkRow from '../lib/ui/LinkRow.svelte';
  import ItemMenu from '../lib/ui/ItemMenu.svelte';
  import RenameSheet from '../lib/ui/RenameSheet.svelte';
  import { askDelete, deleteWithUndo } from '../lib/ui/ask.js';
  import { offerDone } from '../lib/ui/rename.svelte.js';
  import { t } from '../lib/i18n.svelte.js';
  import { ChevronRight, Plus } from '@lucide/svelte';
  import '../lib/ich/ich.css';

  let data = $state(null);
  $effect(() => watchIdeen((v) => (data = v)));
  // Vorschlag 3 (Noah «2b» 13.12.2026): one list with a filter; ?zeige=dreams|wishes|ideas comes from «… an einem Ort» on the other places
  let zeige = $state(wordOf(typeof location !== 'undefined' ? location.hash : ''));
  $effect(() => {
    const on = () => ((zeige = wordOf(location.hash)), (all = {})); // «Show all» does not stay open when another word is chosen
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  });
  const total = $derived(data ? data.dreams.n + data.wishes.n + data.ideas.n : 0);

  /** The three words in the order of the page; each word: its title, what it is for, how to add. */
  const WORDS = [
    { key: 'dreams', title: 'Dreams|page', sub: 'Places and tours you long for', add: { label: 'Add a dream', href: '#/trips/dreams' } },
    { key: 'wishes', title: 'Wishlist|put', sub: 'Things for your gear and your bikes you want to get', add: { label: 'Add a wish', href: '#/gear?tab=wishlist' } },
    { key: 'ideas', title: 'Ideas|compass', sub: 'Thoughts and questions you kept to try one day', add: { label: 'Add an idea', href: '#/me/compass' } },
  ];
  let all = $state({});

  // «Alle Funde» (Noah 29.12.2026, Impeccable-Test): the page is a place to work, not only to look. A «New» button beside every word and the
  // one ⋯ menu on every row (Change, Delete with Undo); each change is written where the thing lives (lib/ideen/aendern.js).
  let sheet = $state(null); // { word } for a new one, { row } for a change
  async function save(name) {
    const s = sheet;
    const r = s.row ? await renameRow(s.row, name) : await addTo(s.word, name, { t });
    offerDone(t('Saved.'), r.undo);
  }
  async function remove(row) {
    // a wish may sit on trips and in templates: ask first (it leaves them), the rest is quickly made again
    if (row.kind === 'wish' && (await askDelete({ title: t('Delete "{name}"?', { name: row.text }), text: t('It is taken off the trips and templates it is on. You can bring it back for 8 seconds afterwards.') })) !== 'delete') return;
    await deleteWithUndo({ name: row.text, text: t('"{name}" deleted.', { name: row.text }), run: () => removeRow(row), undo: (r) => r.undo?.() });
  }
  const verbs = (row) => ({
    rename: canRename(row)
      ? () => (sheet = { row })
      : { run: () => (location.hash = gearHref(row.rid)), explain: 'Opens the piece in Material, where name, price and weight are' },
    remove: () => remove(row),
  });
</script>

<div class="ich-page wuensche" data-page="wuensche">
  <VeloHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }]} title={t('Dreams and wishes|tab')} sub={t('Everything you wish for and think of, in one place')} />
  {#if data}
    <nav class="wu-filter" aria-label={t('Show|wuensche')} data-wuensche-filter={zeige || 'all'}>
      <a href={IDEEN_HASH} aria-current={!zeige ? 'page' : undefined} data-zeige="">{t('All|wuensche')} <span class="num">{total}</span></a>
      {#each WORDS as w (w.key)}<a href={ideenHref(w.key)} aria-current={zeige === w.key ? 'page' : undefined} data-zeige={w.key}>{t(w.title)} <span class="num">{data[w.key].n}</span></a>{/each}
    </nav>
    {#snippet word(w)}
      {@const d = data[w.key]}
      {@const rows = all[w.key] ? d.rows : d.rows.slice(0, SHOWN)}
      {@const origin = mixedOrigins(d.rows)}
      <section class="ich-sec" data-wuensche={w.key} aria-labelledby={`wu-${w.key}`}>
        <div class="ich-h wu-h">
          <div class="wu-t"><h2 id={`wu-${w.key}`}>{t(w.title)} <small class="n num">{d.n}</small></h2>
            {#if d.n}<button type="button" class="btn btn-link wu-add" onclick={() => (sheet = { word: w.key })} data-wuensche-add={w.key}><Plus size={16} aria-hidden="true" />{t(w.add.label)}</button>{/if}
          </div>
          <p class="ich-hs">{t(w.sub)}</p>
        </div>
        {#if d.n}
          <ul class="card ich-list">
            {#each rows as r (r.id)}
              <li class="wu-row" data-wuensche-item={r.kind}>
                <ItemMenu name={r.text} verbs={verbs(r)}>
                  <a class="ich-row" href={r.href} data-wuensche-row>
                    <span class="ich-m"><b>{r.text}</b>{#if origin}<small>{t(r.from)}</small>{/if}</span>
                    <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
                  </a>
                </ItemMenu>
              </li>
            {/each}
          </ul>
          {#if d.n > SHOWN && !all[w.key]}<p class="wu-more"><button type="button" class="btn btn-link" onclick={() => (all = { ...all, [w.key]: true })}>{t('Show all {n}', { n: d.n })}</button></p>{/if}
        {:else}
          <Empty size="klein" text={t('Whatever you add to «{word}» shows up here, from every place.', { word: t(w.title) })} action={{ label: t(w.add.label), onclick: () => (sheet = { word: w.key }) }} />
        {/if}
        <!-- «Zu finden in» only where there is more than one place: one place is the word itself -->
        {#if d.homes.length > 1}
          <LinkRow class="wu-homes" data-wuensche-homes={w.key}><span class="ich-help">{t('Lives in')}</span>{#each d.homes as h (h.href)}<a class="btn btn-link" href={h.href}>{t(h.label)}</a>{/each}</LinkRow>
        {/if}
      </section>
    {/snippet}
    {#if zeige}
      {@render word(WORDS.find((x) => x.key === zeige))}
    {:else}
      <Cols min={340} class="wu-cols">
        {#each WORDS as w (w.key)}{@render word(w)}{/each}
      </Cols>
    {/if}
  {/if}
</div>
{#if sheet}
  {@const w = sheet.word ? WORDS.find((x) => x.key === sheet.word) : null}
  <RenameSheet kicker={sheet.row ? t('Dreams and wishes|tab') : t(w.title)} title={sheet.row ? t('Change «{name}»', { name: sheet.row.text }) : t(w.add.label)} value={sheet.row?.text ?? ''} max={120} onsave={save} onclose={() => (sheet = null)} />
{/if}

<style>
  /* the filter: one swipeable row on a phone (not two lines with a lonely chip), wrapped on a computer */
  .wuensche .wu-filter {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: 0 0 var(--sp-3);
  }
  @media (max-width: 899px) {
    .wuensche .wu-filter {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
      margin-inline: calc(-1 * var(--sp-4, 16px));
      padding-inline: var(--sp-4, 16px);
    }
    .wuensche .wu-filter::-webkit-scrollbar {
      display: none;
    }
  }
  .wuensche .wu-filter a {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: var(--sp-1);
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 999px;
    color: var(--ink-2);
    text-decoration: none;
  }
  /* «gewählt ist gefüllt» (Noah 23.11.2026 «2a») */
  .wuensche .wu-filter a[aria-current='page'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
    font-weight: 700;
  }
  /* the three words side by side as far as the width allows (Cols); a single word keeps one column */
  .wuensche :global(.wu-cols) {
    gap: var(--sp-5, 20px) var(--sp-6);
  }
  /* the title and its «New» on one line, the sentence under both */
  .wuensche .wu-h {
    display: block;
  }
  .wuensche .wu-t {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .wuensche .wu-add {
    flex: none;
    gap: 4px;
  }
  /* one row = the link and its ⋯; one line without the origin is a normal row, not a tall one */
  .wuensche .wu-row :global(.im) {
    display: flex;
    width: 100%;
  }
  .wuensche .wu-row :global(.ich-row) {
    flex: 1;
    min-width: 0;
    min-height: var(--row-m);
  }
  .wuensche .wu-more {
    margin: var(--sp-1) 0 0;
  }
  .wuensche .wu-more .btn {
    padding-inline: 0; /* the same left edge as the lines around it */
  }
  .wuensche :global(.wu-homes) {
    margin-top: var(--sp-2);
  }
</style>
