<script>
  /**
   * Papierkram nach Dringlichkeit (Noah «b» 31.12.2026, thread «La-Gloria-Rennplanung live durchklicken»): the paperwork of a
   * race as calm rows in three groups, «Jetzt dran», «Bald» and «Später», the done ones folded away, a line «2 von 8 erledigt»
   * on top. One round tick on the left, the date as words under the name, everything else in the ⋯ of the row
   * (Change, Copy, To my reminders, Delete with Undo). Tap the name to change it, with the date.
   * rows: [{ id, text, done, due?, daysBefore? }] in the stored order; the caller stores the new list in onchange(list).
   * start / since / today: the day of the start, the day the race was put into the app and today (see prep-lib.js paperGroups).
   * remind(row): puts the paper on the to-dos. note(row): an extra text after the date (the nights in a hotel).
   */
  import { Plus, BellPlus, Check, ChevronDown } from '@lucide/svelte';
  import ItemMenu from '../../ui/ItemMenu.svelte';
  import { askDelete, deleteWithUndo } from '../../ui/ask.js';
  import RaceSheet from '../RaceSheet.svelte';
  import { newId } from '../race.js';
  import { paperGroups, paperDue } from '../prep-lib.js';
  import { t, tn, locale } from '../../i18n.svelte.js';

  let { rows = [], start = '', since = '', today = '', onchange, remind, note } = $props();
  let text = $state('');
  let edit = $state(null);
  let showDone = $state(false);

  const g = $derived(paperGroups(rows, { start, since, today }));
  const doneN = $derived(g.done.length);
  const GROUPS = [
    { key: 'now', name: 'Right now|papers' },
    { key: 'soon', name: 'Soon|papers' },
    { key: 'later', name: 'Later|papers' },
  ];
  const day = (d) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) : '');
  // the date in words: the day itself and how far away it is
  function when(r) {
    if (!r.due) return t('no date');
    if (r.done) return t('due {date}', { date: day(r.rawDue || r.due) });
    if (r.shifted) return t('from today');
    if (r.days < 0) return tn(-r.days, 'overdue for {n} day · {date}', 'overdue for {n} days · {date}', { date: day(r.due) });
    if (r.days === 0) return t('due today');
    if (r.days === 1) return t('due tomorrow');
    return tn(r.days, '{date} · in {n} day', '{date} · in {n} days', { date: day(r.due) });
  }

  const setDone = (id, done) => onchange(rows.map((r) => (r.id === id ? { ...r, done } : r)));
  function add(e) {
    e?.preventDefault();
    const tx = text.trim();
    if (!tx) return;
    onchange([...rows, { id: newId('x'), done: false, text: tx }]);
    text = '';
  }
  function save() {
    const tx = String(edit.text ?? '').trim();
    if (!tx) return t('Please write something.');
    onchange(rows.map((r) => (r.id === edit.id ? { ...edit, text: tx } : r)));
  }
  async function remove(r) {
    const answer = await askDelete({ title: t('Delete «{name}»?', { name: r.text }) });
    if (answer !== 'delete') return false;
    const before = rows;
    await deleteWithUndo({ run: () => onchange(rows.filter((x) => x.id !== r.id)), undo: () => onchange(before), text: t('«{name}» deleted.', { name: r.text }), name: r.text });
  }
  function copy(r) {
    const { std, daysBefore, ...rest } = rows.find((x) => x.id === r.id);
    const at = rows.findIndex((x) => x.id === r.id);
    const due = paperDue(rows[at], start);
    const next = [...rows];
    next.splice(at + 1, 0, { ...rest, id: newId('x'), done: false, text: t('{name} (copy)', { name: r.text }), ...(due ? { due } : {}) });
    onchange(next);
  }
  // the row as stored (the grouped row carries the day that counts, the change window must not store it)
  const asStored = (r) => rows.find((x) => x.id === r.id) ?? r;
</script>

{#if rows.length}
  <div class="pp-prog" data-race-papers-progress>
    <span class="pp-count"><b>{t('{done} of {total} done|papers', { done: doneN, total: rows.length })}</b></span>
    <span class="pp-bar" role="presentation"><i style="width: {rows.length ? Math.round((doneN / rows.length) * 100) : 0}%"></i></span>
    {#if g.overdue}<span class="pp-pill pp-bad">{tn(g.overdue, '{n} overdue', '{n} overdue')}</span>{/if}
  </div>
{/if}

<div class="pp" data-race-list="papers">
  {#each GROUPS as grp (grp.key)}
    {#if g[grp.key].length}
      <section class="pp-grp pp-{grp.key}" data-race-papers-group={grp.key}>
        <h3 class="pp-gh"><span>{t(grp.name)}</span><span>{g[grp.key].length}</span></h3>
        {@render list(g[grp.key], false)}
      </section>
    {/if}
  {/each}

  {#if doneN}
    <div class="pp-more">
      <button type="button" class="pp-toggle" aria-expanded={showDone} onclick={() => (showDone = !showDone)} data-race-papers-done-toggle>
        <Check size={16} aria-hidden="true" />{showDone ? t('Hide the done ones') : t('Show done ({n})', { n: doneN })}
        <ChevronDown size={16} aria-hidden="true" class={showDone ? 'pp-up' : ''} />
      </button>
    </div>
    {#if showDone}
      <section class="pp-grp" data-race-papers-group="done">{@render list(g.done, true)}</section>
    {/if}
  {/if}
</div>

{#snippet list(items, isDone)}
  <ul class="pp-list">
    {#each items as r (r.id)}
      <li class="pp-row" class:pp-isdone={isDone}>
        <ItemMenu
          name={r.text}
          verbs={{ rename: () => (edit = { ...asStored(r) }), copy: () => copy(r), remove: () => remove(r) }}
          extra={remind ? [{ key: 'remind', name: t('To my reminders'), explain: t('Puts it on your to-dos with its date'), icon: BellPlus, run: () => remind(r) }] : []}
        >
          <span class="pp-in">
            <label class="pp-chk"><input type="checkbox" checked={!!r.done} aria-label={t('Done: {name}', { name: r.text })} onchange={(e) => setDone(r.id, e.currentTarget.checked)} data-race-paper-done /></label>
            <button type="button" class="pp-main" onclick={() => (edit = { ...asStored(r) })}>
              <b>{r.text}</b>
              <small class:pp-late={!isDone && r.days != null && r.days < 0 && !r.shifted}>{when(r)}{#if note && note(r)}{' '}· {note(r)}{/if}</small>
            </button>
          </span>
        </ItemMenu>
      </li>
    {/each}
  </ul>
{/snippet}

<form class="rc-inline pp-add" onsubmit={add}>
  <input class="inp" bind:value={text} placeholder={t('e.g. Book the train to the start')} aria-label={t('What to do')} maxlength="300" data-race-add="papers" />
  <button type="submit" class="btn" disabled={!text.trim()}><Plus size={16} aria-hidden="true" />{t('Add')}</button>
</form>

{#if edit}
  <RaceSheet title={t('Change {name}', { name: t('Paperwork') })} onsave={save} ondelete={() => remove(edit)} onclose={() => (edit = null)}>
    <label class="rc-lab">{t('What to do')}<input class="inp" bind:value={edit.text} maxlength="300" data-race-edit /></label>
    <label class="rc-lab">{t('Due on')}<input class="inp" type="date" value={paperDue(edit, start)} onchange={(e) => (edit.due = e.currentTarget.value)} /></label>
  </RaceSheet>
{/if}

<style>
  .pp-prog {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 10px;
    margin: 2px 0 6px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .pp-count b {
    color: var(--ink);
    font-weight: 600;
  }
  .pp-bar {
    flex: 1 1 6rem;
    height: 6px;
    overflow: hidden;
    border-radius: var(--r-pill);
    background: var(--line);
  }
  .pp-bar i {
    display: block;
    height: 100%;
    border-radius: var(--r-pill);
    background: var(--ok);
  }
  .pp-pill {
    padding: 2px 10px;
    border-radius: var(--r-pill);
    font-size: var(--fs-small);
    font-weight: 600;
    white-space: nowrap;
  }
  .pp-bad {
    background: var(--bad-soft);
    color: var(--bad);
  }
  .pp-gh {
    display: flex;
    justify-content: space-between;
    margin: 12px 0 0;
    padding-bottom: 2px;
    border-bottom: 1px solid var(--line);
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 700;
  }
  .pp-now .pp-gh {
    color: var(--bad);
  }
  .pp-soon .pp-gh {
    color: var(--warn);
  }
  .pp-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .pp-list > li + li {
    border-top: 1px solid var(--line);
  }
  .pp-row {
    min-height: var(--row-m);
  }
  .pp-row :global(.im) {
    display: flex;
    width: 100%;
    gap: 4px;
  }
  .pp-in {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }
  .pp-chk {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    cursor: pointer;
  }
  .pp-chk input {
    appearance: none;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    margin: 0;
    border: 2px solid var(--line-strong);
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
  }
  .pp-chk input:checked {
    border-color: var(--ok);
    background: var(--ok);
  }
  .pp-chk input:checked::after {
    content: '';
    width: 6px;
    height: 11px;
    margin-top: -2px;
    border: solid var(--paper);
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }
  .pp-chk input:focus-visible {
    outline: 2px solid var(--hi, var(--ink));
    outline-offset: 2px;
  }
  .pp-main {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-width: 0;
    padding: 4px 0;
    border: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .pp-main b {
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .pp-main small {
    color: var(--ink-3);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .pp-main small.pp-late {
    color: var(--bad);
  }
  .pp-isdone .pp-main b {
    color: var(--ink-3);
    font-weight: 500;
    text-decoration: line-through;
  }
  .pp-more {
    margin-top: 8px;
    padding-top: 2px;
    border-top: 1px solid var(--line);
  }
  .pp-toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--ink-3);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .pp-toggle :global(.pp-up) {
    transform: rotate(180deg);
  }
  .pp-add {
    margin-top: 8px;
  }
</style>
