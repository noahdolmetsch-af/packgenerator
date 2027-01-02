<script>
  /**
   * «Kursblick» Portfolio (Noah 23.11.2026 «kurskäufe und verkäufe loggen … fiktive käufe … digitaler twin meiner richtigen
   * portfolios», «ok freigabe»; PR 4 von 5): the journal. Portfolios (real ones, and any number of practice ones that are made up),
   * in each of them the buys, sales, dividends and splits one by one (day, pieces or grams, price, fee), the positions that follow
   * from them with the average price and the profit, and the way to take over what «My numbers» holds as an «opening» entry.
   *
   * PRIVATE: it all lives in the setting `kurse.journal` (src/lib/kurse/journal.js), on the devices, in the backup file and sealed
   * in the sync; the price server only hears the symbols of titles. A practice portfolio never counts for anything else. No advice:
   * only what the person wrote down and the prices of the day before. reihen: what the page has loaded (gold, usdchf, smi).
   */
  import { onMount, untrack } from 'svelte';
  import { Plus, Briefcase, Pencil, Trash2, ArrowUp, ArrowDown, Download, FileUp, Copy, FileDown, RotateCcw } from '@lucide/svelte';
  import Empty from '../ui/Empty.svelte';
  import Seg from '../ui/Seg.svelte';
  import Cols from '../ui/Cols.svelte';
  import MoreActions from '../ui/MoreActions.svelte';
  import GroupDeleteSheet from '../ui/GroupDeleteSheet.svelte';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import DepotSheet from './DepotSheet.svelte';
  import EintragSheet from './EintragSheet.svelte';
  import ListeSheet from './ListeSheet.svelte';
  import KopieSheet from './KopieSheet.svelte';
  import DepotVergleich from './DepotVergleich.svelte';
  import Kosten from './Kosten.svelte';
  import BankTabelle from './BankTabelle.svelte';
  import { depotTagesaenderung } from './tabelle.js';
  import EchterGewinn from './EchterGewinn.svelte';
  import DepotAnalyse from './DepotAnalyse.svelte';
  import { GEBUEHREN_KEY, liesGebuehren } from './kosten.js';
  import WunschIndex from './WunschIndex.svelte';
  import DepotIndex from './DepotIndex.svelte';
  import Tagebuch from './Tagebuch.svelte';
  import { wunschDepot } from './wunsch.js';
  import Verteilung from './Verteilung.svelte';
  import { meldung } from './meldungen.js';
  import { BANKNAME_KEY, leseBank, liesNamen, merkeNamen, alsListe, symbolFuer, gebuehrenAusNetto } from './bank.js';
  import { STEMPEL_KEY, liesStempel, auftragKosten } from './echtgewinn.js';
  import { BESTAND_KEY, lies as liesBestand } from './bestand.js';
  import {
    JOURNAL_KEY, GOLD, lies, neuesDepot, aendereDepot, loescheDepot, schiebeDepot, neuerEintrag, aendereEintrag, loescheEintrag, geordnet, rechne, kasse as kasseVon, bankKopf, kopiereDepot, exportListe, setzeDepotZurueck, leseListe, uebernimmListe, BEISPIEL, hatBeispiel, beispielDepot, bewerteRechnung, symbole, uebernehmen,
  } from './journal.js';
  import { ladeJournalPreise, ladeTitelReihe, preiseChf, schlussAm, titelText } from './preise.js';
  import { zahl, anzahl, vorzeichen, tagKurz } from './format.js';
  import { reihenId } from './maerkte.js';
  import { addDays } from './rechnen.js';

  // modus 'wunsch': the tab «Wish list» (Noah 30.11.2026 «1b»): only the example portfolio, with the index comparison below it
  let { reihen = {}, goldChf = [], modus = '' } = $props();
  const wunsch = $derived(modus === 'wunsch');

  let jr = $state.raw(lies(null));
  let best = $state.raw(liesBestand(null));
  let gebuehren = $state.raw(liesGebuehren(null)); // the fee table of «Costs at your bank», read here too for the real profit
  let bankNamen = $state.raw({}); // the symbols remembered for the names of the bank (Noah «1c» 27.12.2026), no amount in it
  let geladen = $state(false);
  let extra = $state.raw({});
  let gewaehlt = $state('');
  let depotEdit = $state.raw(null); // { depot } to change, { neu: true } to add
  let eintragEdit = $state.raw(null); // { eintrag } to change, { neu: true } to add
  let listeOffen = $state(false);
  let kopieOffen = $state.raw(null); // the portfolio to copy
  let depotLoeschen = $state.raw(null);

  const basis = $derived({ ...extra, ...reihen });
  const depot = $derived(wunsch ? wunschDepot(jr) : (jr.depots.find((d) => d.id === gewaehlt) ?? jr.depots[0] ?? null));
  const rechnung = $derived(depot ? rechne(depot.eintraege) : null);
  const titel = $derived(depot ? Object.keys(rechnung.positionen) : []);
  const preise = $derived(preiseChf(titel, basis));
  const wert = $derived(rechnung ? bewerteRechnung(rechnung, preise) : null);
  const kasse = $derived(depot && rechnung ? kasseVon(depot, rechnung) : null);
  // value of everything: the cash and the positions; null while a held title has no price
  const gesamtWert = $derived(kasse == null || !wert || wert.fehlt.length ? null : kasse + wert.wert);
  // the head of a real portfolio like the bank app (Noah 28.12.2026): available, change of the day, absolute performance, total value
  const kopf = $derived(depot?.art === 'echt' && rechnung && wert ? bankKopf(depot, rechnung, wert) : null);
  const tagAend = $derived(kopf && wert ? depotTagesaenderung(wert.positionen, basis) : null);
  const eintraege = $derived(depot ? geordnet(depot.eintraege).reverse() : []);
  // «My numbers» positions that are not in the journal yet (a position by hand has no pieces: nothing to take over)
  const alleEintraege = $derived(jr.depots.flatMap((d) => d.eintraege));
  const offen = $derived(best.posten.filter((p) => p.art !== 'hand' && !alleEintraege.some((e) => e.eroeffnung && e.quelle === p.id)));
  const vorschlaege = $derived([
    { key: GOLD, name: t('Gold') },
    ...[...new Set([...symbole(jr), ...best.posten.filter((p) => p.art === 'titel').map((p) => p.symbol)])].map((s) => ({ key: s, name: titelText(s, basis, t) })),
  ]);

  const chf = (v, dec = 0) => `CHF ${zahl(v, dec)}`;
  const tone = (v) => (!v ? '' : v > 0 ? 'up' : 'down');
  const pctText = (v) => (v == null ? '–' : `${vorzeichen(v, 1)} %`);
  const nameOf = (k) => titelText(k, basis, t);
  const einheit = (k) => (k === GOLD ? t('g') : t('pieces'));
  const ART = { kauf: 'Buy', verkauf: 'Sale', dividende: 'Dividend', split: 'Split' };

  async function persist(next) {
    jr = next;
    await db.settings.put({ key: JOURNAL_KEY, value: JSON.parse(JSON.stringify(next)) }).catch(() => {});
  }
  onMount(async () => {
    try {
      jr = lies((await db.settings.get(JOURNAL_KEY))?.value);
      best = liesBestand((await db.settings.get(BESTAND_KEY))?.value);
      bankNamen = liesNamen((await db.settings.get(BANKNAME_KEY))?.value);
      gebuehren = liesGebuehren((await db.settings.get(GEBUEHREN_KEY))?.value);
    } catch {
      /* nothing saved: no portfolio yet */
    }
    geladen = true;
  });
  $effect(() => {
    // fetch the prices of the titles the entries ask for, when they change or the page's own series arrive
    void jr;
    void reihen;
    if (geladen) untrack(async () => (extra = await ladeJournalPreise(jr, basis)));
  });

  // ---- portfolios
  async function saveDepot(d) {
    const e = depotEdit;
    const prev = jr;
    const r = e.depot ? aendereDepot(jr, e.depot.id, d) : neuesDepot(jr, d);
    if (r.error) return meldung(r.error);
    await persist(r.state);
    if (!e.depot) gewaehlt = r.depot.id;
    offerDone(e.depot ? t('Saved.') : t('Portfolio added.'), () => persist(prev));
    return '';
  }
  // the positions as a list for «Read in a list»: a file on the device, nothing is sent anywhere
  function exportiere(d) {
    const text = exportListe(d);
    if (!text) return offerDone(t('Nothing is held here, so there is nothing to export.'));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = `${d.name.replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'depot'}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    offerDone(t('Exported as a list: {n} titles.', { n: text.trim().split('\n').length - 1 }));
  }
  async function setzeZurueck(d) {
    const name = d.name;
    if ((await askDelete({ title: t('Reset «{name}»?', { name }), text: t('All entries go; the name and the start capital stay. You can undo this for a few seconds.'), label: t('Reset') })) !== 'delete') return;
    const prev = jr;
    const r = setzeDepotZurueck(jr, d.id);
    if (r.error) return offerDone(meldung(r.error));
    await persist(r.state);
    offerDone(t('"{name}" is reset.', { name }), () => persist(prev));
  }
  async function kopiere(d) {
    const prev = jr;
    const r = kopiereDepot(jr, kopieOffen.id, d);
    if (r.error) return r.error === 'name' ? meldung('name') : meldung(r.error);
    await persist(r.state);
    gewaehlt = r.depot.id;
    offerDone(t('Copied: "{name}".', { name: r.depot.name }), () => persist(prev));
    return '';
  }
  function frageDepotLoeschen(d) {
    depotLoeschen = d;
  }
  async function loescheDepotMit(d, to) {
    const prev = jr;
    const name = d.name;
    await persist(loescheDepot(jr, d.id, to ?? ''));
    gewaehlt = to ?? '';
    offerDone(t('"{name}" deleted.', { name }), () => persist(prev));
  }

  // ---- entries
  // the close of a title on a day (the series of the title and its rate are fetched when missing)
  async function kursAm(key, tag) {
    let b = basis;
    if (key !== GOLD && !b[reihenId(key)]) {
      b = await ladeTitelReihe(key, b);
      extra = { ...extra, ...b };
    }
    return schlussAm(key, tag, b);
  }
  const zuvielText = (gehalten) => t('You hold {n} at that day, so this sale is too big. Write the buy first, or a smaller amount.', { n: anzahl(gehalten, 4) });
  async function saveEintrag(d) {
    const e = eintragEdit;
    const prev = jr;
    const r = e.eintrag ? aendereEintrag(jr, depot.id, e.eintrag.id, d) : neuerEintrag(jr, depot.id, d);
    if (r.error === 'zuviel') return zuvielText(r.gehalten);
    if (r.error) return meldung(r.error);
    await persist(r.state);
    offerDone(e.eintrag ? t('Saved.') : t('Written down.'), () => persist(prev));
    return '';
  }
  async function removeEintrag(e) {
    const name = `${t(ART[e.art])} · ${tagKurz(e.tag)}`;
    if ((await askDelete({ title: t('Delete «{name}»?', { name }), text: t('Only this entry goes. You can undo this for a few seconds.') })) !== 'delete') return;
    await deleteWithUndo({
      run: async () => {
        const prev = jr;
        await persist(loescheEintrag(jr, depot.id, e.id));
        return prev;
      },
      undo: (prev) => persist(prev),
      text: t('"{name}" deleted.', { name }),
      name,
    });
  }

  // ---- the example portfolio: invented pieces, bought on a day some weeks back at that day's close
  let beispielBusy = $state(false);
  async function legBeispielAn() {
    if (beispielBusy) return;
    beispielBusy = true;
    try {
      const tag = addDays(localDay(), -BEISPIEL.tage);
      const zeilen = [];
      for (const z of leseListe(BEISPIEL.liste).zeilen) zeilen.push({ ...z, preis: (await kursAm(z.titel, tag).catch(() => null))?.preis ?? null });
      const prev = jr;
      const r = beispielDepot(jr, wunsch ? t('Wish list') : t('Example portfolio'), zeilen, tag);
      if (r.error === 'leer') return offerDone(t('The prices did not come. Try again in a moment.'));
      if (r.error) return offerDone(meldung(r.error));
      await persist(r.state);
      gewaehlt = r.depot.id;
      offerDone(t('Example portfolio added: made-up pieces, bought {n} days ago at the close of that day.', { n: BEISPIEL.tage }), () => persist(prev));
    } finally {
      beispielBusy = false;
    }
  }

  // ---- a list read in (title;pieces;price;fee)
  async function leseEin(text, tag, symbole = {}, netto = null) {
    let zeilen;
    const bank = leseBank(text);
    if (bank.zeilen.length) {
      // the transactions of a bank app: each name gets its symbol once and it is remembered (a name and a symbol, no amount)
      const m = merkeNamen(bankNamen, symbole, bank.zeilen);
      if (m.fehlt) return t('Give each name its symbol first.');
      bankNamen = m.namen;
      await db.settings.put({ key: BANKNAME_KEY, value: JSON.parse(JSON.stringify(m.namen)) }).catch(() => {});
      // the fees of the buys from the net amount of the bank (Noah «a» 27.12.2026), shared by what each order would cost by the fee table and the stamp duty
      let ausNetto = [];
      if (Number.isFinite(netto)) {
        const st = liesStempel((await db.settings.get(STEMPEL_KEY).catch(() => null))?.value);
        const schaetze = (z) => auftragKosten(gebuehren, st, symbolFuer(m.namen, z.name), z.menge * z.preis);
        const g = gebuehrenAusNetto(bank.zeilen, { netto, zahlungen: bank.zahlungen }, schaetze);
        if (!g.fehler) ausNetto = g.gebuehren;
      }
      zeilen = alsListe(bank.zeilen, m.namen, ausNetto);
    } else zeilen = leseListe(text).zeilen;
    if (!zeilen.length) return meldung('liste');
    // the lines without a price get the close of the day (one title after the other: the service is asked for each symbol once)
    const mitPreis = [];
    for (const z of zeilen) {
      if (z.preis) mitPreis.push(z);
      else mitPreis.push({ ...z, preis: (await kursAm(z.titel, z.tag ?? tag).catch(() => null))?.preis ?? null });
    }
    const prev = jr;
    const r = uebernimmListe(jr, depot.id, mitPreis, tag);
    if (r.error) return meldung(r.error);
    if (!r.neu) return t('Nothing new was read in: {n} titles were already there or have no price.', { n: r.schon.length + r.ohnePreis.length });
    // the payments of the bank text are what was paid in (Noah 28.12.2026): written once into a real portfolio that has no paid-in amount yet
    const einz = depot.art === 'echt' && !(depot.einbezahlt > 0) && bank.zahlungen > 0 ? Math.round(bank.zahlungen * 100) / 100 : 0;
    await persist(einz ? { ...r.state, depots: r.state.depots.map((d) => (d.id === depot.id ? { ...d, einbezahlt: einz } : d)) } : r.state);
    const rest = r.schon.length + r.ohnePreis.length;
    if (einz) offerDone(t('Read in: {n} entries. The payments of the bank text, CHF {sum}, are your paid-in amount now.', { n: r.neu, sum: zahl(einz, 2) }), () => persist(prev));
    else offerDone(rest ? t('Read in: {n} entries; {m} left out (already there or no price).', { n: r.neu, m: rest }) : t('Read in: {n} entries.', { n: r.neu }), () => persist(prev));
    return '';
  }

  // ---- take over «My numbers»
  async function uebernimm() {
    const prev = jr;
    const r = uebernehmen(jr, best, localDay(), { depotId: depot?.art === 'echt' ? depot.id : '', name: t('My portfolio') });
    if (!r.neu) return offerDone(t('There was nothing new to take over.'));
    await persist(r.state);
    gewaehlt = r.depotId;
    offerDone(t('Taken over: {n} entries. «My numbers» stays as it was.', { n: r.neu }), () => persist(prev));
  }

  const eintragText = (e) => {
    if (e.art === 'dividende') return chf(e.betrag, 2);
    if (e.art === 'split') return t('pieces × {f}', { f: anzahl(e.faktor, 6) });
    return `${anzahl(e.menge, 4)} ${einheit(e.titel)} × ${chf(e.preis, 2)}${e.gebuehr ? ` · ${t('fee {f}', { f: chf(e.gebuehr, 2) })}` : ''}`;
  };
</script>

{#snippet uebernahme()}
  {#if offen.length}
    <section class="card p-karte" data-uebernahme>
      <h2>{t('Your holdings from «My numbers»')}</h2>
      <p class="muted">{tn(offen.length, '{n} position can be taken over as an «opening» entry.', '{n} positions can be taken over as «opening» entries.')}</p>
      <p class="muted small">{t('«My numbers» stays as it is. You can undo the takeover for a few seconds.')}</p>
      <button type="button" class="btn" onclick={uebernimm} data-uebernehmen><Download size={16} aria-hidden="true" /> {t('Take over')}</button>
    </section>
  {/if}
{/snippet}

{#if !geladen}
  <p class="muted" role="status">{t('Loading …')}</p>
{:else if !depot && wunsch}
  <Empty
    icon={Briefcase}
    title={t('No wish list yet')}
    text={t('Your wish list is a practice portfolio with made-up pieces of well-known titles and a start capital. Kursblick follows what would have happened and compares it with the index.')}
    action={{ label: t('New wish list'), onclick: legBeispielAn }}
  />
{:else if !depot}
  <Empty
    icon={Briefcase}
    title={t('No portfolio yet')}
    text={t('Write down your buys and sales and Kursblick follows them: value, average price and profit. You can also make up a practice portfolio to follow what would have happened.')}
    action={{ label: t('Add a portfolio'), onclick: () => (depotEdit = { neu: true }) }}
    action2={{ label: t('Try an example portfolio'), onclick: legBeispielAn }}
  />
  {@render uebernahme()}
{:else}
  {#if !wunsch}
    <!-- the choice of a portfolio only when there are several; the two buttons are small and stand in one row (Impeccable-Test Kursblick 01.01.2027, F2) -->
    <div class="p-depots" data-depots>
      {#if jr.depots.length > 1}
        <Seg label={t('Portfolio')} value={depot.id} options={jr.depots.map((d) => ({ key: d.id, name: d.art === 'uebung' ? `${d.name} · ${t('Practice')}` : d.name }))} onchange={(k) => (gewaehlt = k)} />
      {/if}
      <div class="p-depot-knoepfe">
        <button type="button" class="btn sm" onclick={() => (depotEdit = { neu: true })} data-depot-neu><Plus size={14} aria-hidden="true" /> {t('Portfolio')}</button>
        {#if !hatBeispiel(jr)}<button type="button" class="btn sm" onclick={legBeispielAn} disabled={beispielBusy} data-beispiel-neu>{t('Example portfolio')}</button>{/if}
      </div>
    </div>
  {/if}

  <section class="card p-karte" data-depot={depot.id}>
    <div class="p-kopf">
      <h2>{depot.name}{#if depot.art === 'uebung'}{' '}<small class="badge" data-uebung>{t('Practice')}</small>{/if}</h2>
      <MoreActions
        small
        title={depot.name}
        label={t('More for {what}', { what: depot.name })}
        actions={[
          { name: t('Change'), explain: t('name or kind'), icon: Pencil, run: () => (depotEdit = { depot }) },
          { name: t('Copy'), explain: t('with all entries or up to a day'), icon: Copy, run: () => (kopieOffen = depot) },
          { name: t('Export as list'), explain: t('a file with your positions'), icon: FileDown, run: () => exportiere(depot) },
          { name: t('Reset'), explain: t('removes all entries, keeps the start capital'), icon: RotateCcw, run: () => setzeZurueck(depot) },
          ...(jr.depots[0]?.id !== depot.id ? [{ name: t('Up'), explain: t('one place up in the list'), icon: ArrowUp, run: () => persist(schiebeDepot(jr, depot.id, -1)) }] : []),
          ...(jr.depots.at(-1)?.id !== depot.id ? [{ name: t('Down'), explain: t('one place down in the list'), icon: ArrowDown, run: () => persist(schiebeDepot(jr, depot.id, 1)) }] : []),
          { name: t('Delete'), explain: t('asks where the entries go'), icon: Trash2, run: () => frageDepotLoeschen(depot) },
        ]}
      />
    </div>
    {#if depot.art === 'uebung'}<p class="muted small">{t('This portfolio is made up: it never counts for your whole picture, your goals or your rules.')}</p>{/if}

    {#if kasse != null}
      <p class="big num" data-gesamtwert>{gesamtWert == null ? '–' : chf(gesamtWert)}</p>
      <dl class="rech" data-start>
        <div><dt>{t('Start capital')}</dt><dd class="num">{chf(depot.start)}</dd></div>
        <div><dt>{t('Cash')}</dt><dd class="num {kasse < 0 ? 'down' : ''}" data-kasse>{chf(kasse)}</dd></div>
        <div><dt>{t('Positions now')}</dt><dd class="num" data-wert>{wert?.fehlt.length ? '–' : chf(wert?.wert ?? 0)}</dd></div>
        <div class="sum"><dt>{t('Change since the start')}</dt><dd class="num {tone(gesamtWert == null ? 0 : gesamtWert - depot.start)}" data-seit-start>{gesamtWert == null ? '–' : `${vorzeichen(gesamtWert - depot.start, 0)} CHF · ${pctText(((gesamtWert - depot.start) / depot.start) * 100)}`}</dd></div>
      </dl>
      {#if kasse < 0}<p class="muted small warn" data-kasse-minus>{t('You bought for more than the start capital: the cash is below zero. Nothing is blocked; change the start capital or the entries if that is not what you meant.')}</p>{/if}
    {/if}
    {#if kopf}
      <p class="big num" data-gesamtwert>{kopf.total == null ? '–' : chf(kopf.total, 2)}</p>
      <dl class="rech" data-kopf>
        <div><dt>{t('Available amount')}</dt><dd class="num {kopf.verfuegbar < 0 ? 'down' : ''}" data-kopf-verfuegbar>{chf(kopf.verfuegbar, 2)}</dd></div>
        <div><dt>{t('Positions now')}</dt><dd class="num" data-kopf-positionen>{kopf.positionen == null ? '–' : chf(kopf.positionen, 2)}</dd></div>
        <div><dt>{t('Paid in')}</dt><dd class="num" data-kopf-einbezahlt>{chf(kopf.einbezahlt, 2)}</dd></div>
        <div><dt>{t('Change of the day')}</dt><dd class="num {tone(tagAend?.chf)}" data-kopf-tag>{tagAend ? `${vorzeichen(tagAend.chf, 2)} CHF · ${pctText(tagAend.pct)}` : '–'}</dd></div>
        <div class="sum"><dt>{t('Absolute performance')}</dt><dd class="num {tone(kopf.performance)}" data-kopf-performance>{kopf.performance == null ? '–' : `${vorzeichen(kopf.performance, 2)} CHF · ${pctText(kopf.performancePct)}`}</dd></div>
      </dl>
      {#if kopf.verfuegbar < 0}<p class="muted small warn" data-kopf-minus>{t('More was bought than paid in: the available amount is below zero. Change «Paid in so far» if payments are missing.')}</p>{/if}
    {/if}
    {#if !depot.eintraege.length}
      <p class="muted" data-depot-leer>{t('Nothing written down here yet. Write down a buy and the value and the profit show.')}</p>
    {:else}
      {#if kasse == null && !kopf}<p class="big num" data-wert>{wert.fehlt.length ? '–' : chf(wert.wert)}</p>{/if}
      <dl class="rech">
        <div><dt>{t('Paid in total')}</dt><dd class="num">{chf(wert.eingesetzt)}</dd></div>
        {#if wert.erloes}<div><dt>{t('Received from sales')}</dt><dd class="num">{chf(wert.erloes)}</dd></div>{/if}
        {#if wert.dividenden}<div><dt>{t('Dividends')}</dt><dd class="num">{chf(wert.dividenden)}</dd></div>{/if}
        {#if wert.realisiert}<div><dt>{t('Profit from sales')}</dt><dd class="num {tone(wert.realisiert)}">{vorzeichen(wert.realisiert, 0)} CHF</dd></div>{/if}
        <div class="sum"><dt>{t('Profit or loss')}</dt><dd class="num {tone(wert.gesamt)}" data-gesamt>{wert.gesamt == null ? '–' : `${vorzeichen(wert.gesamt, 0)} CHF · ${pctText(wert.gesamtPct)}`}</dd></div>
      </dl>
      {#if wert.fehlt.length}<p class="muted small" data-preis-fehlt>{t('No price right now for {what}: the value and the profit wait for it.', { what: wert.fehlt.map(nameOf).join(', ') })}</p>{/if}
    {/if}
  </section>

  {#if wert?.positionen.length}
    <BankTabelle positionen={wert.positionen} reihen={basis} {nameOf} {einheit} />
  {/if}

  <!-- two columns on a computer (Impeccable-Test Kursblick 01.01.2027, F2), one column on a phone in this order: what the position earned, what you wrote down, then the looking-at -->
  <Cols min={420} gap="var(--sp-4)" rowGap="var(--sp-4)" data-p-spalten>
    <div class="p-spalte">
      {#if wert?.positionen.length && depot.art === 'echt'}<EchterGewinn {depot} positionen={wert.positionen} {gebuehren} {nameOf} />{/if}

    <section class="card p-karte" data-journal>
      <div class="p-kopf">
        <h2>{t('Journal')}</h2>
        <div class="p-knoepfe">
          <button type="button" class="btn" onclick={() => (listeOffen = true)} data-liste-neu><FileUp size={16} aria-hidden="true" /> {t('Read in a list')}</button>
          <button type="button" class="btn hi" onclick={() => (eintragEdit = { neu: true })} data-eintrag-neu><Plus size={16} aria-hidden="true" /> {t('Write down')}</button>
        </div>
      </div>
      {#if !eintraege.length}
        <p class="muted">{t('Every buy, sale, dividend and split you write down shows here, the newest first.')}</p>
      {:else}
        <ul class="j-liste">
          {#each eintraege as e (e.id)}
            <li class="j-zeile" data-eintrag={e.id}>
              <div class="j-text">
                <b>{tagKurz(e.tag)}{' · '}{t(ART[e.art])}{' · '}{nameOf(e.titel)}{#if e.eroeffnung}{' '}<small class="badge">{t('Opening')}</small>{/if}</b>
                <small class="muted num">{eintragText(e)}</small>
                {#if e.warum}<small class="j-warum" data-eintrag-warum-text>«{e.warum}»</small>{/if}
                {#if e.id in rechnung.zuviel}<small class="warn" data-zuviel>{t('More sold than held that day ({n}). Check the entries.', { n: anzahl(rechnung.zuviel[e.id], 4) })}</small>{/if}
                {#if e.ohneTag}<small class="muted">{t('The day of the purchase was not known: it counts from this day.')}</small>{/if}
              </div>
              <MoreActions
                small
                title={`${tagKurz(e.tag)} · ${t(ART[e.art])}`}
                label={t('More for {what}', { what: `${tagKurz(e.tag)} ${t(ART[e.art])}` })}
                actions={[
                  { name: t('Change'), explain: t('day, amount, price or fee'), icon: Pencil, run: () => (eintragEdit = { eintrag: e }) },
                  { name: t('Delete'), explain: t('only this entry goes'), icon: Trash2, run: () => removeEintrag(e) },
                ]}
              />
            </li>
          {/each}
        </ul>
      {/if}
    </section>

      <Kosten {depot} onchange={(next) => (gebuehren = next)} />
      {@render uebernahme()}
    </div>
    <div class="p-spalte">
      {#if wunsch}<WunschIndex {depot} {basis} />{:else}<DepotIndex {depot} {basis} {wert} />{/if}
      {#if wert?.positionen.length && !wunsch && !wert.fehlt.length}<DepotAnalyse positionen={wert.positionen} reihen={basis} {nameOf} />{/if}
      <Tagebuch {depot} {basis} />
      {#if jr.depots.length > 1 && !wunsch}<DepotVergleich {jr} {basis} aId={depot.id} />{/if}
      {#if !wunsch}<Verteilung {jr} {basis} {goldChf} />{/if}
    </div>
  </Cols>
{/if}

{#if geladen && !wunsch && !depot}
  <Verteilung {jr} {basis} {goldChf} />
{/if}

<p class="muted small hinweis" data-hinweis>{t('Only what you wrote down and the prices of the day before. No forecast, no investment advice. Everything stays on your devices.')}</p>

{#if depotEdit}
  <DepotSheet depot={depotEdit.depot ?? null} onsave={saveDepot} onclose={() => (depotEdit = null)} />
{/if}
{#if eintragEdit && depot}
  <EintragSheet eintrag={eintragEdit.eintrag ?? null} titel={GOLD} {vorschlaege} kurs={kursAm} onsave={saveEintrag} onclose={() => (eintragEdit = null)} />
{/if}
{#if kopieOffen}
  <KopieSheet depot={kopieOffen} onsave={kopiere} onclose={() => (kopieOffen = null)} />
{/if}
{#if listeOffen && depot}
  <ListeSheet uebung={depot?.art === 'uebung'} namen={bankNamen} onsave={leseEin} onclose={() => (listeOffen = false)} />
{/if}
{#if depotLoeschen}
  <GroupDeleteSheet
    title={t('Delete portfolio «{name}»?', { name: depotLoeschen.name })}
    count={depotLoeschen.eintraege.length}
    what={(n) => tn(n, '{n} entry', '{n} entries')}
    none={t('Delete them with it')}
    noneHint={t('The entries go with the portfolio; Undo brings them back.')}
    targets={jr.depots.filter((d) => d.id !== depotLoeschen.id).map((d) => ({ id: d.id, name: d.name }))}
    empty={t('The portfolio is empty.')}
    onconfirm={(to) => loescheDepotMit(depotLoeschen, to)}
    onclose={() => (depotLoeschen = null)}
  />
{/if}

<style>
  .p-depots {
    display: grid;
    gap: var(--sp-2);
  }
  .p-depot-knoepfe {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .p-spalte {
    display: grid;
    gap: var(--sp-4);
    align-content: start;
    min-width: 0;
  }
  .p-karte {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-4);
  }
  .p-karte h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .p-kopf {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--sp-2);
  }
  p {
    margin: 0;
  }
  .muted {
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
  .big {
    font-size: var(--fs-num);
    font-weight: 700;
    line-height: 1.1;
  }
  .up {
    color: var(--ok);
  }
  .down {
    color: var(--bad);
  }
  .badge {
    padding: 1px var(--sp-2);
    border-radius: var(--r-ctl);
    background: var(--accent-soft);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .p-knoepfe {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    justify-content: flex-end;
  }
  .warn {
    color: var(--warn);
  }
  .rech {
    display: grid;
    gap: var(--sp-1);
    margin: 0;
  }
  .rech div {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--sp-3);
  }
  .rech dt,
  .rech dd {
    margin: 0;
  }
  .rech dd {
    margin-inline-start: auto;
    text-align: right;
    white-space: nowrap;
  }
  .rech .sum {
    border-top: 1px solid var(--line);
    padding-top: var(--sp-1);
    font-weight: 700;
  }
  .j-liste {
    display: grid;
    gap: var(--sp-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .j-zeile {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--sp-2);
    padding-bottom: var(--sp-2);
    border-bottom: 1px solid var(--line);
  }
  .r {
    text-align: right;
    font-size: var(--fs-small);
  }
  .j-text {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .j-warum {
    font-style: italic;
    color: var(--ink-2);
  }
  .hinweis {
    padding: 0 var(--sp-1);
  }
</style>
