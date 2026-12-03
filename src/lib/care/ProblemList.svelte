<script>
  /**
   * v0.47.1 (Noah): the open problems and repairs of all bikes as ONE flat list, newest on top (they
   * were in each bike's «Due now», ranked by state). Each row keeps a small chip for the bike and for
   * the way to fix it (route: myself, with a guide, bike shop, part needed). The priority is a button
   * in the row (v0.46.1), Done and the other answers as before (••• menu).
   */
  import { Check, ChevronDown, Flag, Wrench, X as XIcon, Pencil, Trash2, Camera, FileText } from '@lucide/svelte';
  import ProblemPhotosSheet from '../bilder/ProblemPhotosSheet.svelte'; // «Bilder in der App» 3a/4a
  import Lightbox from '../ui/Lightbox.svelte';
  import { problemPhotos } from '../photo.js';
  import { drawnOn } from '../draw/ink.js';
  import { DOCS_HASH } from '../docs/client.svelte.js';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import { offerRename } from '../ui/rename.svelte.js';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import Btn from '../ui/Btn.svelte';
  import { explain } from '../ui/explain.js';
  import MoreMenu from './MoreMenu.svelte';
  import { FIXES, stepFor, PRIORITIES, PRIORITY_NAME, isLate } from '../problems.js';
  import { setFix } from '../problemsdb.js';
  import { db } from '../db.js';
  import { t, tn, dateOf } from '../i18n.svelte.js';
  import { similarProblems } from '../werkstatt/werkstatt.js'; // Paket B part 3: «seen before» on an open problem

  // v0.48.0 (Pflege C): filterable adds «Open | All» and «All bikes»; with «All» the solved problems
  // of the last 60 days show faint. Each row says where it came from (Inbox, a debrief, noticed myself).
  // Gesamttest 20.10.2026 B6: above: the ids of problems the page already shows (Velopflege «Due now»).
  // In «Open» they are not listed a second time (one quiet line says where they are); «All» shows every one.
  let { repairs = [], bikes = [], today, onrepair, bikeIdOf = (r) => r.bikeId, filterable = false, above = [] } = $props();
  let show = $state('open');
  let only = $state('');
  const isOpen = (r) => r.status === 'open' || r.status === 'needed';
  const recent = (r) => !r.statusDate || Date.parse(`${today}T00:00:00Z`) - Date.parse(`${r.statusDate}T00:00:00Z`) <= 60 * 864e5;
  const FROM = { 'Quick note': 'Inbox', Problem: 'noticed myself', Care: 'from a replacement', Debrief: 'a debrief' };

  const bikeOf = (r) => bikes.find((b) => b.id === bikeIdOf(r)) ?? null;
  /** Newest first: by the day it was logged, then by its number (made later = higher). */
  const newer = (a, b) => (b.logDate ?? '').localeCompare(a.logDate ?? '') || (Number(b.id) || 0) - (Number(a.id) || 0);
  const all = $derived(filterable && show === 'all');
  const shown = $derived([...repairs].filter((r) => (all ? isOpen(r) || (r.status === 'done' && recent(r)) : isOpen(r)) && (!only || bikeIdOf(r) === only)).sort(newer));
  const list = $derived(all ? shown : shown.filter((r) => !above.includes(r.id)));
  const hidden = $derived(shown.length - list.length);
  const openCount = $derived(repairs.filter(isOpen).length);
  import Seg from '../ui/Seg.svelte';

  let prioOpen = $state(null);
  let prioSaved = $state(null);
  async function setPriority(task, p) {
    prioOpen = null;
    if (task.priority !== p) await db.maintenance.update(task.id, { priority: p });
    prioSaved = { id: task.id, text: t('Priority: {p}', { p: t(PRIORITY_NAME[p]) }) };
  }

  // «Alles selbst bearbeiten» (Noah 19.10.2026): a problem's text can be changed and the problem deleted
  // (was: only Done or «Not needed any more»). Rename: the one rename sheet; delete: ask, then 4 s Undo.
  let renaming = $state(null); // the task
  async function rename(task, text) {
    const was = task.task;
    if (!text || text === was) return;
    await db.maintenance.update(task.id, { task: text });
    offerRename(text, () => db.maintenance.update(task.id, { task: was }));
  }
  async function remove(task) {
    if ((await askDelete({ title: t('Delete the problem "{name}"?', { name: task.task }), text: t('It is gone from the list and from Bike care. You can bring it back for 8 seconds afterwards.') })) !== 'delete') return;
    await deleteWithUndo({
      run: async () => {
        const rec = await db.maintenance.get(task.id);
        await db.maintenance.delete(task.id);
        return rec;
      },
      undo: (rec) => rec && db.maintenance.put(rec),
      text: t('"{name}" deleted.', { name: task.task }),
      name: task.task,
    });
  }
  // «Bilder in der App» (Noah 20.10.2026 «3a 4a»): a problem's photos small in the row, big on a tap;
  // «Photos and PDF» adds, cuts or takes away photos and makes one PDF of them.
  let photosOf = $state(null); // the task whose photos are edited
  let big = $state(null); // { id, list, start }
  const bigOf = (task, pics, start) => ({ id: task.id, start, list: pics.map((p, i) => ({ src: p, inks: task.inks, name: task.task, sub: t('Photo {n}', { n: i + 1 }) })) });
  // Paket NE 1146 (Noah 20.10.2026 «1b»): draw on a problem's photo in the big view
  async function drawnPhoto(cur, { old, src, ink }) {
    const task = await db.maintenance.get(big.id);
    if (!task) return;
    const out = drawnOn(problemPhotos(task), task.inks, old, src, ink);
    await db.maintenance.update(task.id, { photos: out.list, photo: out.list[0] ?? null, inks: out.inks, docId: null });
    big = bigOf({ ...task, inks: out.inks }, out.list, out.list.indexOf(src));
  }
  const editActions = (task) => [
    { name: problemPhotos(task).length ? t('Photos and PDF') : t('Add photos'), explain: t('Photos of the problem: add, cut, as PDF'), icon: Camera, run: () => (photosOf = task) },
    { name: t('Rename'), explain: t('Change the text of the problem'), icon: Pencil, run: () => (renaming = task) },
    { name: t('Delete'), explain: t('Remove the problem for good'), icon: Trash2, run: () => remove(task) },
  ];
</script>

{#if list.length || (filterable && repairs.length)}
  <section class="problems" class:filterable aria-labelledby="problems-h">
    <div class="phead">
      <!-- Impeccable (18.10.2026, Velopflege): in the overview the title reads like the other titles there, not in capitals -->
      <h2 id="problems-h" class="zlabel" class:vt={filterable}>{t('Problems')} <span class="pill act num">{openCount}</span></h2>
      {#if filterable}
        <div class="pf">
          <Seg small full={false} label={t('Show problems')} value={show} onchange={(v) => (show = v)} options={[{ key: 'open', name: t('Open|problems') }, { key: 'all', name: t('All|problems') }]} />
          {#if bikes.length > 1}<select class="sel mini" aria-label={t('Bike')} bind:value={only}><option value="">{t('All bikes')}</option>{#each bikes as b (b.id)}<option value={b.id}>{b.name}</option>{/each}</select>{/if}
        </div>
      {/if}
    </div>
    {#if hidden}<p class="none" data-above>{tn(hidden, '{n} more is above under «Due now».', '{n} more are above under «Due now».')}</p>{:else if !list.length}<p class="none">{t('No open problem.')}</p>{/if}
    <ul class="plist" aria-label={t('Problems, newest first')}>
      {#each list as task (task.id)}
        {@const bike = bikeOf(task)}
        {@const late = task.status === 'needed' || isLate(task, today)}
        <li class="prob" class:solved={!isOpen(task)} data-repair-id={task.id}>
          <div class="main">
            <b class="rn">{task.task}</b>
            <span class="meta">
              {#if bike}<i class="nbadge">{bike.name}</i>{/if}
              <i class="nbadge route">{t(FIXES[task.fix ?? 'self'])}</i>
              {#if late}<i class="nbadge"><span class="udot warn" aria-hidden="true"></span>{t('work needed|part')}</i>{/if}
              <span class="when">{dateOf(task.logDate)}{FROM[task.source] ? ` · ${t('from: {where}', { where: t(FROM[task.source]) })}` : ''}</span>
              {#if !isOpen(task)}<i class="pill ok">{t('solved')}</i>{/if}
            </span>
            {#if problemPhotos(task).length || task.docId}
              {@const pics = problemPhotos(task)}
              <span class="pics" data-problem-photos>
                {#each pics.slice(0, 4) as src, n (n)}<button type="button" class="pth" aria-label={t('Open photo {n} of {name}', { n: n + 1, name: task.task })} onclick={() => (big = bigOf(task, pics, n))}><img src={src} alt="" loading="lazy" /></button>{/each}
                {#if pics.length > 4}<span class="more">+{pics.length - 4}</span>{/if}
                {#if task.docId}<a class="pdf" href={`${DOCS_HASH}/${encodeURIComponent(task.docId)}`}><FileText size={14} aria-hidden="true" />PDF</a>{/if}
              </span>
            {/if}
            {#if stepFor(task) || task.note}<span class="sub">{[stepFor(task) ? t(stepFor(task)) : '', task.note].filter(Boolean).join(' · ')}</span>{/if}
            {#if isOpen(task)}{@const seen = similarProblems(task, repairs, bikeIdOf)[0]}{#if seen}<span class="sub seen" data-similar>{t('Like «{name}», solved {date}', { name: seen.task.task, date: dateOf(seen.task.statusDate ?? seen.task.logDate) })}{seen.task.note ? ` · ${seen.task.note}` : ''}{seen.task.fix ? ` · ${t(FIXES[seen.task.fix] ?? '')}` : ''}</span>{/if}{/if}
            <span class="sub">
              <button type="button" class="prio" class:hi={task.priority === 'high'} aria-expanded={prioOpen === task.id} aria-controls="prio-{task.id}" onclick={() => ((prioOpen = prioOpen === task.id ? null : task.id), (prioSaved = null))}>{t('Priority: {p}', { p: t(PRIORITY_NAME[task.priority] ?? 'Medium') })}<ChevronDown size={14} aria-hidden="true" /></button>{#if task.dueDate}{' · '}{t('by {date}', { date: dateOf(task.dueDate) })}{:else if task.beforeRide}{' · '}{t('Before the next ride')}{/if}
            </span>
          </div>
          {#if isOpen(task)}<span class="acts rowacts">
            <!-- v0.117.0 «Knöpfe neu» (N1/N2): Done, the other answers behind «…», each with its explanation -->
            <Btn icon={Check} label={t('Done|task')} explain={explain('Done|task')} sub={task.task} class="sm" onclick={() => onrepair(task, 'done')} />
            <MoreMenu label={task.task} actions={[
              { name: t('Done|task'), explain: explain('Done|task'), icon: Check, run: () => onrepair(task, 'done'), current: true },
              ...PRIORITIES.filter((p) => p !== task.priority).map((p) => ({ name: t('Priority: {p}', { p: t(PRIORITY_NAME[p]) }), explain: explain('Priority|task'), icon: Flag, run: () => setPriority(task, p) })),
              ...Object.keys(FIXES).filter((f) => f !== (task.fix ?? '')).map((f) => ({ name: t('Fix: {how}', { how: t(FIXES[f]) }), explain: t('Who fixes it and how'), icon: Wrench, run: () => setFix(task, f, bike) })),
              { name: t('Work needed'), explain: explain('Work needed'), icon: Wrench, run: () => onrepair(task, 'needed') }, { name: t('Not needed any more'), explain: t('Close the problem, nothing to do'), icon: XIcon, run: () => onrepair(task, 'gone') }, ...editActions(task)]} />
          </span>{:else}<span class="acts rowacts"><MoreMenu label={task.task} actions={editActions(task)} /></span>{/if}
          {#if prioOpen === task.id}
            <div class="extra" id="prio-{task.id}">
              <span class="seg" role="group" aria-label={t('Priority: {task}|repair', { task: task.task })}>
                {#each PRIORITIES as p (p)}<button type="button" aria-pressed={(task.priority ?? 'medium') === p} onclick={() => setPriority(task, p)}>{t(PRIORITY_NAME[p])}</button>{/each}
              </span>
            </div>
          {:else if prioSaved?.id === task.id}
            <p class="extra saved-prio" role="status"><Check size={14} class="ic-in" aria-hidden="true" /> {prioSaved.text}</p>
          {/if}
        </li>
      {/each}
    </ul>
  </section>
{/if}
{#if photosOf}
  <ProblemPhotosSheet task={photosOf} bikeName={bikeOf(photosOf)?.name ?? ''} onclose={() => (photosOf = null)} />
{/if}
{#if big}
  <Lightbox list={big.list} start={big.start} onclose={() => (big = null)} ondraw={drawnPhoto} />
{/if}
{#if renaming}
  <RenameSheet kicker={t('Problems')} title={t('Rename problem')} value={renaming.task} onsave={(name) => rename(renaming, name)} onclose={() => (renaming = null)} />
{/if}

<style>
  .phead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
  }
  .phead .zlabel {
    flex: 1 1 auto;
  }
  .phead .zlabel.vt {
    margin: 0 2px 10px;
    color: var(--ink);
    font: 600 var(--fs-sub) / 1.25 var(--font-body);
    letter-spacing: 0;
    text-transform: none;
  }
  .phead .zlabel.vt::after {
    display: none;
  }
  .pf {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .pf {
    min-width: 0;
    max-width: 100%;
  }
  .pf .sel {
    width: auto;
    max-width: 100%;
  }
  .none {
    margin: 8px 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* «Bilder in der App»: the problem's photos as small quiet squares */
  .pics {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 4px 0 2px;
  }
  .pth {
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 8px;
    overflow: hidden;
    background: var(--paper-2);
    cursor: zoom-in;
  }
  .pth img {
    display: block;
    width: 44px;
    height: 44px;
    object-fit: cover;
  }
  .pics .more {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .pics .pdf {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0 6px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .prob.solved {
    opacity: 0.6;
  }
  .filterable {
    padding: 14px 16px;
    background: var(--paper);
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
  }
  .problems {
    margin: 0 0 18px;
  }
  .plist {
    list-style: none;
    margin: 0;
    padding: 0;
    border-top: 1px solid var(--line);
  }
  .prob {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 6px 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--line);
  }
  .main {
    flex: 1 1 220px;
    min-width: 0;
    display: grid;
    gap: 4px;
  }
  .rn {
    font-weight: 500;
    font-size: var(--fs-body);
    color: var(--ink);
    overflow-wrap: break-word;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 6px;
  }
  .meta i {
    font-style: normal;
  }
  /* the bike's name is the person's own text: it breaks in its badge instead of widening the page */
  .meta .nbadge {
    max-width: 100%;
    white-space: normal;
    overflow-wrap: break-word;
  }
  .when,
  .sub {
    font-size: var(--fs-small);
    color: var(--ink-3);
    overflow-wrap: break-word;
  }
  .acts {
    align-self: center;
  }
  .acts :global(.btn.sm) {
    min-height: var(--tap);
  }
  .prio {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    color: var(--accent);
    font-weight: 500;
    cursor: pointer;
  }
  .prio:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .prio.hi {
    color: var(--ink);
    font-weight: 600;
  }
  .extra {
    flex-basis: 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }
  .saved-prio {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .seg {
    display: inline-flex;
    border: 1.5px solid var(--line-strong);
    border-radius: 8px;
    overflow: hidden;
  }
  .seg button {
    min-height: var(--tap);
    padding: 4px 12px;
    border: 0;
    background: var(--paper);
    font-family: var(--font-body);
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink);
    cursor: pointer;
  }
  .seg button + button {
    border-left: 1px solid var(--line);
  }
  .seg button[aria-pressed='true'] {
    background: var(--hi);
    color: var(--hi-ink);
  }
</style>
