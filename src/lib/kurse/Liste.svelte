<script>
  /**
   * «Kursblick» als Liste (Noah 01.12.2026 «A mit Veränderung gegenüber Vortag und mit Diagramm aus C»): the start page.
   * ONE list of everything the person follows: gold, the SMI and the titles
   * of the groups (Märkte). Every row shows the close, a small line of the last 90 days and the change since a day the person
   * chooses («Change since»: day before, reference day, 3 months, 12 months, purchase). The choice is kept in `kurse.ansicht`.
   * The chips filter by group; groups and titles are changed in Märkte (`#/kurse/maerkte`), a new one can be added here.
   * Only numbers, no advice. The helpers are in liste.js.
   */
  import { onMount, untrack } from 'svelte';
  import { Plus, TrendingUp, ChevronRight } from '@lucide/svelte';
  import Empty from '../ui/Empty.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import TitelSheet from './TitelSheet.svelte';
  import Spur from './Spur.svelte';
  import { ladeReihe } from './laden.js';
  import { zahl, vorzeichen, tagMitte, tagText, ton } from './format.js';
  import { MAERKTE_KEY, lies, ansicht as gruppenAnsicht, neuerTitel, neueGruppe, gruppenName, titelName, reihenId } from './maerkte.js';
  import { BESTAND_KEY, lies as liesBestand } from './bestand.js';
  import { ladeFehlende, bewerteAlle } from './stand.js';
  import { ANSICHT_KEY, ANSICHTEN, liesAnsicht, aenderung, einkaufProReihe, spur, zeilen as baueZeilen, teilen } from './liste.js';

  // the card «My reference value» stands on the Gold tab only (Kursblick aufräumen, Noah «1a» 19.12.2026); the sentence of the week names it here
  let { reihen = {}, goldChf = [], referenz } = $props();

  let st = $state.raw(lies(null));
  let best = $state.raw(liesBestand(null));
  let geladen = $state(false);
  let wahl = $state('vortag');
  let gruppe = $state(''); // '' = all
  let titelReihen = $state.raw({}); // id → answer, or null when it did not come
  let extra = $state.raw({}); // the series a purchase needs (exchange rates)
  let editing = $state.raw(null);
  let neueGruppeName = $state(null); // null: the form is closed

  const gname = (g) => gruppenName(g, t);
  const smi = $derived(reihen.smi?.points ?? []);
  const gruppenMitTiteln = $derived(gruppenAnsicht(st).filter((g) => g.id && g.titel.length));
  const gruppenListe = $derived(st.gruppen.map((g) => ({ id: g.id, name: gname(g) })));
  // a group that is gone (deleted in Märkte) is no filter any more
  const aktiveGruppe = $derived(gruppenMitTiteln.some((g) => g.id === gruppe) ? gruppe : '');
  const answerOf = (x) => titelReihen[reihenId(x.symbol)];
  const rows = $derived(baueZeilen({ gold: goldChf, smi, titel: st.titel.map((x) => ({ ...x, answer: answerOf(x) })), gruppe: aktiveGruppe }));
  // your titles first, the untouched suggestions of the app in a closed row (Befund K5)
  const gehalten = $derived(new Set(best.posten.filter((p) => p.art === 'titel').map((p) => p.symbol)));
  const teile = $derived(teilen(rows, { gehalten, gruppe: aktiveGruppe }));
  const einkauf = $derived(wahl === 'einkauf' ? einkaufProReihe(bewerteAlle(best, { ...titelReihen, ...extra, ...reihen }).zeilen) : {});
  const stand = $derived(goldChf.length ? goldChf[goldChf.length - 1][0] : '');
  const labelOf = (a) => (a.key === 'quartal' ? t('3 months') : a.key === 'jahr' ? t('12 months') : t(a.name));

  async function laden(force = false) {
    const todo = st.titel.filter((x) => force || titelReihen[reihenId(x.symbol)] === undefined);
    await Promise.all(
      todo.map(async (x) => {
        const id = reihenId(x.symbol);
        let r = null;
        try {
          r = await ladeReihe(id, { force });
        } catch {
          r = null;
        }
        titelReihen = { ...titelReihen, [id]: r };
      }),
    );
  }
  onMount(async () => {
    try {
      st = lies((await db.settings.get(MAERKTE_KEY))?.value);
      best = liesBestand((await db.settings.get(BESTAND_KEY))?.value);
      wahl = liesAnsicht((await db.settings.get(ANSICHT_KEY))?.value);
    } catch {
      /* nothing saved: the suggestions, no holdings, the day before */
    }
    geladen = true;
    laden();
  });
  // «purchase» needs the rates of the currencies the holdings are in; fetched only when that choice is made
  $effect(() => {
    if (wahl !== 'einkauf' || !geladen) return;
    void best;
    void titelReihen;
    untrack(async () => {
      extra = await ladeFehlende(best, { ziele: [] }, { ...titelReihen, ...extra, ...reihen });
    });
  });

  function setWahl(k) {
    wahl = k;
    db.settings.put({ key: ANSICHT_KEY, value: k }).catch(() => {});
  }

  async function save(next) {
    st = next;
    await db.settings.put({ key: MAERKTE_KEY, value: JSON.parse(JSON.stringify(next)) }).catch(() => {});
  }
  async function saveTitel({ name, symbol, art, gruppe: g }) {
    const prev = st;
    const r = neuerTitel(st, { name, symbol, art, gruppe: g });
    if (r.error === 'dup') return t('This symbol is already in your list.');
    if (r.error) return t('Write the symbol as the price service does, for example NESN.SW.');
    await save(r.state);
    offerDone(t('"{name}" added.', { name: name || symbol }), () => save(prev));
    laden();
    return '';
  }
  async function addGruppe(e) {
    e?.preventDefault();
    const prev = st;
    const r = neueGruppe(st, neueGruppeName, t);
    if (r.error === 'dup') return offerDone(t('You already have a group with this name.'));
    if (r.error) return offerDone(t('Give the group a name.'));
    await save(r.state);
    neueGruppeName = null;
    offerDone(t('Group «{name}» added.', { name: r.gruppe.name }), () => save(prev));
  }

  const tone = (v) => (v ? ton(v.pct, 1) : '');
  const dec = (v) => (v >= 1000 ? 0 : 2);
  /** The shown name, the close and its unit of a row. */
  function info(r) {
    if (r.kind === 'gold') return { name: t('Gold'), sub: t('CHF per kg'), preis: goldChf.length ? zahl(goldChf[goldChf.length - 1][1], 0) : '', href: '#/kurse/titel/gold' };
    if (r.kind === 'smi') return { name: t('SMI'), sub: t('points'), preis: smi.length ? zahl(smi[smi.length - 1][1], 0) : '', href: '#/kurse/titel/smi' };
    const a = r.answer;
    return { name: titelName(r, a?.name, t), sub: r.symbol, preis: a ? `${a.currency ? `${a.currency} ` : ''}${zahl(a.last.close, dec(a.last.close))}` : '', href: `#/kurse/titel/${r.id}` };
  }
  const aend = (r) => (r.points?.length ? aenderung(r.points, wahl, { referenz, einkauf: einkauf[r.reihe] ?? null }) : null);
  const seit = (v) => (wahl === 'einkauf' ? t('since purchase|kurs') : v?.from ? t('since {day}', { day: tagMitte(v.from[0]) }) : '');
</script>

{#snippet zeile(r)}
  {@const i = info(r)}
  {@const v = aend(r)}
  {#snippet inhalt()}
    <span class="l-name"><b>{i.name}</b><small class="muted">{i.sub}</small></span>
    <Spur points={spur(r.points)} />
    <span class="l-preis">
      {#if i.preis}
        <b class="num" data-preis>{r.kind === 'gold' ? 'CHF ' : ''}{i.preis}</b>
        <small class="num {tone(v)}" data-aend>{v ? `${vorzeichen(v.pct, 1)} %` : '–'}{#if v}{' '}<span class="muted">{seit(v)}</span>{/if}</small>
      {:else if r.kind === 'titel' && r.answer === null}
        <small class="muted" data-fehlt>{t('No prices right now')}</small>
      {:else}
        <small class="muted">…</small>
      {/if}
    </span>
  {/snippet}
  <li data-zeile={r.kind === 'titel' ? r.symbol : r.kind}>
    {#if i.href}
      <a class="l-zeile" href={i.href}>{@render inhalt()}</a>
    {:else}
      <div class="l-zeile">{@render inhalt()}</div>
    {/if}
  </li>
{/snippet}

<div class="liste" data-liste>
  <section class="l-karte card" aria-labelledby="l-h">
    <h2 id="l-h">{t('What I follow')}</h2>

    <div class="l-reihe l-ansicht" role="group" aria-label={t('Change since')} data-ansicht>
      <span class="l-etikett">{t('Change since')}</span>
      <div class="l-chips">
        {#each ANSICHTEN as a (a.key)}
          <button type="button" class="l-chip" aria-pressed={wahl === a.key} onclick={() => setWahl(a.key)} data-key={a.key}>{labelOf(a)}</button>
        {/each}
      </div>
    </div>

    {#if gruppenMitTiteln.length || neueGruppeName !== null}
      <div class="l-reihe" role="group" aria-label={t('Group')} data-gruppen>
        <div class="l-chips">
          <button type="button" class="l-chip" aria-pressed={aktiveGruppe === ''} onclick={() => (gruppe = '')} data-gruppe-alle>{t('All|kurs')}</button>
          {#each gruppenMitTiteln as g (g.id)}
            <button type="button" class="l-chip" aria-pressed={aktiveGruppe === g.id} onclick={() => (gruppe = g.id)} data-gruppe={g.id}>{gname(g)}</button>
          {/each}
          <button type="button" class="l-chip l-neu" onclick={() => (neueGruppeName = '')} data-gruppe-neu><Plus size={14} aria-hidden="true" /> {t('Group')}</button>
        </div>
      </div>
    {/if}
    {#if neueGruppeName !== null}
      <form class="l-form" onsubmit={addGruppe} onkeydown={(e) => e.key === 'Escape' && (e.preventDefault(), (neueGruppeName = null))} data-gruppe-form>
        <input class="inp" type="text" bind:value={neueGruppeName} maxlength="60" aria-label={t('Name of the new group')} placeholder={t('Name of the new group')} />
        <button type="submit" class="btn hi">{t('Save')}</button>
        <button type="button" class="btn" onclick={() => (neueGruppeName = null)}>{t('Discard')}</button>
      </form>
    {/if}

    {#if !geladen}
      <p class="muted" role="status">{t('Fetching prices …')}</p>
    {:else}
      <ul class="l-zeilen">
        {#each teile.oben as r (r.id)}{@render zeile(r)}{/each}
      </ul>
      {#if teile.vorschlaege.length}
        <details class="l-vorschlaege" data-vorschlaege>
          <KlappZeile>{t('Suggestions of the app ({n})', { n: teile.vorschlaege.length })}</KlappZeile>
          <ul class="l-zeilen">
            {#each teile.vorschlaege as r (r.id)}{@render zeile(r)}{/each}
          </ul>
        </details>
      {/if}
      {#if wahl === 'einkauf' && !Object.keys(einkauf).length}
        <p class="muted small" data-einkauf-leer>{t('No purchase written down yet. Add what you own in My numbers and the change since your purchase shows here.')} <a href="#/kurse/bestand">{t('My numbers|kurs')}</a></p>
      {/if}
      {#if wahl === 'referenz' && referenz}<p class="muted small">{t('Reference day: {day}', { day: tagText(referenz) })}</p>{/if}
      <div class="l-knoepfe">
        <button type="button" class="btn hi" onclick={() => (editing = { neu: aktiveGruppe })} data-titel-neu><Plus size={16} aria-hidden="true" /> {t('Add a title')}</button>
        {#if !gruppenMitTiteln.length && neueGruppeName === null}<button type="button" class="btn" onclick={() => (neueGruppeName = '')} data-gruppe-neu>{t('New group')}</button>{/if}
        <a class="btn" href="#/kurse/maerkte" data-vergleichen>{t('Compare')}</a>
      </div>
      <a class="l-weg" href="#/kurse/maerkte" data-ordnen-entdecken>
        <span><b>{t('Sort and discover titles')}</b><small class="muted">{t('Groups, your titles, new titles of the suggestions')}</small></span>
        <ChevronRight size={16} aria-hidden="true" />
      </a>
    {/if}
    {#if stand}<p class="muted small">{t('Close of {day}', { day: tagText(stand) })}</p>{/if}
  </section>
</div>

{#if editing}
  <TitelSheet titel={null} gruppe={editing.neu ?? ''} gruppen={gruppenListe} onsave={saveTitel} onclose={() => (editing = null)} />
{/if}

<style>
  .liste {
    display: grid;
    gap: var(--sp-4);
  }
  .l-karte {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-4);
  }
  .l-karte h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .l-reihe {
    display: grid;
    gap: var(--sp-1);
    min-width: 0;
  }
  .l-etikett {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  /* on a phone the words «Change since» stand before the chips in the same row, so the first prices come up into the first screen
     (Impeccable-Test Kursblick 01.01.2027, F5) */
  @media (max-width: 599px) {
    .l-karte {
      gap: var(--sp-2);
    }
    .l-ansicht {
      display: flex;
      align-items: center;
      gap: var(--sp-2);
    }
    .l-ansicht .l-etikett {
      flex: 0 0 auto;
      width: min-content;
      line-height: 1.15;
    }
    .l-ansicht .l-chips {
      flex: 1 1 auto;
      min-width: 0;
    }
  }
  /* one row of chips that swipes sideways when it does not fit; nothing wraps into a second line */
  .l-chips {
    display: flex;
    gap: var(--sp-2);
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: none;
  }
  .l-chips::-webkit-scrollbar {
    display: none;
  }
  .l-chip {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 4px 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--ink-2);
    font: 500 var(--fs-body)/1.2 var(--font-body);
    white-space: nowrap;
    cursor: pointer;
  }
  .l-chip[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
    font-weight: 600;
  }
  .l-neu {
    border-style: dashed;
  }
  .l-form {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .l-form .inp {
    flex: 1 1 12em;
    min-width: 0;
  }
  .l-zeilen {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .l-zeilen li {
    border-top: 1px solid var(--line);
  }
  .l-zeilen li:first-child {
    border-top: 0;
  }
  .l-zeile {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 72px auto;
    align-items: center;
    gap: var(--sp-3);
    min-height: var(--row);
    padding: var(--sp-2) 0;
    color: inherit;
    text-decoration: none;
  }
  .l-vorschlaege {
    border-top: 1px solid var(--line);
  }
  .l-vorschlaege :global(summary) {
    color: var(--ink-2);
  }
  .l-weg {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-3);
    min-height: var(--row);
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--line);
    color: inherit;
    text-decoration: none;
  }
  .l-weg span {
    display: grid;
    gap: 2px;
  }
  .l-weg:hover {
    background: color-mix(in srgb, var(--paper-2) 60%, transparent);
  }
  a.l-zeile:hover {
    background: color-mix(in srgb, var(--paper-2) 60%, transparent);
  }
  .l-name,
  .l-preis {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .l-name b {
    overflow-wrap: break-word;
  }
  .l-preis {
    text-align: right;
  }
  .l-knoepfe {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  /* on a wide screen the chips wrap instead of swiping */
  @media (min-width: 700px) {
    .l-chips {
      flex-wrap: wrap;
      overflow-x: visible;
    }
  }
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .up {
    color: var(--ok);
  }
  .down {
    color: var(--bad);
  }
</style>
