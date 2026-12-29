<script>
  /**
   * v0.51.0 «Im Flow»: edit an activity, everything in the frontend (mockup ImFlow-Bearbeiten-Phone):
   * name, symbol, ring, the goal (count × rolling window, sub-goals like Yoga Studio + Zuhause), how
   * much one tap counts, the minimum duration, the season (tap a month to move it between summer and
   * winter; a season without a goal rests) and «zählt auch» (commute, bike trips, another activity).
   * A new activity is the same form, empty. Pause keeps the history. Delete (Noah 20.10.2026 «2a 3a») asks in
   * the app's window: «Keep the history» (flowdb removeAct keep) or «Delete with history», then «Undo».
   */
  import { ChevronDown, Minus, Plus, Check, Sun, Snowflake, Trash2, X, Pencil, Merge } from '@lucide/svelte';
  import Crumb from './kit/Crumb.svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import { offerRename, offerDone } from '../ui/rename.svelte.js';
  import Seg from '../ui/Seg.svelte';
  import ActIcon, { ACT_ICONS, ACT_ICON_NAMES } from './ActIcon.svelte';
  import { db } from '../db.js';
  import { saveAct, removeAct, undoAct } from '../flowdb.js';
  import { mergeActs, undoMerge, mergeCounts } from './zusammen.js';
  import MergeSheet from './MergeSheet.svelte';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { normAct, blankAct, actState, toggleMonth, halfOf, WINDOWS, SUMMER } from '../flow.js';
  import { actName, goalName } from './ui.svelte.js';
  import { liveQuery } from 'dexie';
  import { GROUPS_KEY } from './sportgroups.js';
  import { SPORT_TEMPLATES, applyTemplate } from './sporttemplates.js';
  import { artOptions, artOf } from './arten.js';
  import { goalHint } from './goalhint.js';
  import { actGoalText, goalsText, oneGoal } from './words.js';
  import { DEFAULT_MIN, CHOICES, ONLY, usualFor, standardFor, standardOnly, readUsual, saveUsual, restoreUsual } from './usualmin.js';
  import { t, tn, locale, lang } from '../i18n.svelte.js';

  // back: where «Save» and the back link lead («Aktiv neu»: the sport's page when opened there, else «Meine Sportarten»)
  let { id, acts = [], log = [], today, tripDays = [], back = '', group = '' } = $props();
  const isNew = $derived(id === 'new');
  const orig = $derived(isNew ? null : (acts.find((a) => a.id === id) ?? null));
  let a = $state(null);
  let loadedFor = null;
  $effect(() => {
    if (loadedFor === id) return;
    if (!isNew && !orig) return;
    loadedFor = id;
    a = structuredClone($state.snapshot(isNew ? { ...blankAct(acts.length), ...(group ? { group } : {}) } : normAct(orig)));
    name = isNew ? '' : actName(orig);
    half = a.season ? (halfOf(a, today) ?? 'summer') : 'summer';
    minOwn = [0, 15, 30].includes(a.minMin) ? '' : String(a.minMin);
    usualKey = 'std';
    usualOwn = '';
    if (!isNew) loadUsual(id);
  });
  /* «Übliche Dauer» (Noah 21.11.2026 «2b»): what one session of this sport usually takes; the setting sport.usualMin (backup) */
  let usualKey = $state('std');
  let usualOwn = $state('');
  async function loadUsual(actId) {
    const u = usualFor(await readUsual(db), actId, a);
    if (loadedFor !== actId) return;
    usualKey = u.only ? (u.own ? 'only' : 'std') : !u.own || u.min === u.std ? 'std' : CHOICES.includes(u.min) ? u.min : 'own';
    usualOwn = usualKey === 'own' ? String(u.min) : '';
  }
  const usualMin = $derived(usualKey === 'std' ? 0 : usualKey === 'only' ? ONLY : usualKey === 'own' ? Math.max(0, Math.round(Number(usualOwn) || 0)) : usualKey);
  /* the standard of this sport: Noah's list by its name (Eishockey 120, Sauna 12 …), else 60 */
  const stdMin = $derived(standardFor({ id: a?.id, name: name || a?.name, nameDe: a?.nameDe }) || DEFAULT_MIN);
  /* «Nur abhaken» (Noah 30.11.2026): no minutes are assumed; the standard of cold water */
  const stdOnly = $derived(standardOnly({ id: a?.id, name: name || a?.name, nameDe: a?.nameDe }));
  const USUAL_OPTS = $derived([
    { key: 'std', name: stdOnly ? t('Standard: tick only') : t('Standard {n} min', { n: stdMin }) },
    ...(stdOnly ? [] : [{ key: 'only', name: t('Tick only') }]),
    ...CHOICES.filter((m) => m !== stdMin).map((m) => ({ key: m, name: t('{n} min', { n: m }) })),
    { key: 'own', name: t('own|duration') },
  ]);
  /* «Meine Sportarten» 4b: the group of the sport (own groups of the page «Meine Sportarten»), chosen here too */
  const grpQ = liveQuery(() => db.settings.get(GROUPS_KEY));
  const groups = $derived($grpQ?.value ?? []);
  const setGroup = (k) => {
    if (k === 'none') delete a.group;
    else a.group = k;
  };
  let name = $state('');
  let half = $state('summer');
  let minOwn = $state('');
  let moreCounts = $state(false);
  let err = $state('');

  const RING_OPTS = [
    { key: 'move', name: t('Move|ring') },
    { key: 'mind', name: t('Mindful|ring') },
    { key: 'rest', name: t('Recovery|ring') },
    { key: 'everyday', name: t('Everyday|ring') },
  ];
  const WIN_NAME = (d) => (d === 1 ? t('Day|window') : d === 7 ? t('Week|window') : t('{n} days', { n: d }));
  // the goals the form edits: all year, or the chosen half of the season
  const goals = $derived(a ? (a.season && half === 'winter' ? a.season.winter : a.goals) : []);
  const setGoals = (list) => {
    if (a.season && half === 'winter') a.season.winter = list;
    else a.goals = list;
  };
  const upd = (i, patch) => setGoals(goals.map((q, j) => (j === i ? { ...q, ...patch } : q)));
  function addSub() {
    const base = goals.length ? goals : [];
    setGoals([...base, { id: `g${Date.now().toString(36)}`, label: '', count: 1, days: base[0]?.days ?? 7 }]);
  }
  const removeSub = (i) => setGoals(goals.filter((_, j) => j !== i));
  function seasonOn(on) {
    a.season = on ? { summer: [...SUMMER], winter: structuredClone($state.snapshot(a.goals)) } : null;
    half = on ? (halfOf(a, today) ?? 'summer') : 'summer';
  }
  const MONTHS = $derived(Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2026, i, 1)).toLocaleDateString(locale(), { month: 'short', timeZone: 'UTC' })));
  const MONTHS_LONG = $derived(Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2026, i, 1)).toLocaleDateString(locale(), { month: 'long', timeZone: 'UTC' })));
  const nowMonth = Number(today.slice(5, 7));
  /** «April – October» for a run of months (wrapping over the new year), else a list. */
  function monthsText(ms) {
    if (!ms.length) return t('none|months');
    if (ms.length === 12) return t('all year');
    const set = new Set(ms);
    const starts = ms.filter((m) => !set.has(m === 1 ? 12 : m - 1));
    if (starts.length === 1) {
      let end = starts[0];
      while (set.has(end === 12 ? 1 : end + 1)) end = end === 12 ? 1 : end + 1;
      return `${MONTHS_LONG[starts[0] - 1]} – ${MONTHS_LONG[end - 1]}`;
    }
    return ms.map((m) => MONTHS[m - 1]).join(', ');
  }
  const winter = $derived(a?.season ? Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => !a.season.summer.includes(m)) : []);
  const others = $derived(acts.filter((x) => x.id !== a?.id && x.ring === a?.ring));
  const toggleCount = (k) => (a.counts = a.counts.includes(k) ? a.counts.filter((x) => x !== k) : [...a.counts, k]);
  const st = $derived(a && !isNew ? actState(normAct({ ...a }), log, today, tripDays) : null);
  const minKey = $derived(a ? ([0, 15, 30].includes(a.minMin) && !minOwn ? a.minMin : 'own') : 0);

  /* «Meine Sportarten» 5a: a template fills the empty form (name, symbol, ring, goal); the person changes everything */
  let tplKey = $state('');
  function pickTemplate(tpl) {
    const prev = SPORT_TEMPLATES.find((x) => x.key === tplKey);
    const keep = name.trim() && (!prev || name.trim() !== t(prev.name));
    a = structuredClone(applyTemplate($state.snapshot(a), tpl, name.trim() && keep ? name.trim() : t(tpl.name)));
    if (!keep) name = t(tpl.name);
    minOwn = [0, 15, 30].includes(a.minMin) ? '' : String(a.minMin);
    half = 'summer';
    tplKey = tpl.key;
    err = '';
  }

  /* «Meine Sportarten» 5a: a goal suggestion from the own last 4 weeks, never by itself, can be switched off */
  const HINT_OFF = 'flow.goalHintOff';
  const offQ = liveQuery(() => db.settings.get(HINT_OFF));
  const hintOff = $derived($offQ?.value === true);
  const hint = $derived(a && !isNew && !hintOff ? goalHint(normAct($state.snapshot(orig ?? a)), log, today, tripDays) : null);
  const hintOpen = $derived(!!hint && a?.goals?.length === 1 && a.goals[0].count === hint.now && a.goals[0].days === 7);
  const takeHint = () => (a.goals = [{ ...a.goals[0], count: hint.count }]);
  const hintNever = () => db.settings.put({ key: HINT_OFF, value: true });

  async function save() {
    const nm = name.trim();
    if (!nm) {
      err = t('Give the activity a name.');
      document.getElementById('ed-name')?.focus();
      return;
    }
    const out = $state.snapshot(a);
    if (orig && nm === actName(orig)) {
      out.name = orig.name;
      if (orig.nameDe) out.nameDe = orig.nameDe;
      else delete out.nameDe; // renamed in the sheet meanwhile (v0.72.0)
    } else {
      out.name = nm;
      delete out.nameDe;
    }
    if (minKey === 'own') out.minMin = Math.max(0, Math.round(Number(minOwn) || 0));
    const before = orig ? $state.snapshot(orig) : null;
    await saveAct(db, out);
    const usualBefore = await saveUsual(db, out.id, usualMin);
    location.hash = back || '#/flow/sports';
    // Noah «a» 29.12.2026: «Save» always says so, with Undo (before: only the page changed, on some phones not even that)
    offerDone(
      isNew ? t('«{name}» added.', { name: nm }) : t('«{name}» saved.', { name: nm }),
      async () => {
        if (before) await saveAct(db, before);
        else await removeAct(db, out.id, { keep: (await db.flowLog.where('actId').equals(out.id).count()) > 0 });
        await restoreUsual(db, usualBefore);
      },
    );
  }
  /*
   * v0.72.0 «Feinschliff» (Umbenennen 1a, 4a): an activity is renamed with the pencil at its title in
   * the one rename sheet, saved at once (before: the field at the top, «Save» one and a half screens
   * further down). Symbol, ring and goal stay as they are.
   */
  let renaming = $state(false);
  async function rename(nm) {
    const live = acts.find((x) => x.id === a.id) ?? orig;
    const before = { name: live.name, nameDe: live.nameDe };
    const next = { ...$state.snapshot(live), name: nm };
    delete next.nameDe;
    await saveAct(db, next);
    name = nm;
    a.name = nm;
    delete a.nameDe;
    offerRename(nm, async () => {
      const back = { ...$state.snapshot(acts.find((x) => x.id === next.id) ?? next), name: before.name };
      if (before.nameDe) back.nameDe = before.nameDe;
      await saveAct(db, back);
      if (loadedFor === next.id && a) {
        a.name = back.name;
        if (back.nameDe) a.nameDe = back.nameDe;
        name = actName(back);
      }
    });
  }
  async function pause() {
    await saveAct(db, { ...$state.snapshot(a), name: orig.name, paused: !orig.paused });
    location.hash = '#/flow/sports';
  }
  /* «Zusammenlegen» (Noah 21.11.2026, S8): this sport goes into another one, with Undo */
  let merging = $state(null); // { counts } while the window is open
  async function openMerge() {
    merging = { counts: await mergeCounts(db, a.id) };
  }
  async function doMerge(intoId) {
    const from = orig;
    const into = acts.find((x) => x.id === intoId);
    merging = null;
    const saved = await mergeActs(db, from.id, intoId);
    if (!saved) return;
    location.hash = '#/flow/sports';
    offerDone(t('«{name}» merged into «{into}».', { name: actName(from), into: into ? actName(into) : '' }), () => undoMerge(db, saved));
  }
  async function remove() {
    const nm = actName(orig);
    const counts = acts.length > 1 ? await mergeCounts(db, a.id) : null; // «Wohin gehen die Haken?» (Noah «2a» 10.12.2026): only with ticks and another sport
    const canMove = !!counts?.log;
    const answer = await askDelete({
      title: t('Delete «{name}»?', { name: nm }),
      text: t('Keep the history: the tile goes, your ticks stay and it can come back under «Deleted». Delete with history: the ticks go too.') + (canMove ? ' ' + tn(counts.log, 'Move: the one tick goes to another sport and counts there.', 'Move: the {n} ticks go to another sport and count there.') : ''),
      archive: t('Keep the history'),
      move: canMove ? t('Move the ticks') : '',
      label: t('Delete with history'),
    });
    if (!answer) return;
    if (answer === 'move') {
      merging = { counts, move: true };
      return;
    }
    const id = a.id;
    location.hash = '#/flow/sports';
    await deleteWithUndo({ run: () => removeAct(db, id, { keep: answer === 'archive' }), undo: (saved) => undoAct(db, saved), text: t('«{name}» deleted.', { name: nm }), name: nm });
  }
</script>

{#if a}
  <div class="ed">
    <Crumb path={[{ href: '#/flow', label: t('Active|place') }, { href: '#/flow/sports', label: t('My sports|tab') }, ...(back && back !== '#/flow/sports' ? [{ href: back, label: actName(orig) }] : [])]} here={isNew ? t('New sport') : t('Edit|acts')} />
    <h1 class="title">{#if isNew}{t('New sport')}{:else}<span>{name || actName(orig)}</span><button type="button" class="pen" aria-label={t('Rename {name}', { name: name || actName(orig) })} title={t('Rename')} onclick={() => (renaming = true)}><Pencil size={20} aria-hidden="true" /></button>{/if}</h1>
    {#if st}<p class="page-sub">{RING_OPTS.find((r) => r.key === a.ring).name} · {actGoalText(normAct(a), today, { min: false })}{#if !st.resting}{" · "}{t('stand {n}/{m}', { n: st.stand.n, m: st.stand.of })}{/if}</p>{/if}

    <section class="card cp" aria-label={t('Name and symbol')}>
      {#if isNew}
        <p class="lbl" id="ed-tpl">{t('Start from a template')} <span class="quiet">· {t('optional')}</span></p>
        <div class="chips tpl" role="group" aria-labelledby="ed-tpl" data-templates>
          {#each SPORT_TEMPLATES as tp (tp.key)}
            <button type="button" class="chip" aria-pressed={tplKey === tp.key} data-template={tp.key} onclick={() => pickTemplate(tp)}><ActIcon icon={tp.icon} ring={tp.ring} box={false} size={16} />{t(tp.name)}</button>
          {/each}
        </div>
        <p class="hint top">{t('A template only fills the form. Name, symbol and goal stay yours to change.')}</p>
        <label class="lbl" for="ed-name">{t('Name')}</label>
        <input id="ed-name" class="inp big" type="text" bind:value={name} maxlength="40" autocomplete="off" enterkeyhint="done" oninput={() => (err = '')} />
      {/if}
      {#if err}<p class="err" role="alert">{err}</p>{/if}
      <p class="lbl" id="ed-icon">{t('Symbol')}</p>
      <div class="icons" role="group" aria-labelledby="ed-icon">
        {#each Object.keys(ACT_ICONS) as k (k)}
          <button type="button" class="icb {a.ring}" aria-pressed={a.icon === k} aria-label={t(ACT_ICON_NAMES[k] ?? k)} onclick={() => (a.icon = k)}><ActIcon icon={k} ring={a.ring} box={false} size={20} /></button>
        {/each}
      </div>
      <p class="lbl" id="ed-ring">{t('Category · ring')}</p>
      <Seg chips full={false} labelledby="ed-ring" value={a.ring} onchange={(k) => (a.ring = k)} options={RING_OPTS} />

      <p class="lbl" id="ed-art">{t('Kind of sport')} <span class="quiet">· {t('optional')}</span></p>
      <div data-art-row>
        <Seg chips full={false} labelledby="ed-art" value={artOf(a) ?? 'none'} onchange={(k) => (a.art = k === 'none' ? null : k)} options={[{ key: 'none', name: t('No kind') }, ...artOptions(a.art)]} />
      </div>
      <p class="hint">{t('Used for the mix of your week in the analysis. Rename or add kinds: Me › Lists and types.')} <a href="#/me/lists?sportArts" data-art-kinds>{t('Change the kinds')} ›</a></p>

      {#if groups.length}
        <p class="lbl" id="ed-group">{t('Group')}</p>
        <Seg chips full={false} labelledby="ed-group" value={a.group && groups.some((g) => g.id === a.group) ? a.group : 'none'} onchange={setGroup} options={[{ key: 'none', name: t('No group') }, ...groups.map((g) => ({ key: g.id, name: g.name }))]} />
      {/if}

      <p class="lbl" id="ed-goal">{t('Goal')} <span class="quiet">· {t('rolling')}</span></p>
      {#if a.season}
        <Seg full={false} small label={t('Season')} value={half} onchange={(k) => (half = k)} options={[{ key: 'summer', name: t('Summer') }, { key: 'winter', name: t('Winter') }]} />
      {/if}
      {#each goals as q, i (q.id)}
        <div class="goal" data-goal={i}>
          {#if goals.length > 1}
            <div class="subname"><input class="inp" type="text" value={goalName(q)} placeholder={t('Sub-goal, e.g. at home')} aria-label={t('Name of sub-goal {n}', { n: i + 1 })} oninput={(e) => upd(i, { label: e.currentTarget.value, labelDe: undefined })} /><button type="button" class="ib" onclick={() => removeSub(i)} aria-label={t('Remove sub-goal {n}', { n: i + 1 })}><X size={20} aria-hidden="true" /></button></div>
          {/if}
          <div class="step">
            <button type="button" class="rb" onclick={() => upd(i, { count: Math.max(0, q.count - 1) })} aria-label={t('One less')}><Minus size={20} aria-hidden="true" /></button>
            <span class="cnum num" aria-live="polite" data-count={q.count}>{q.count}</span>
            <button type="button" class="rb" onclick={() => upd(i, { count: q.count + 1 })} aria-label={t('One more|count')}><Plus size={20} aria-hidden="true" /></button>
            <span class="quiet">{q.count ? t('× in') : t('rests in this season')}</span>
          </div>
          <Seg chips full={false} label={t('Window')} value={q.days} onchange={(d) => upd(i, { days: d })} options={WINDOWS.map((d) => ({ key: d, name: WIN_NAME(d) }))} />
        </div>
      {/each}
      {#if !goals.length}<p class="hint">{t('No goal in this season: the activity rests.')}</p>{/if}
      <button type="button" class="lk" onclick={addSub}><Plus size={16} aria-hidden="true" />{goals.length ? t('Sub-goal') : t('Goal')}</button>
      {#if hintOpen}
        <p class="note goalhint" data-goal-hint><span>{t('In the last 4 weeks you did this {n}× ({m}× a week on average). Your goal is {k}×.', { n: hint.total, m: hint.count, k: hint.now })}</span> <button type="button" class="btn sm" onclick={takeHint} data-goal-hint-take>{t('Take {n}× a week', { n: hint.count })}</button> <button type="button" class="btn btn-link" onclick={hintNever} data-goal-hint-off>{t('Do not show again')}</button></p>
      {/if}
      <p class="hint">{goals.some((q) => q.days === 7) ? t('A week counts from Monday to Sunday and starts again on Monday.') : t('Always counts the last {n} days, whatever the weekday.', { n: goals[0]?.days ?? 7 })}</p>
      <p class="lbl" id="ed-min">{t('Minimum duration')}</p>
      <Seg chips full={false} labelledby="ed-min" value={minKey} onchange={(k) => (k === 'own' ? (minOwn = String(a.minMin || 20)) : ((minOwn = ''), (a.minMin = k)))} options={[{ key: 0, name: t('none|duration') }, { key: 15, name: t('{n} min', { n: 15 }) }, { key: 30, name: t('{n} min', { n: 30 }) }, { key: 'own', name: t('own|duration') }]} />
      {#if minKey === 'own'}<label class="inl"><input class="inp n" type="number" min="1" inputmode="numeric" bind:value={minOwn} aria-label={t('Minimum duration')} /> min</label>{/if}
      <p class="lbl" id="ed-usual">{t('Usual duration')}</p>
      <Seg chips full={false} labelledby="ed-usual" value={usualKey} onchange={(k) => (k === 'own' ? ((usualKey = 'own'), (usualOwn = usualOwn || '75')) : ((usualKey = k), (usualOwn = '')))} options={USUAL_OPTS} />
      {#if usualKey === 'own'}<label class="inl"><input class="inp n" type="number" min="1" max="1440" inputmode="numeric" bind:value={usualOwn} aria-label={t('Usual duration')} data-usual-own /> min</label>{/if}
      <p class="hint" data-usual-hint>{usualKey === 'only' || (usualKey === 'std' && stdOnly) ? t('The tick counts as a tick. No minutes are assumed, so it adds nothing to the minutes. Minutes you enter or a watch measures still count.') : t('Used for ticks without a measured time, shown as «ca.». Never written into a tick. Measured time always counts first.')}</p>
      <label class="inl tap"><span>{t('One tap counts')}</span><input class="inp n" type="number" min="1" inputmode="numeric" value={a.perTap} oninput={(e) => (a.perTap = Math.max(1, Math.round(Number(e.currentTarget.value) || 1)))} /></label>
    </section>

    <details class="card acc">
      <summary><b id="ed-season">{t('Season')}</b><small>{a.season ? `${t('Summer')} ${goalsText(a.goals)}, ${t('Winter')} ${goalsText(a.season.winter)}` : t('the same goal all year')}</small><ChevronDown class="cv" size={20} aria-hidden="true" /></summary>
      <div class="sh-row">
        <span class="quiet">{t('Another goal in summer than in winter')}</span>
        <input type="checkbox" class="switch" checked={!!a.season} onchange={(e) => seasonOn(e.currentTarget.checked)} aria-labelledby="ed-season" />
      </div>
      <p class="hint top">{t('Per sport: another goal in summer than in winter. Tap a month to move it.')}</p>
      {#if a.season}
        <div class="months" role="group" aria-label={t('Summer months')}>
          {#each MONTHS as m, i (i)}
            <button type="button" class="mo" class:sum={a.season.summer.includes(i + 1)} class:now={i + 1 === nowMonth} aria-pressed={a.season.summer.includes(i + 1)} aria-label={`${MONTHS_LONG[i]}: ${a.season.summer.includes(i + 1) ? t('Summer') : t('Winter')}`} onclick={() => (a.season.summer = toggleMonth(a.season.summer, i + 1))}>{m.slice(0, 1).toUpperCase()}</button>
          {/each}
        </div>
        <ul class="halves">
          <li><Sun size={20} class="sun" aria-hidden="true" /><span class="m"><b>{t('Summer')}</b><small>{monthsText(a.season.summer)}{#if a.season.summer.includes(nowMonth)}{" · "}{t('now')}{/if}</small></span><button type="button" class="chip" aria-pressed={half === 'summer'} onclick={() => (half = 'summer')}>{goalsText(a.goals)}</button></li>
          <li><Snowflake size={20} class="snow" aria-hidden="true" /><span class="m"><b>{t('Winter')}</b><small>{monthsText(winter)}{#if winter.includes(nowMonth)}{" · "}{t('now')}{/if}</small></span><button type="button" class="chip" aria-pressed={half === 'winter'} onclick={() => (half = 'winter')}>{goalsText(a.season.winter)}</button></li>
        </ul>
      {/if}
    </details>

    <details class="card acc">
      <summary><b id="ed-counts">{t('Also counts')}</b><small>{a.counts.length ? [a.counts.includes('commute') ? t('Commute') : '', a.counts.includes('trip') ? t('Bike trip') : '', ...others.filter((o) => a.counts.includes(o.id)).map((o) => actName(o))].filter(Boolean).join(', ') : t('nothing chosen')}</small><ChevronDown class="cv" size={20} aria-hidden="true" /></summary>
      <div class="chips">
        <button type="button" class="chip" aria-pressed={a.counts.includes('commute')} onclick={() => toggleCount('commute')}>{#if a.counts.includes('commute')}<Check size={16} aria-hidden="true" />{/if}{t('Commute')}</button>
        <button type="button" class="chip" aria-pressed={a.counts.includes('trip')} onclick={() => toggleCount('trip')}>{#if a.counts.includes('trip')}<Check size={16} aria-hidden="true" />{/if}{t('Bike trip')}</button>
        {#each others.filter((o) => moreCounts || a.counts.includes(o.id)) as o (o.id)}
          <button type="button" class="chip" aria-pressed={a.counts.includes(o.id)} onclick={() => toggleCount(o.id)}>{#if a.counts.includes(o.id)}<Check size={16} aria-hidden="true" />{/if}{actName(o)}</button>
        {/each}
        {#if !moreCounts && others.some((o) => !a.counts.includes(o.id))}<button type="button" class="lk" onclick={() => (moreCounts = true)}><Plus size={16} aria-hidden="true" />{t('another activity')}</button>{/if}
      </div>
      <p class="hint">{t('Commute: a tap on «Commute» counts as one ride. Trips from the Pack Generator count by themselves, one per day.')}</p>
    </details>

    {#if !isNew}
      <details class="card acc">
        <summary><b>{t('Pause or delete')}</b><small>{t('Pause: rests without a goal · delete asks first')}</small><ChevronDown class="cv" size={20} aria-hidden="true" /></summary>
        <div class="more">
          <button type="button" class="btn" onclick={pause}>{orig.paused ? t('Resume') : t('Pause|activity')}</button>
          {#if acts.length > 1}<button type="button" class="btn" onclick={openMerge} data-act-merge><Merge size={16} aria-hidden="true" />{t('Merge with another sport')}</button>{/if}
          <button type="button" class="btn" onclick={remove} data-act-delete><Trash2 size={16} aria-hidden="true" />{t('Delete')}</button>
        </div>
      </details>
    {/if}
    <div class="foot">
      <a class="btn" href={back || '#/flow/sports'}>{t('Cancel')}</a>
      <button type="button" class="btn hi" onclick={save}>{t('Save')}</button>
    </div>
  </div>
{:else if !isNew}
  <p>{t('This activity no longer exists.')} <a href="#/flow/sports">{t('My sports|tab')}</a></p>
{/if}

{#if merging && orig}
  <MergeSheet fromName={actName(orig)} targets={acts.filter((x) => x.id !== orig.id).map((x) => ({ id: x.id, name: actName(x) }))} counts={merging.counts} move={!!merging.move} onconfirm={doMerge} onclose={() => (merging = null)} />
{/if}

{#if renaming && a}
  <RenameSheet kicker={t('In the flow')} title={t('Rename activity')} value={name} max={40} hint={t('Symbol, ring and goal stay as they are.')} onsave={rename} onclose={() => (renaming = false)} />
{/if}

<style>
  h1 .pen {
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin-left: 6px;
    border: 1px solid var(--line);
    border-radius: 10px;
    background: var(--paper);
    color: var(--ink-2);
    vertical-align: middle;
    cursor: pointer;
  }
  .ed {
    display: flex;
    flex-direction: column;
    gap: 14px;
    max-width: 640px;
    margin: 0 auto;
  }
  .ed .page-sub {
    margin: 0;
  }
  .cp {
    padding: var(--sp-4) var(--sp-5);
  }
  .sh-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 10px;
  }
  .quiet {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .hint {
    margin: 10px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .hint.top {
    margin: 0 0 10px;
  }
  .cp .lbl {
    margin-top: 14px;
  }
  .cp .lbl:first-child {
    margin-top: 0;
  }
  .big {
    min-height: var(--tap-m);
    border: 0;
    border-radius: 10px;
    background: var(--paper-2);
  }
  .err {
    margin: 6px 0 0;
    color: var(--bad);
    font-size: var(--fs-small);
  }
  .icons {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .icb {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    border: 1.5px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
    cursor: pointer;
  }
  .icb.move {
    color: var(--hi);
  }
  .icb.mind {
    color: var(--l4);
  }
  .icb.rest {
    color: var(--l3);
  }
  .icb.everyday {
    color: var(--ink-3);
  }
  .icb[aria-pressed='true'] {
    border-color: currentColor;
    border-width: 2px;
  }
  .icb.move[aria-pressed='true'] {
    background: var(--hi-soft);
  }
  .icb.mind[aria-pressed='true'] {
    background: var(--l4-soft);
  }
  .icb.rest[aria-pressed='true'] {
    background: var(--l3-soft);
  }
  .icb.everyday[aria-pressed='true'] {
    background: var(--paper-2);
  }
  .goal {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px 0;
    border-bottom: 1px solid var(--line);
  }
  .subname {
    display: flex;
    gap: 6px;
  }
  .ib {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .step {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .rb {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 1.5px solid var(--line);
    border-radius: 50%;
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  }
  .cnum {
    min-width: 28px;
    text-align: center;
    font-family: var(--font-brand);
    font-weight: 800;
    font-size: var(--fs-page);
  }
  .lk {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--accent);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }
  .inl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
    color: var(--ink-2);
  }
  .inl .n {
    width: 90px;
  }
  .switch {
    flex: none;
    appearance: none;
    width: 52px;
    height: 30px;
    margin: 0;
    border-radius: 15px;
    background: var(--line-strong);
    position: relative;
    cursor: pointer;
  }
  .switch::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--paper);
    transition: transform 0.15s;
  }
  .switch:checked {
    background: var(--accent);
  }
  .switch:checked::after {
    transform: translateX(22px);
  }
  .months {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 3px;
  }
  .mo {
    min-width: 0;
    height: 44px;
    padding: 0;
    border: 1.5px solid transparent;
    border-radius: 8px;
    background: var(--l3-soft);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .mo.sum {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .mo.now {
    border-color: var(--hi);
  }
  .halves {
    margin: 10px 0 0;
    padding: 0;
    list-style: none;
  }
  .halves li {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row);
    border-top: 1px solid var(--line);
  }
  .halves li:first-child {
    border-top: 0;
  }
  .halves :global(.sun) {
    color: var(--warn);
  }
  .halves :global(.snow) {
    color: var(--l3);
  }
  .m {
    flex: 1;
    min-width: 0;
    line-height: 1.3;
  }
  .m b {
    display: block;
    font-weight: 500;
  }
  .m small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1.5px solid var(--line);
    border-radius: 10px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 500;
  }
  .halves .chip {
    flex: none;
    background: var(--paper-2);
    border-color: transparent;
  }
  .halves .chip[aria-pressed='true'] {
    border-color: var(--accent);
  }
  /* v0.105.0 Design-Refresh P8 «Aktiv» (A6): the rare parts folded in one line each, the buttons at
     the bottom right */
  .acc {
    padding: 0 var(--sp-4);
  }
  .acc summary {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 10px;
    min-height: var(--row-m);
    padding: 14px 28px 14px 0;
    position: relative;
    box-sizing: border-box;
    list-style: none;
    cursor: pointer;
  }
  .acc summary::-webkit-details-marker {
    display: none;
  }
  .acc summary b {
    font-weight: 600;
  }
  .acc summary small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .acc summary :global(.cv) {
    position: absolute;
    right: 0;
    top: 17px;
    color: var(--ink-3);
    transition: transform 0.15s;
  }
  .acc[open] summary :global(.cv) {
    transform: rotate(180deg);
  }
  .acc[open] {
    padding-bottom: var(--sp-4);
  }
  .more {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--sp-2);
  }
</style>
