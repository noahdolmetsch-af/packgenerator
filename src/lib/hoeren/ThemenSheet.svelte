<script>
  /**
   * «Hören» › Themen und Sendungen (Noah 05.12.2026, «1b»): one window to add, rename and delete topics («Regale»), to set their search words,
   * language and words to leave out, to add shows of your own, and to switch the line «Heute hören» on Heute off. A topic holds only
   * words and the numbers of shows, no content: deleting it never loses anything but the list, and the page offers Undo. Names you type never go through t().
   * st: the stored state (hoeren.js); onsave(next, text): saves it and offers Undo with `text`; onclose.
   * Head and foot stay, only the middle scrolls (docs/regeln.md Block 1 «Nie abgeschnitten»).
   */
  import { X, ChevronLeft, ChevronRight, Plus, Trash2, Search, RefreshCw, Sparkles } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';
  import { searchShows } from './api.js';
  import { wordsOf, suggestedTopics, topicRound, topicFrom } from './hoeren.js';
  import '../bikes/velo-dlg.css';

  let { st, onsave, onclose } = $props();

  let dialog;
  let view = $state(''); // '' = the list of topics, else the id of a topic
  let newName = $state('');
  let term = $state('');
  let found = $state.raw([]);
  let searching = $state(false);
  let failed = $state(false);
  let round = $state(0); // «Other topics»: which round of suggested topics
  let sugLimit = $state(0); // «Suggest shows»: how many hits are asked for (0 = not asked yet)
  const offered = $derived(topicRound(suggestedTopics(st), round, 5));

  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const shelf = $derived(st.shelves.find((s) => s.id === view) ?? null);
  const change = (shelves, text) => onsave({ ...st, shelves }, text);
  const put = (id, fn) => st.shelves.map((s) => (s.id === id ? fn(s) : s));

  function addSuggested(x) {
    const next = topicFrom(x, t);
    change([...st.shelves, next], t('Topic «{name}» added.', { name: next.name }));
  }
  /** «Suggest shows»: the shows that fit the search words of this topic; every press asks for more of them. */
  async function suggest() {
    searching = true;
    failed = false;
    sugLimit = sugLimit ? sugLimit + 12 : 8;
    try {
      const seen = new Set();
      const all = [];
      for (const [i, w] of shelf.terms.slice(0, 3).entries()) {
        if (i) await new Promise((r) => setTimeout(r, 350));
        for (const f of await searchShows(w, fetch, sugLimit)) if (!seen.has(f.id)) (seen.add(f.id), all.push(f));
      }
      found = all;
    } catch {
      found = [];
      failed = true;
    } finally {
      searching = false;
    }
  }
  function addShelf() {
    const name = newName.trim();
    if (!name) return;
    const id = `own-${Date.now().toString(36)}`;
    change([...st.shelves, { id, name, terms: [name], lang: 'both', block: [], genres: [], shows: [] }], t('Topic «{name}» added.', { name }));
    newName = '';
    view = id;
  }
  function rename(e) {
    const name = e.currentTarget.value.trim();
    if (!shelf || !name || name === shelf.name) return;
    change(put(shelf.id, (s) => ({ ...s, name })), t('Renamed to «{name}».', { name }));
  }
  function setWords(key) {
    return (e) => {
      const w = wordsOf(e.currentTarget.value);
      e.currentTarget.value = w.join(', ');
      if (!shelf || w.join('|') === shelf[key].join('|')) return;
      change(put(shelf.id, (s) => ({ ...s, [key]: w })), key === 'terms' ? t('Search words changed.') : t('Words to leave out changed.'));
    };
  }
  const setLang = (e) => change(put(shelf.id, (s) => ({ ...s, lang: e.currentTarget.value })), t('Language changed.'));
  function dropShelf() {
    const s = shelf;
    change(st.shelves.filter((x) => x.id !== s.id), t('Topic «{name}» deleted.', { name: s.name }));
    view = '';
  }
  function dropShow(show) {
    change(put(shelf.id, (s) => ({ ...s, shows: s.shows.filter((x) => x.id !== show.id) })), t('«{name}» removed from «{shelf}».', { name: show.name, shelf: shelf.name }));
  }
  function addShow(show) {
    if (shelf.shows.some((x) => x.id === show.id)) return;
    change(put(shelf.id, (s) => ({ ...s, shows: [...s.shows, { id: show.id, name: show.name }] })), t('«{name}» added to «{shelf}».', { name: show.name, shelf: shelf.name }));
  }
  async function search(e) {
    e?.preventDefault();
    searching = true;
    failed = false;
    try {
      found = await searchShows(term);
    } catch {
      found = [];
      failed = true;
    } finally {
      searching = false;
    }
  }
  const back = () => ((view = ''), (found = []), (term = ''), (failed = false), (sugLimit = 0));
</script>

<dialog class="sheet vdlg ths" bind:this={dialog} use:backClose {onclose} aria-labelledby="ths-h" data-themen-sheet>
  <div class="vd-head">
    <div class="vd-t">
      {#if shelf}<button type="button" class="back" onclick={back}><ChevronLeft size={20} aria-hidden="true" />{t('All topics')}</button>{/if}
      <h2 id="ths-h">{shelf ? shelf.name : t('Topics and shows')}</h2>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if !shelf}
    <p class="hint">{t('Every topic has search words. The page shows new episodes about them, and from the shows you add.')}</p>
    <ul class="list">
      {#each st.shelves as s (s.id)}
        <li><button type="button" class="row" onclick={() => (view = s.id)}><span class="m"><b>{s.name}</b><small>{s.terms.join(', ') || t('No search words')}</small></span><ChevronRight size={20} aria-hidden="true" /></button></li>
      {/each}
    </ul>
    <form class="add" onsubmit={(e) => (e.preventDefault(), addShelf())}>
      <label class="flbl" for="ths-new">{t('New topic')}</label>
      <div class="inline">
        <input id="ths-new" class="inp" type="text" bind:value={newName} maxlength="60" placeholder={t('e.g. Mountains')} autocomplete="off" />
        <button type="submit" class="btn" disabled={!newName.trim()}><Plus size={16} aria-hidden="true" />{t('Add|button')}</button>
      </div>
    </form>
    {#if offered.length}
      <h3 class="sub">{t('More topics to add')}</h3>
      <ul class="list" data-themen-suggested>
        {#each offered as x (x.id)}
          <li class="show"><span class="m"><b>{t(x.name)}</b><small>{x.terms.join(', ')}</small></span><button type="button" class="btn" onclick={() => addSuggested(x)}><Plus size={16} aria-hidden="true" />{t('Add|button')}</button></li>
        {/each}
      </ul>
      {#if suggestedTopics(st).length > 5}<button type="button" class="btn" onclick={() => (round += 1)} data-themen-other><RefreshCw size={16} aria-hidden="true" />{t('Other topics')}</button>{/if}
    {/if}
    <label class="opt" data-hoeren-off><input type="checkbox" checked={!st.off} onchange={(e) => onsave({ ...st, off: !e.currentTarget.checked }, '')} /><span><b>{t('Show «Listen today» on Today')}</b><small>{t('One calm line with a suggestion. You can switch it off any time.')}</small></span></label>
  {:else}
    <label class="flbl" for="ths-name">{t('Name')}</label>
    <input id="ths-name" class="inp" type="text" value={shelf.name} maxlength="60" onchange={rename} autocomplete="off" />

    <label class="flbl" for="ths-terms">{t('Search words')}</label>
    <input id="ths-terms" class="inp" type="text" value={shelf.terms.join(', ')} maxlength="200" onchange={setWords('terms')} placeholder={t('Words, separated by commas')} autocomplete="off" data-themen-terms />
    <div class="two">
      <div>
        <label class="flbl" for="ths-lang">{t('Language')}</label>
        <select id="ths-lang" class="inp" value={shelf.lang} onchange={setLang}>
          <option value="de">{t('German|language')}</option>
          <option value="en">{t('English|language')}</option>
          <option value="both">{t('German and English|language')}</option>
        </select>
      </div>
      <div class="grow">
        <label class="flbl" for="ths-block">{t('Leave out')}</label>
        <input id="ths-block" class="inp" type="text" value={shelf.block.join(', ')} maxlength="200" onchange={setWords('block')} placeholder={t('e.g. Golf, Baby')} autocomplete="off" data-themen-block />
      </div>
    </div>

    <h3 class="sub">{t('Your own shows')}</h3>
    <p class="hint">{t('Optional. The newest episodes of these shows are shown in addition.')}</p>
    {#if shelf.shows.length}
      <ul class="list">
        {#each shelf.shows as x (x.id)}
          <li class="show"><span class="m"><b>{x.name}</b></span><button type="button" class="ib" aria-label={t('Remove «{name}»', { name: x.name })} onclick={() => dropShow(x)}><X size={20} aria-hidden="true" /></button></li>
        {/each}
      </ul>
    {:else}
      <p class="hint">{t('No show of your own yet. Search one below.')}</p>
    {/if}

    <button type="button" class="btn sug" onclick={suggest} disabled={searching || !shelf.terms.length} data-themen-suggest><Sparkles size={16} aria-hidden="true" />{sugLimit ? t('Other shows') : t('Suggest shows for these words')}</button>
    <form class="add" onsubmit={search}>
      <label class="flbl" for="ths-q">{t('Find a show')}</label>
      <div class="inline">
        <input id="ths-q" class="inp" type="search" bind:value={term} placeholder={t('Name or topic')} autocomplete="off" />
        <button type="submit" class="btn" disabled={searching || term.trim().length < 2}><Search size={16} aria-hidden="true" />{t('Search|button')}</button>
      </div>
    </form>
    {#if failed}<p class="hint" role="alert">{t('The search did not work. Check the connection and try again.')}</p>{/if}
    {#if found.length}
      <ul class="list">
        {#each found as f (f.id)}
          <li class="show"><span class="m"><b>{f.name}</b>{#if f.maker}<small>{f.maker}</small>{/if}</span>
            {#if shelf.shows.some((x) => x.id === f.id)}<span class="hint">{t('Added|show')}</span>{:else}<button type="button" class="btn" onclick={() => addShow(f)}><Plus size={16} aria-hidden="true" />{t('Add|button')}</button>{/if}</li>
        {/each}
      </ul>
    {/if}
  {/if}

  <div class="vd-foot">
    {#if shelf}<button type="button" class="btn del" onclick={dropShelf} data-themen-delete><Trash2 size={16} aria-hidden="true" />{t('Delete topic')}</button>{/if}
    <button type="button" class="btn hi" onclick={() => dialog.close()}>{t('Done|button')}</button>
  </div>
</dialog>

<style>
  .ths { width: min(480px, calc(100vw - 24px)); }
  .back { display: inline-flex; align-items: center; gap: 2px; margin: 0 0 4px -6px; padding: 4px 8px 4px 2px; border: 0; background: none; color: var(--ink-2); font: inherit; font-size: var(--fs-small); cursor: pointer; }
  h2 { margin: 0; font-size: var(--fs-section); font-weight: 700; overflow-wrap: break-word; }
  .sub { margin: 16px 0 6px; font-size: var(--fs-body); font-weight: 700; }
  .hint { margin: 8px 0; color: var(--ink-2); font-size: var(--fs-small); }
  .list { margin: 8px 0; padding: 0; list-style: none; display: grid; gap: 6px; }
  .row, .show { display: flex; align-items: center; gap: 10px; width: 100%; min-height: var(--row); padding: 6px 12px; border: 1px solid var(--line); border-radius: var(--r-ctl); background: var(--paper); color: var(--ink); font: inherit; text-align: left; }
  .row { cursor: pointer; }
  .m { display: grid; flex: 1; min-width: 0; }
  .m b { font-weight: 600; overflow-wrap: break-word; }
  .m small { color: var(--ink-2); font-size: var(--fs-small); }
  .ib { flex: none; display: grid; place-items: center; width: var(--tap-sq); height: var(--tap-sq); border: 0; border-radius: var(--r-ctl); background: none; color: var(--ink-2); cursor: pointer; }
  .add { margin: 14px 0 0; }
  .sug { margin: 10px 0 0; }
  .two { display: flex; gap: 8px; margin: 10px 0 0; }
  .two .grow { flex: 1; min-width: 0; }
  select.inp { min-width: 9em; }
  .flbl { display: block; margin: 0 0 4px; font-size: var(--fs-small); font-weight: 600; color: var(--ink-2); }
  .inline { display: flex; gap: 8px; }
  .inline .inp { flex: 1; min-width: 0; }
  .opt { display: flex; align-items: flex-start; gap: 12px; margin: 16px 0 0; cursor: pointer; }
  .opt input { width: 20px; height: 20px; margin: 2px 0 0; accent-color: var(--ink); }
  .opt span { display: grid; }
  .opt small { color: var(--ink-2); font-size: var(--fs-small); }
  .del { color: var(--bad); margin-right: auto; }
  .vd-foot { display: flex; align-items: center; gap: 8px; justify-content: flex-end; }
</style>
