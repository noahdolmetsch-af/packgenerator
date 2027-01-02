<script>
  /**
   * «Kursblick» Ideen (Noah «1-4a 5b» 13.12.2026; plan: docs/releases/kursblick-ideen.md): interesting branches and firms to look at.
   * A branch (AI and chips, Asian tech …) shows the average development of its firms and a row per firm: a small line, the change over
   * a month and a year, «Follow» (puts the firm into the Märkte list, in a group named like the branch) and «Into the example portfolio»
   * (a practice purchase at the last close, in francs). «Ideas from the prices» says in plain sentences what stands out in the branch.
   * The followed firms live in the Märkte list (`kurse.maerkte`, no new data format); the example portfolio is the one of the journal.
   * An observation is not advice and says nothing about the future. Prices come from the server like everywhere in Kursblick.
   */
  import { onMount } from 'svelte';
  import { Star, Plus, Check } from '@lucide/svelte';
  import Seg from '../ui/Seg.svelte';
  import Spur from './Spur.svelte';
  import KaufSheet from './KaufSheet.svelte';
  import { meldeMitRueckgaengig } from './ideen-aktion.js';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { ladeReihe } from './laden.js';
  import { spur } from './liste.js';
  import { zahl, vorzeichen } from './format.js';
  import { BRANCHEN, brancheVon } from './branchen.js';
  import { MAERKTE_KEY, lies as liesMaerkte, reihenId } from './maerkte.js';
  import { JOURNAL_KEY, lies as liesJournal } from './journal.js';
  import { ladeTitelReihe, schlussAm } from './preise.js';
  import { M1, Y1, prozent, schnitt, beobachtungen, istGemerkt, merke, beispielVon, kaufeBeispiel } from './ideen.js';

  let { reihen: seite = {} } = $props();

  let branche = $state(BRANCHEN[0].key);
  let st = $state.raw(liesMaerkte(null));
  let jr = $state.raw(liesJournal(null));
  let geladen = $state(false);
  let rs = $state.raw({}); // symbol → answer, or null when the series did not come
  let sheet = $state.raw(null); // { titel, schluss } of the open window «Into the example portfolio»

  const akt = $derived(brancheVon(branche));
  const aktName = $derived(t(akt.name));
  const zeilen = $derived(akt.titel.map((x) => ({ ...x, a: rs[x.symbol], m1: prozent(rs[x.symbol]?.points, M1), y1: prozent(rs[x.symbol]?.points, Y1) })));
  const fertig = $derived(zeilen.every((z) => z.a !== undefined));
  const avgY = $derived(schnitt(zeilen.map((z) => z.y1)));
  const avgM = $derived(schnitt(zeilen.map((z) => z.m1)));
  const ideen = $derived(fertig ? beobachtungen(zeilen.map((z) => ({ symbol: z.symbol, name: z.name, points: z.a?.points }))) : []);
  const gemerkt = $derived(st.titel.length);
  const pr = (v) => (v == null ? '–' : `${vorzeichen(v, 1)} %`);

  async function lade(key) {
    const todo = brancheVon(key).titel.filter((x) => rs[x.symbol] === undefined);
    await Promise.all(
      todo.map(async (x) => {
        let r = null;
        try {
          r = await ladeReihe(reihenId(x.symbol));
        } catch {
          r = null;
        }
        rs = { ...rs, [x.symbol]: r };
      }),
    );
  }
  onMount(async () => {
    try {
      st = liesMaerkte((await db.settings.get(MAERKTE_KEY))?.value);
      jr = liesJournal((await db.settings.get(JOURNAL_KEY))?.value);
    } catch {
      /* nothing saved yet: the suggestions and no portfolio */
    }
    geladen = true;
  });
  $effect(() => {
    if (geladen) lade(branche);
  });

  async function saveMaerkte(next) {
    st = next;
    await db.settings.put({ key: MAERKTE_KEY, value: JSON.parse(JSON.stringify(next)) }).catch(() => {});
  }
  async function merken(z) {
    const prev = st;
    const r = merke(st, aktName, z, t);
    if (r.error) return;
    await saveMaerkte(r.state);
    meldeMitRueckgaengig(t('"{name}" is in your list, in the group «{g}».', { name: z.name, g: aktName }), () => saveMaerkte(prev));
  }

  // the window: the series of the firm and of its exchange rate are there (fetched when missing), then the close in francs
  async function oeffne(z) {
    const basis = { ...seite, ...Object.fromEntries(Object.entries(rs).map(([s, a]) => [reihenId(s), a])) };
    let alle = basis;
    try {
      alle = await ladeTitelReihe(z.symbol, basis);
    } catch {
      /* the window says that the close is missing */
    }
    const a = alle[reihenId(z.symbol)];
    const tag = a?.last?.day;
    const s = tag ? schlussAm(z.symbol, tag, alle) : null;
    sheet = { titel: z, schluss: s ? { ...s, kurs: a.last.close, waehrung: a.currency || 'CHF' } : null };
  }
  async function kaufen({ betrag }) {
    const { titel, schluss } = sheet;
    const prev = jr;
    const r = kaufeBeispiel(jr, { symbol: titel.symbol, tag: schluss.tag, betrag, preis: schluss.preis }, t('Example portfolio'));
    if (r.error) return t('This did not work. Check the amount.');
    jr = r.state;
    await db.settings.put({ key: JOURNAL_KEY, value: JSON.parse(JSON.stringify(r.state)) }).catch(() => {});
    meldeMitRueckgaengig(t('"{name}" is in the example portfolio.', { name: titel.name }), async () => {
      jr = prev;
      await db.settings.put({ key: JOURNAL_KEY, value: JSON.parse(JSON.stringify(prev)) }).catch(() => {});
    });
    return '';
  }
</script>

<div class="ideen" data-ideen>
  <section class="card i-karte" data-ideen-branchen>
    <h2>{t('Interesting markets, firms and branches')}</h2>
    <p class="muted small">{t('Branches to look at. You decide what you follow and what you try in the example portfolio. Only observations of the prices, no advice.')}</p>
    <Seg label={t('Branch')} chips value={branche} options={BRANCHEN.map((b) => ({ key: b.key, name: t(b.name) }))} onchange={(k) => (branche = k)} />
    <p class="schnitt" data-branche-schnitt>
      {#if fertig && avgY != null}{t('{b}: average of the {n} firms, 12 months {y}, 1 month {m}', { b: aktName, n: zeilen.filter((z) => z.y1 != null).length, y: pr(avgY), m: pr(avgM) })}{:else if fertig}{t('{b}: no prices right now.', { b: aktName })}{:else}{t('Fetching prices …')}{/if}
    </p>
    <ul class="rows">
      {#each zeilen as z (z.symbol)}
        <li data-firma={z.symbol}>
          <div class="kopf">
            <span class="name"><b>{z.name}</b> <small class="muted">{z.symbol} · {t(z.land)}{z.a?.currency ? ` · ${z.a.currency}` : ''}</small></span>
            {#if z.a}
              <span class="zahlen num"><Spur points={spur(z.a.points)} /><span class="z"><b>{pr(z.m1)}</b><small class="muted">{t('1 mo|kurs')}</small></span><span class="z"><b>{pr(z.y1)}</b><small class="muted">{t('12 mo|kurs')}</small></span></span>
            {:else if z.a === null}
              <span class="muted small">{t('No prices for this firm right now.')}</span>
            {/if}
          </div>
          <div class="knoepfe">
            {#if istGemerkt(st, z.symbol)}
              <span class="gemerkt" data-gemerkt><Check size={16} aria-hidden="true" /> {t('Followed')}</span>
            {:else}
              <button type="button" class="btn sm" onclick={() => merken(z)} data-merken aria-label={t('Follow {name}', { name: z.name })}><Star size={14} aria-hidden="true" /> {t('Follow')}</button>
            {/if}
            <button type="button" class="btn sm" onclick={() => oeffne(z)} data-beispiel aria-label={t('Put {name} into the example portfolio', { name: z.name })}><Plus size={14} aria-hidden="true" /> {t('Into the example portfolio')}</button>
          </div>
        </li>
      {/each}
    </ul>
    <p class="muted small">{t('You follow {n} titles. Look at them, group them and add other firms by their symbol in «Markets».', { n: gemerkt })} <a href="#/kurse/maerkte" data-zu-maerkte>{t('Markets|kurs')}</a></p>
  </section>

  <section class="card i-karte" data-ideen-ideen>
    <h2>{t('Ideas from the prices')}</h2>
    <p class="muted small">{t('What stands out in the prices of the branch «{b}». An observation is not advice and says nothing about the future.', { b: aktName })}</p>
    {#if ideen.length}
      <ul class="ideenliste">
        {#each ideen as i (i.symbol)}
          <li data-idee={i.art}>
            {#if i.art === 'hoch'}{t('{name} is at its highest close of the last 12 months ({y} in 12 months).', { name: i.name, y: pr(i.y1) })}
            {:else if i.art === 'vorne'}{t('{name}: {y} in 12 months, clearly above the average of the branch ({a}).', { name: i.name, y: pr(i.y1), a: pr(i.avg) })}
            {:else}{t('{name} is {p} % below its highest close of the last 12 months.', { name: i.name, p: zahl(i.abstand, 0) })}{/if}
          </li>
        {/each}
      </ul>
    {:else if fertig}
      <p class="muted" data-ideen-leer>{t('Nothing stands out in this branch right now.')}</p>
    {:else}
      <p class="muted">{t('Fetching prices …')}</p>
    {/if}
  </section>
</div>

{#if sheet}
  <KaufSheet titel={sheet.titel} schluss={sheet.schluss} neu={!beispielVon(jr)} onkauf={kaufen} onclose={() => (sheet = null)} />
{/if}

<style>
  .ideen {
    display: grid;
    gap: var(--sp-4);
  }
  .i-karte {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .i-karte h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .muted {
    margin: 0;
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .schnitt {
    margin: 0;
    padding: var(--sp-2);
    background: var(--surface-2, var(--line));
    border-radius: var(--r-sm, 8px);
    font-weight: 600;
  }
  .rows,
  .ideenliste {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rows li {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-2) 0;
    border-bottom: 1px solid var(--line);
  }
  .ideenliste li {
    padding: var(--sp-1) 0;
  }
  .kopf {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: var(--sp-2);
  }
  .zahlen {
    display: flex;
    align-items: center;
    gap: var(--sp-4);
  }
  /* a number and its period stand one above the other, so «+2.8 %» never sticks to «12 Mt» of the next (Impeccable-Test Kursblick 01.01.2027, F8) */
  .z {
    display: grid;
    justify-items: end;
    line-height: 1.2;
    white-space: nowrap;
  }
  .knoepfe {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    align-items: center;
  }
  .gemerkt {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-1);
    color: var(--ink-2);
    padding: 0 var(--sp-2);
  }
</style>
