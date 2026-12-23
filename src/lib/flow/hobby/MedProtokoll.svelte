<script>
  /**
   * «Protokoll» of the meditation (Noah 23.12.2026 «1c 2b 3a», `docs/decisions/meditations-protokoll.md`): every finished meditation as one row of a table — date, exercise,
   * length, planned, sat on after the gong, got up, depth, mood, pulse, place, what helped, note. The same table part (ui/DatenTabelle.svelte), tool row
   * (ui/TabellenLeiste.svelte), window «Spalten» (flow/AlleSpalten.svelte) and file for Excel as «Alle Aktivitäten»; all columns are on from the start (2b), «Spalten» switches off
   * what you do not want. A tap on a row opens the session; the ⋯ changes or deletes it like in the list of «Sitzungen». The rows come from the log (flowmed.js `logRows`) with the
   * pulse of the watch (medpuls.js); nothing is saved here but the choice of columns. Observation only.
   */
  import { liveQuery } from 'dexie';
  import { Flower2 } from '@lucide/svelte';
  import DatenTabelle from '../../ui/DatenTabelle.svelte';
  import TabellenLeiste from '../../ui/TabellenLeiste.svelte';
  import ItemMenu from '../../ui/ItemMenu.svelte';
  import Empty from '../../ui/Empty.svelte';
  import AlleSpalten from '../AlleSpalten.svelte';
  import { db } from '../../db.js';
  import { deleteWithUndo } from '../../ui/ask.js';
  import { deleteSession, restoreSession } from '../../flowdb.js';
  import { csv, colsOf } from '../alle-aktivitaeten.js';
  import { protokollZeilen, protokollFilter, protokollSumme, MED_COLS, MED_STD, longerText } from '../medprotokoll.js';
  import { dayWhen } from '../../strava/when.js';
  import { dauer } from '../../dauer.js';
  import { phone } from '../../media.svelte.js';
  import { localDay } from '../../localday.js';
  import { t, tn, num, locale } from '../../i18n.svelte.js';

  // rows: the log rows up to today (flowmed.js logRows), pulsBy: Map id → pulse row, labels: the words of ids (kind, mood, place, what helped, template),
  // base: the address of the meditation (#/flow/act/meditation), data: { log, sessions } (the records the rows come from; the delete needs them for Undo)
  let { rows = [], pulsBy = new Map(), labels = {}, base = '', data = null } = $props();

  const COLS_KEY = 'meditation.protokoll.spalten';
  const PAGE = 50;
  const keysQ = liveQuery(async () => (await db.settings.get(COLS_KEY))?.value ?? null);
  const keys = $derived(colsOf($keysQ, MED_COLS, MED_STD));
  const cols = $derived(keys.map((k) => MED_COLS.find((c) => c.key === k)).filter(Boolean));

  const zeilen = $derived(protokollZeilen({ rows, pulsBy, labels }));
  let q = $state('');
  let month = $state('');
  let art = $state('');
  let longer = $state(false);
  let note = $state(false);
  let shown = $state(PAGE);
  let sortKey = $state('date');
  let dir = $state(-1);
  let colsOpen = $state(false);

  const monthOf = (z) => z.day.slice(0, 7);
  const months = $derived([...new Set(zeilen.map(monthOf))].sort().reverse());
  const monthName = (m) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const artChips = $derived.by(() => {
    const n = new Map();
    for (const z of zeilen) if (z.art) n.set(z.art, { id: z.art, label: z.title, n: (n.get(z.art)?.n ?? 0) + 1 });
    return [...n.values()].sort((a, b) => b.n - a.n || a.label.localeCompare(b.label));
  });
  const longerN = $derived(zeilen.filter((z) => z.longer).length);
  const noteN = $derived(zeilen.filter((z) => z.note).length);
  const chosen = $derived(protokollFilter(zeilen, { q, month, art, longer, note }));
  const filtered = $derived(!!(q.trim() || month || art || longer || note));
  const sorted = $derived.by(() => {
    const c = MED_COLS.find((x) => x.key === sortKey) ?? MED_COLS[0];
    return [...chosen].sort((a, b) => {
      const x = c.get(a);
      const y = c.get(b);
      const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return d * dir || String(b.at ?? b.day).localeCompare(String(a.at ?? a.day));
    });
  });
  const sum = $derived(protokollSumme(chosen));
  const reset = () => ((q = ''), (month = ''), (art = ''), (longer = false), (note = false), (shown = PAGE));
  const sortBy = (c) => {
    if (sortKey === c.key) dir = -dir;
    else ((sortKey = c.key), (dir = c.key === 'date' || c.num ? -1 : 1));
  };
  const pick = (patch) => {
    art = patch.art ?? art;
    longer = patch.longer ?? longer;
    note = patch.note ?? note;
    shown = PAGE;
  };

  const dash = '–';
  const sHref = (z) => `${base}/s/${encodeURIComponent(z.id)}`;
  // one cell as text (the table and the phone rows use the same words)
  function cellText(c, z) {
    switch (c.key) {
      case 'date':
        return `${dayWhen(z.day)}${z.time ? ` ${z.time}` : ''}`;
      case 'name':
        return z.title || dash;
      case 'time':
        return z.min ? t('{n} min', { n: z.min }) : dash;
      case 'target':
        return z.target ? t('{n} min', { n: z.target }) : dash;
      case 'longer':
        return z.extraSec ? longerText(z) : dash;
      case 'end':
        return z.endTime || dash;
      case 'depth':
        return z.depth ? String(z.depth) : dash;
      case 'before':
        return z.before || dash;
      case 'after':
        return z.after || dash;
      case 'pre':
        return z.pre != null ? String(z.pre) : dash;
      case 'low':
        return z.low != null ? String(z.low) : dash;
      case 'drop':
        return z.drop != null ? String(z.drop) : dash;
      case 'place':
        return z.place || dash;
      case 'helped':
        return z.helped || dash;
      case 'tpl':
        return z.tpl || dash;
      case 'note':
        return z.note || dash;
      default:
        return dash;
    }
  }
  // a row on a phone: the kind, when, then the numbers of the chosen columns in one line, the note
  const phoneOf = (z) => ({
    title: z.title || t('Meditation'),
    sub: '',
    when: `${dayWhen(z.day)}${z.time ? ` ${z.time}` : ''}`,
    vals: cols
      .filter((c) => !['date', 'name', 'note'].includes(c.key))
      .map((c) => ({ c, v: cellText(c, z) }))
      .filter((x) => x.v !== dash)
      .map((x) => (x.c.key === 'time' || x.c.key === 'longer' ? x.v : `${t(x.c.label)} ${x.v}`))
      .join(' · '),
    note: z.note ? (z.note.length > 80 ? `${z.note.slice(0, 78)}…` : z.note) : '',
  });

  async function saveCols(next) {
    await db.settings.put({ key: COLS_KEY, value: next });
  }

  // the file for Excel (Noah «3a»): the rows chosen, the columns chosen; it stays on this device
  function toFile() {
    const heads = Object.fromEntries(MED_COLS.map((c) => [c.key, t(c.label)]));
    const blob = new Blob([csv(sorted, keys, heads, MED_COLS)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t('meditation protocol')}-${localDay()}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  const sumLine = (s) =>
    [tn(s.n, '{n} session', '{n} sessions'), s.min ? dauer(s.min) : '', s.depth != null ? `${t('Depth|log')} Ø ${num(s.depth)}` : '', s.longer ? tn(s.longer, '{n} time sat on', '{n} times sat on') : ''].filter(Boolean).join(' · ');
  const rowName = (z) => `${dayWhen(z.day)}${z.min ? ` · ${t('{n} min', { n: z.min })}` : ''}`;
  const more = $derived(sorted.length - shown);
  // the delete of a row is gone at once with Undo, like in the list of «Sitzungen»
  const removeRow = (z) =>
    deleteWithUndo({
      name: rowName(z),
      text: t('Session deleted'),
      run: async () => {
        const saved = { e: $state.snapshot(data?.log.find((x) => x.id === z.id) ?? null), s: $state.snapshot(data?.sessions.find((x) => x.id === z.id) ?? null) };
        await deleteSession(db, z.id);
        return saved;
      },
      undo: (saved) => restoreSession(db, saved.e, saved.s),
    });
</script>

<div class="pr" data-protokoll>
  {#if !zeilen.length}
    <Empty icon={Flower2} title={t('No meditation yet')} text={t('Every finished meditation stands here, newest first, with its length, depth, mood and pulse.')} action={{ label: t('To the meditation'), href: base }} />
  {:else}
    <TabellenLeiste bind:q bind:month {months} {monthName} placeholder={t('Search kind, note or place')} canFile={!!sorted.length} oncolumns={() => (colsOpen = true)} onfile={toFile} onfilter={() => (shown = PAGE)} />

    <div class="chips" role="group" aria-label={t('Filter by kind')} data-chips>
      <button type="button" class="chip" aria-pressed={!filtered} onclick={reset}>{t('All|activities')} <span class="num">{zeilen.length}</span></button>
      {#if longerN}<button type="button" class="chip" aria-pressed={longer} onclick={() => pick({ longer: !longer })} data-chip-longer>{t('Sat on')} <span class="num">{longerN}</span></button>{/if}
      {#if noteN}<button type="button" class="chip" aria-pressed={note} onclick={() => pick({ note: !note })} data-chip-note>{t('with a note')} <span class="num">{noteN}</span></button>{/if}
      {#each artChips as c (c.id)}<button type="button" class="chip" aria-pressed={art === c.id} onclick={() => pick({ art: art === c.id ? '' : c.id })} data-chip-art={c.id}>{c.label} <span class="num">{c.n}</span></button>{/each}
    </div>

    <p class="sum" data-sum><b>{filtered ? t('In your choice:') : t('Everything:')}</b> {sumLine(sum)}</p>

    {#if !sorted.length}
      <Empty size="klein" text={t('No session fits these filters.')} action={{ label: t('Show all'), onclick: reset }} />
    {:else}
      <DatenTabelle
        {cols}
        rows={sorted.slice(0, shown)}
        {sortKey}
        {dir}
        onsort={sortBy}
        phone={phone.matches}
        hrefOf={sHref}
        section="protokoll"
        menuAttr="data-session-menu"
        openLabel={t('Open the session')}
        linkAttrs={(z) => ({ 'data-session': z.id })}
        {phoneOf}
      >
        {#snippet lead()}<Flower2 size={16} aria-hidden="true" />{/snippet}
        {#snippet cell(c, z)}
          {#if c.key === 'name'}
            <a href={sHref(z)} class="tl-a" data-session={z.id}><b>{z.title || t('Meditation')}</b></a>
          {:else}<span class="num">{cellText(c, z)}</span>{/if}
        {/snippet}
        {#snippet menu(z)}<ItemMenu name={rowName(z)} verbs={{ rename: () => (location.hash = `${base}/done/${encodeURIComponent(z.id)}?edit=1`), remove: () => removeRow(z) }} />{/snippet}
      </DatenTabelle>
      {#if more > 0}<button type="button" class="btn more" onclick={() => (shown += PAGE)} data-more>{t('Show more')} <span class="num">({more})</span></button>{/if}
    {/if}
  {/if}
</div>

{#if colsOpen}<AlleSpalten {keys} cols={MED_COLS} std={MED_STD} title={t('Choose columns')} text={t('Switch on what you want to see for every session. Nothing is deleted, the details stay on the page of the session.')} onchange={saveCols} onclose={() => (colsOpen = false)} />{/if}

<style>
  .pr {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-body) / 1 var(--font-body);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--brand);
    background: var(--brand);
    color: var(--brand-ink);
  }
  .sum {
    margin: 0;
    color: var(--ink-2);
  }
  .sum b {
    color: var(--ink);
  }
  .tl-a {
    display: flex;
    flex-direction: column;
    color: var(--ink);
    text-decoration: none;
  }
  .more {
    align-self: flex-start;
  }
  @media (max-width: 899px) {
    .chips {
      flex-wrap: nowrap;
      overflow-x: auto;
      margin-inline: calc(var(--sp-3) * -1);
      padding: 0 var(--sp-3) 4px;
      scrollbar-width: none;
    }
    .chip {
      flex: none;
    }
  }
</style>
