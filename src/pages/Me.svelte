<script>
  /**
   * v0.76.0 «Fünf Orte» 1 (Noah 10.10.2026, all a): «Ich», top right on every page, took the place of
   * the menu «More». First what you set for yourself (language, light or dark, colour world), then the
   * places of the app: home place, Inbox, notes, your data, what the app can do and has learned, help
   * and keyboard shortcuts. Numbers only where something waits (the Inbox, «Backup due»).
   * v0.77.0 KI-Helfer (K1a): its own row «Helfer» with the state (set up, switched off, paused, not set up).
   * v0.88.0 «Aufräumen und Ausprobieren» (Noah 0.88 alle a, mockups F, G): two rows «Clean up test data»
   * (how many found, the sheet archives them with Undo) and «Try it out» (the playground; the debrief's
   * «Lieber in der Spielwiese probieren» opens it here once).
   * Design-Refresh P9 (I1, Noah 12.10.2026 «Runde 16 freigegeben»): on top only what is due (Backup);
   * V6 (Plan 6): Tennis is no group of its own any more (its row sits under Settings), so there are four groups and
   * under each heading a sentence on how it stands.
   * then four groups as in the mockup: Data (Data and backup, Inbox, Notes), Settings (Appearance,
   * Home place, Language), The app (what it can do, help, Helper, what it has learned) and More (try it
   * out, clean up test data, report a problem). «Data and backup» is its own page now (#/me/data, I2),
   * the home place a window (I10). Everything that was here stays.
   * Bezahlen (mockup BZ1, Noah 14.10.2026 «1a», «bz freigeben»): last row of «The app», #/me/pay.
   * KT «Kacheln antippbar» (Noah 14.10.2026, 3a): under «Help and keyboard shortcuts» a row shows the
   * short intro of the start page again (lib/home/IntroKT.svelte).
   * «Inspiration» (UC2-1): a row under Notes, #/inspiration (on a phone the only way there).
   * Impeccable (Noah 18.10.2026 «alle a-d umsetzen»): on top the card «Waiting for you» (backup, inbox, bills,
   * a key that runs out), each line with its button; nothing open: one calm line. «Help» folds the handbook,
   * the shortcuts and the intro; «App maintenance» and «More» are folded heads (one tap opens them as before).
   * Impeccable Runde 2 (Noah 18.10.2026 21:46): the AI helper's line no longer sends you to Ich while you are on
   * Ich; «Payments» carries a grey «not active yet» (yellow only means «something to do»); «Lists and checks» is
   * one row under Settings (the checks are one tap deeper, on that page); «Appearance and handling» names the
   * start place too.
   */
  import HintCard from '../lib/pageinfo/HintCard.svelte';
  import PageMore from '../lib/pageinfo/PageMore.svelte';
  import TipLine from '../lib/pageinfo/TipLine.svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { LAST_BACKUP, backupDue } from '../lib/backup.js';
  import { demoState } from '../lib/demo.js';
  import { HOME_PLACE } from '../lib/know.js';
  import { t, tn, lang, setLang, num, locale } from '../lib/i18n.svelte.js';
  import { lookLine } from '../lib/theme.svelte.js';
  import { ops } from '../lib/bedienung.svelte.js';
  import { START_PLACES } from '../lib/bedienung.js';
  import Seg from '../lib/ui/Seg.svelte';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import HomePlaceSheet from '../lib/ich/HomePlaceSheet.svelte';
  import { Hourglass, Leaf, Trash2, Globe, Palette, House, Inbox, NotebookPen, Database, Info, Lightbulb, Keyboard, ChevronRight, ChevronDown, Archive, FlaskConical, TriangleAlert, Star, ListChecks, ClipboardList, History, CreditCard, Hand, BookOpen, LayoutGrid, Compass, ListTree, CircleHelp, Check, Bell, ListTodo, SlidersHorizontal, Scale, CalendarDays, BellRing, Mail, Backpack, Link2, Wrench, ExternalLink, CalendarClock, FolderOpen, Target, ShieldCheck, ShoppingCart, MessageCircle, FileText, TrendingUp, Headphones, Search as SearchIcon } from '@lucide/svelte';
  import { wide } from '../lib/media.svelte.js';
  import QuickLinks from '../lib/ui/QuickLinks.svelte';
  import { WHATS_NEW, shortVersion } from '../lib/whatsnew.js';
  import StravaConnect from '../lib/strava/StravaConnect.svelte';
  import { testDataState } from '../lib/testdatadb.js';
  import { resteState } from '../lib/testdata/reste.js';
  import { PLAY_WISH, DAYS } from '../lib/play.js';
  import { take } from '../lib/nav.js';
  import { movedHint } from '../lib/visitprefill.js';
  import { localDay } from '../lib/localday.js';
  import { INTRO_KEY } from '../lib/home/introkt.js';
  import TestDataSheet from '../lib/testdata/TestDataSheet.svelte';
  import RestSheet from '../lib/testdata/RestSheet.svelte';
  import PlaySheet from '../lib/testdata/PlaySheet.svelte';
  import MaintenanceCard from '../lib/maintenance/MaintenanceCard.svelte';
  import { listBills, billsSummary } from '../lib/pay/bills.js';
  import { formatAmount } from '../lib/pay/qrbill.js';
  import Btn from '../lib/ui/Btn.svelte';
  import VersionRow from '../lib/ich/VersionRow.svelte';
  import '../lib/ich/ich.css';
  import { agenda } from '../lib/agenda/client.svelte.js';
  import { docs as docList } from '../lib/docs/client.svelte.js';
  import { dueCount } from '../lib/docs.js';
  // Ich schlank: the documents moved to Planen › «Alles hier»; when one expires soon it waits here
  const docDue = $derived(dueCount(docList.list, localDay()));
  import { weight } from '../lib/weight.svelte.js';
  import { latestOf } from '../lib/weight.js';
  import { SYNC_WISH, NUDGE_KEY, needsNudge } from '../lib/sync/nudge.js';
  import { zustandRows } from '../lib/home/zustand.js';
  import { keepState, askKeep } from '../lib/storagekeep.js';

  // v0.125.0 A-J1: the hint «now under + New and at the bike» shows for 30 days from the first time
  const MOVED_KEY = 'aj1.problemMoved';
  const moved = (() => {
    let since = null;
    try {
      since = localStorage.getItem(MOVED_KEY);
    } catch {
      /* private mode: the hint just shows */
    }
    const m = movedHint(since, localDay());
    try {
      if (m.since !== since) localStorage.setItem(MOVED_KEY, m.since);
    } catch {
      /* ignore */
    }
    return m;
  })();

  const waitQ = liveQuery(async () => {
    const [notes, file, folder, n, demo, place, bikes, bills] = await Promise.all([db.notes.where('status').equals('open').count(), db.meta.get(LAST_BACKUP), db.meta.get('backupFolder'), db.items.count(), demoState(db), db.settings.get(HOME_PLACE), db.bikes.count(), listBills(db)]);
    const [cfg, nudge] = await Promise.all([db.meta.get('syncCfg'), db.meta.get(NUDGE_KEY)]);
    const last = [file?.at, folder?.lastWrite].filter(Boolean).sort().at(-1) ?? null;
    const due = backupDue(last);
    // Impeccable: what waits on top: the open bills. Keys with an end date never come here (Noah 20.10.2026
    // «nie im Front-End, höchstens unter Ich»): they show only in App maintenance below.
    return { inbox: notes, backup: n && !demo ? due.due : false, days: due.days, last, folder: !!folder?.name, home: place?.value?.name ?? '', demo: !!demo, hasData: !!n && !demo, play: !!demo?.play, bikes, bills: billsSummary(bills), sync: needsNudge({ items: n, demo: !!demo, cfg, nudge }) };
  });
  const testQ = liveQuery(() => testDataState(db));
  let tidyOpen = $state(false);
  const resteQ = liveQuery(() => resteState(db));
  let resteOpen = $state(false);
  // «Ausprobieren» (Noah 27.10.2026 «4a»): the wish may name the day of the example trip (play.js DAYS)
  const playWish = (v) => (DAYS.includes(v) ? v : v ? 'today' : null);
  let playDayWish = $state(playWish(take(PLAY_WISH)));
  let playOpen = $state(!!playDayWish);
  $effect(() => {
    const onPlay = () => {
      const d = playWish(take(PLAY_WISH));
      if (d) (playDayWish = d), (playOpen = true);
    };
    window.addEventListener('pg:play', onPlay);
    return () => window.removeEventListener('pg:play', onPlay);
  });
  // Wohnort (Noah 30.11.2026 «5a»): the search row «Wohnort» opens Ich with the window of the home place (#/me?wohnort)
  const askPlace = () => /^#\/me\?(.*&)?wohnort\b/.test(location.hash);
  let placeOpen = $state(askPlace());
  $effect(() => {
    const onHash = () => askPlace() && (placeOpen = true);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  });
  function closePlace() {
    placeOpen = false;
    if (askPlace()) history.replaceState(history.state, '', '#/me');
  }
  const keys = () => window.dispatchEvent(new Event('pg:keys'));
  // KT: false asks Today for the intro again (true = seen); then off to Today
  async function introAgain() {
    await db.settings.put({ key: INTRO_KEY, value: false });
    location.hash = '#/';
  }
  const version = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '';
  const sub = $derived([t('Settings and the app, only on this device'), version ? t('Version {v}', { v: version }) : ''].filter(Boolean).join(' · '));
  // Impeccable: «Waiting for you»: at most one line per kind, each with the button that does it
  let maintOpen = $state(false);
  let moreOpen = $state(false);
  const dateShort = (day) => new Date(`${day}T12:00:00`).toLocaleDateString(lang.v === 'de' ? 'de-CH' : 'en-GB', { day: 'numeric', month: 'short' });
  // Heute entdoppeln (Noah 30.11.2026 «3a»): what the app says about its own state (browser space, «keep my data») waits here now,
  // no longer in «Important today» on Heute
  let space = $state(null);
  let keep = $state('unknown');
  $effect(() => {
    navigator.storage?.estimate?.().then((e) => (space = e?.quota ? { used: e.usage ?? 0, quota: e.quota } : null), () => {});
    keepState().then((k) => (keep = k));
  });
  const stateRows = $derived(zustandRows({ storage: space, keep, hasData: !!$waitQ?.hasData }, { keepNow: async () => (keep = await askKeep()) }).filter((r) => r.key === 'z:space' || r.key === 'z:keep'));
  const waits = $derived.by(() => {
    const w = $waitQ;
    if (!w) return [];
    const out = [];
    // Impeccable 04.12.2026 (Punkt 8, Noah «1a»): «Backup: none yet» and «Data not kept yet» both talk about saving the data, so they are one line:
    // the backup button leads, «Keep my data» (the browser keeps the data) is the quiet second button of the same line
    const keepRow = stateRows.find((r) => r.key === 'z:keep');
    if (w.backup) out.push({ key: 'backup', icon: Database, text: w.days != null ? tn(w.days, 'Backup: the last one {n} day ago', 'Backup: the last one {n} days ago') : t('Backup: none yet'), sub: keepRow ? t('everything is only on this device, and the browser may delete it when the space runs low') : t('everything is only on this device'), label: t('Make a backup'), href: '#/me/data', skip: keepRow ? { label: keepRow.act.label, onclick: keepRow.act.run } : undefined });
    if (w.inbox) out.push({ key: 'inbox', icon: Inbox, text: tn(w.inbox, 'Inbox: {n} note to file', 'Inbox: {n} notes to file'), sub: t('Notes from on the way'), label: t('File'), href: '#/inbox' });
    if (w.bills.count) out.push({ key: 'bills', icon: CreditCard, text: tn(w.bills.count, 'Bills: {n} open', 'Bills: {n} open'), sub: `${formatAmount(w.bills.sum)} CHF${w.bills.next ? ` · ${t('due {date}', { date: dateShort(w.bills.next) })}` : ''}`, label: t('Open'), href: '#/me/pay/bills' });
    if (docDue) out.push({ key: 'docs', icon: FileText, text: tn(docDue, 'Documents: {n} expires soon', 'Documents: {n} expire soon'), sub: t('Passport, insurance, emergency sheet'), label: t('Open'), href: '#/me/docs' });
    // Noah 19.10.2026 «1a»: while the sync is off, a line with «Switch on» (it opens Data and backup at «Phone and computer»)
    if (w.sync) out.push({ key: 'sync', icon: Link2, text: t('Sync phone and computer: off'), sub: t('New entries stay on this device'), label: t('Switch on'), onclick: openSync, skip: { label: t('Only one device'), onclick: hideSync } });
    for (const r of stateRows) if (!(r.key === 'z:keep' && w.backup)) out.push({ key: r.key.replace('z:', ''), icon: Database, text: r.short, sub: r.text, label: r.act.label, href: r.act.href, onclick: r.act.run });
    return out;
  });
  function openSync() {
    try {
      localStorage.setItem(SYNC_WISH, '1');
    } catch {
      /* private mode: the page opens at the top */
    }
    location.hash = '#/me/data';
  }
  const hideSync = () => db.meta.put({ key: NUDGE_KEY, off: true, at: new Date().toISOString() });
  const lastLine = $derived($waitQ?.days != null ? ($waitQ.days === 0 ? t('Last backup today.') : tn($waitQ.days, 'Last backup {n} day ago.', 'Last backup {n} days ago.')) : '');
  // TR6: the weight, voluntary, only for watts per kg
  const weightLine = $derived.by(() => {
    const w = latestOf(weight.entries);
    const day = w ? new Date(`${w.day}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', day: 'numeric', month: 'short' }) : '';
    return w ? t('{kg} kg · {day} · only on this device', { kg: num(w.kg), day }) : t('Voluntary, for watts per kg · only on this device');
  });
  // Impeccable Runde 2: «Inter · Sage · Normal · Start: Today»
  const startName = $derived(t(START_PLACES.find((p) => p.key === ops.start)?.name ?? 'Today|place'));
  const lookSub = $derived([lookLine(t), t('Start: {place}', { place: startName })].filter(Boolean).join(' · '));
  const dataLine = $derived([t('Backup, restore, import'), $waitQ?.folder ? t('auto-backup set up') : ''].filter(Boolean).join(' · '));
  // «Ich» in four groups (Plan 6): under each heading one sentence says how that group stands
  const dataStand = $derived.by(() => {
    const w = $waitQ;
    if (!w) return '';
    // Browser-Rundgang 07.12.2026 (Punkt 7, Noah «ja»): «Backup: none yet» stood twice, in «Waiting for you» and here; when the top card says it, this line keeps only the rest
    if (waits.some((x) => x.key === 'backup')) return w.folder ? t('auto-backup set up') : '';
    const last = w.days == null ? t('Backup: none yet') : w.days === 0 ? t('Backup: the last one today') : tn(w.days, 'Backup: the last one {n} day ago', 'Backup: the last one {n} days ago');
    return [last, w.folder ? t('auto-backup set up') : ''].filter(Boolean).join(' · ');
  });
  const settingsStand = $derived([lang.v === 'de' ? 'Deutsch' : 'English', $waitQ?.home ? `${t('Home place')}: ${$waitQ.home}` : t('No home place yet')].join(' · '));
  const helpStand = $derived([version ? t('Version {v}', { v: version }) : '', t('New in {version}', { version: shortVersion(WHATS_NEW[0].version) })].filter(Boolean).join(' · '));
  const agendaOn = $derived(agenda.prefs.calendar || agenda.prefs.tasks);
</script>

<div class="mepage ich-page">
  <VeloHead title={t('Me|place')} {sub} place="me" />
  <!-- «Navigation verbessern» 4 (Noah «1-5a» 07.12.2026): the jump row «On this page» (Data · Settings · The app) stands first under the title,
       no longer behind «Waiting for you» and Strava, where Settings were below the first screen of a laptop -->
  <HintCard page="me" />
  <!-- «332 Use Cases» (Noah 26.10.2026 «tastenkürzel (unter ich), was mir gut tut» sichtbar) -->
  <QuickLinks label={t('On this page')} links={[{ key: 'wohl', href: '#/me/wohl', label: t('What is good for me') }, { key: 'keys', onclick: () => window.dispatchEvent(new Event('pg:keys')), label: t('Keyboard shortcuts') }]} />

  {#if $waitQ}
    <!-- I1, Impeccable: on top what waits, each line with its button; nothing open: one calm line -->
    {#if waits.length}
      <section class="ich-due waits" aria-labelledby="due-h" data-section="waiting">
        <h2 id="due-h">{t('Waiting for you')}</h2>
        <ul class="wl">
          {#each waits as w, i (w.key)}
            <li data-wait={w.key}>
              <span class="ich-ib"><w.icon size={18} aria-hidden="true" /></span>
              <span class="ich-m"><b>{w.text}</b><small>{w.sub}</small></span>
              <Btn kind={i === 0 ? 'hi' : 'normal'} class="sm" label={w.label} href={w.href} onclick={w.onclick} />
              {#if w.skip}<Btn kind="quiet" class="sm" label={w.skip.label} onclick={w.skip.onclick} data-wait-skip />{/if}
            </li>
          {/each}
        </ul>
      </section>
    {:else}
      <p class="card alldone" data-section="waiting"><Check size={20} aria-hidden="true" /><span>{t('All done.')}{lastLine ? ` ${lastLine}` : ''}</span></p>
    {/if}
  {/if}

  <!-- «Heute neu» A 5b: «Strava verbinden» lives here under Ich until connected or «Later» -->
  <StravaConnect wide={wide.matches} />
  <!-- «Mehr Inhalt» (Noah 15.10.2026, 1a–5a): the tip of the day, at the end the fold -->
  <TipLine page="me" name={t('Me|place')} />

  <div class="ich-cols">
    <div class="ich-main">
      <!-- UI-Ziele #6 (Noah 20.10.2026 «freigabe», 4a): Ich keeps data, settings and help. Freie Zeit, Alltag,
           Termine, Mail, Notizen, Eingang and Kompass are under Planen; Wi gaht's?, Erkenntnisse, Was mir gut tut
           and Gewicht under Auswerten; Material under Velos. One quiet line says where they went. -->
      <p class="card moved-to" role="note" data-me-moved><Info size={16} aria-hidden="true" /><span>{t('Looking for notes, appointments or the diary? They are under')} <a href="#/week">{t('Plan|place')}</a>{t('; your questions and weight under')} <a href="#/auswerten">{t('Analysis|place')}</a>{t(', the gear under')} <a href="#/gear">{t('Bikes|place')}</a>. {t('Everything else:')} <a href="#/me/karte">{t('Map of the app')}</a>, <a href="#/me/tools">{t('Toolbox')}</a>.</span></p>
      <section class="ich-sec" aria-labelledby="me-data-h">
        <div class="ich-h"><div><h2 id="me-data-h">{t('Data')}</h2>{#if dataStand}<p class="ich-hs" data-stand="data">{dataStand}</p>{/if}</div></div>
        <ul class="card ich-list">
          <li>
            <a class="ich-row" href="#/me/data">
              <span class="ich-ib"><Database size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Data and backup')}</b><small>{dataLine}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- package G #155: every connection in one place (Strava, Fitbit, Google, lake), with its switches -->
            <a class="ich-row" href="#/me/connections" data-row="connections">
              <span class="ich-ib"><Link2 size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Connections')}</b><small>{t('Strava, Fitbit, Google, lake: state and switches')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- Sitemap 24.11.2026 (Noah «K1-K9 … Ich aufräumen»): the documents are one tap from Ich, in Data -->
            <a class="ich-row" href="#/me/docs" data-me-row="docs">
              <span class="ich-ib"><FileText size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Documents')}</b><small>{t('IDs, insurance, warranties, travel: as PDF, also offline')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- «Zuletzt gelöscht» (Noah 23.11.2026 «1a»): what you deleted stays 30 days -->
            <a class="ich-row" href="#/me/trash" data-row="trash">
              <span class="ich-ib"><Trash2 size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Recently deleted')}</b><small>{t('Bring back what you deleted in the last 30 days')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>

      <!-- Ich aufräumen (Noah 24.11.2026): three rows became one; the three pages keep their addresses and lead to each other with «Weiter zu» -->
      <section class="ich-sec" aria-labelledby="me-rem-h">
        <div class="ich-h"><div><h2 id="me-rem-h">{t('Reminders')}</h2></div></div>
        <ul class="card ich-list">
          <li>
            <a class="ich-row" href="#/me/reminders" data-row="reminders">
              <span class="ich-ib"><Bell size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Reminders and alerts')}</b><small>{t('In the app, on the phone, weather warnings and news')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>

      <section class="ich-sec" aria-labelledby="me-set-h">
        <div class="ich-h"><div><h2 id="me-set-h">{t('Settings')}</h2><p class="ich-hs" data-stand="settings">{settingsStand}</p></div></div>
        <ul class="card ich-list">
          <li>
            <!-- v0.97.0 Design-Refresh R1: font, colour world, text size and light or dark on their own page -->
            <a class="ich-row" href="#/me/look">
              <span class="ich-ib"><Palette size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Appearance and handling')}</b><small>{lookSub}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- «Mehr selbst einstellen» (IS 254–258): the numbers of the app and the suggestions on or off -->
            <a class="ich-row" href="#/me/werte">
              <span class="ich-ib"><SlidersHorizontal size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Own values')}</b><small>{t('Packing step, backup reminder, bike check, care, cold')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- v0.134.0 «Listen und Typen» (LI1) and v0.111.0 the checks per trip type: Impeccable Runde 2, one row
                 until more lists come (the page holds both: categories and the checks) -->
            <a class="ich-row" href="#/me/lists">
              <span class="ich-ib"><ListChecks size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Lists and types')}</b><small>{t('Categories, evening-before and after-trip check')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <button type="button" class="ich-row" aria-haspopup="dialog" onclick={() => (placeOpen = true)}>
              <span class="ich-ib"><House size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Home place')}</b><small>{$waitQ?.home || t('Not set yet: for the weather of a ride from home')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </button>
          </li>
          <li class="ich-row ich-wrap lang">
            <span class="ich-ib"><Globe size={20} aria-hidden="true" /></span>
            <span class="ich-m"><b id="me-lang">{t('Language')}</b></span>
            <Seg labelledby="me-lang" full={false} value={lang.v} options={[{ key: 'de', name: 'Deutsch' }, { key: 'en', name: 'English' }]} onchange={setLang} />
          </li>
          <li>
            <a class="ich-row" href="#/me/suche" data-me-row="suche">
              <span class="ich-ib"><SearchIcon size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Search|page')}</b><small>{t('Speaking, and who answers in the search')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- Paket C «Ruhig und persönlich» (996 Ideen, Noah 24.10.2026 «5a»): workspace, calm view, letters, meaning -->
            <a class="ich-row" href="#/me/ruhig" data-row="ruhig">
              <span class="ich-ib"><Leaf size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Calm and personal')}</b><small>{t('Less app, letters to yourself, what you can do')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>
    </div>

    <div class="ich-side">
      <section class="ich-sec" aria-labelledby="me-app-h">
        <div class="ich-h"><div><h2 id="me-app-h">{t('Help|me')}</h2><p class="ich-hs" data-stand="help">{helpStand}</p></div></div>
        <ul class="card ich-list">
          <li>
            <!-- 25.11.2026: «Frag Gemini» was 4 taps from Heute once the search no longer shows the Assistant above a question; Ich -> Assistent -> tab is 3 -->
            <a class="ich-row" href="#/assistent" data-me-row="assistent">
              <span class="ich-ib"><MessageCircle size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Assistant')}</b><small>{t('Ask the app, ask Gemini, or let it help you plan. Free.')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <a class="ich-row" href="#/features">
              <span class="ich-ib"><Info size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Help and functions')}</b><small>{t('What the app can do, handbook, keyboard shortcuts, how it decides')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- «Karte der App» (Noah 28.10.2026 «1a und c und d alle»): every place with its functions and their path -->
            <a class="ich-row" href="#/me/karte" data-me-row="karte">
              <span class="ich-ib"><ListTree size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Map of the app')}</b><small>{t('Every place and what lives there')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- v0.110.0 Design-Refresh P10 (I11): Ich › Was ist neu -->
            <a class="ich-row" href="#/me/news">
              <span class="ich-ib"><Star size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('What is new')}</b><small>{t('New in {version}', { version: shortVersion(WHATS_NEW[0].version) })}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- «Neueste Version» (Noah 27.10.2026 «1-5 a»): this device's version, the online one, «Neueste laden» -->
            <VersionRow />
          </li>
          <li>
            <!-- «Verbesserungs-Logbuch» (Noah 21.11.2026 «freigabe»): write down what bothers you in the app -->
            <a class="ich-row" href="#/me/logbuch" data-row="logbuch">
              <span class="ich-ib"><NotebookPen size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Improvement log')}</b><small>{t('Write down what bothers you or is missing in the app')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- Paket R: what stays on the device, what the server keeps, costs, terms -->
            <a class="ich-row" href="#/me/privacy">
              <span class="ich-ib"><ShieldCheck size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Privacy and terms')}</b><small>{t('Free, your data stays with you')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          
          
          
          <!-- «Suche mit Sprache und Antworten» (Noah 21.10.2026 «5b»): microphone and who answers in the search -->
          
          <!-- «Meine KI-Projekte» (Noah 19.10.2026 «2a»): own links to AI projects and chats -->
          
          
          
          
          
        </ul>
      </section>

      <!-- «App-Wartung» (Noah 13.10.2026, BF7 BF8): Strava's free limits and the monthly check -->
      <MaintenanceCard fold bind:open={maintOpen} />

      <!-- Impeccable: «More» folded; its head says what is inside -->
      <details class="ich-sec fold" bind:open={moreOpen}>
        <summary class="ich-h fsum"><div><h2 id="me-more-h">{t('More')}</h2><p class="ich-hs">{t('Small apps, project shelf, AI projects, try it out')}</p></div><ChevronDown class="fchev" size={20} aria-hidden="true" /></summary>
        <ul class="card ich-list">
          <li>
            <a class="ich-row" href="#/me/apps">
              <span class="ich-ib"><LayoutGrid size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Small apps')}</b><small>{t('Own icon on the phone, same data')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- Paket N #68 (19.10.2026), P7 (0.184.0): Ich › Projekt-Ablage, everything about the app on one page -->
            <a class="ich-row" href="#/me/next" data-row="next">
              <span class="ich-ib"><FolderOpen size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Project shelf')}</b><small>{t('Ideas, the way, what waits for you')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- «Vereinfachen» 5: Ich › «Dreams, wishlist, ideas» (the page was reached only by the line of the newest update, so it fell out of 3 taps with the next one) -->
            <a class="ich-row" href="#/me/ideen" data-me-row="ideen">
              <span class="ich-ib"><Lightbulb size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Dreams, wishlist, ideas')}</b><small>{t('Everything you wish for and think of, in three words')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- «Vereinfachen» 9 (Noah 01.12.2026): what you did not open for a long time -->
            <a class="ich-row" href="#/me/selten" data-me-row="selten">
              <span class="ich-ib"><Hourglass size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Rarely used')}</b><small>{t('What you have not opened for a long time')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <a class="ich-row" href="#/me/ki-projekte" data-me-row="aiprojects">
              <span class="ich-ib"><MessageCircle size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('My AI projects')}</b><small>{t('Your own links to projects, threads and chats')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <!-- Klick-Rundgang Q05 (Noah 22.10.2026 «3a»): «App verkaufen» is dropped, so Angebote, Velomech und Guide
               and Bezahlen are no longer listed here; the pages stay reachable by address and search. -->
          <li>
            <button type="button" class="ich-row" data-me-row="play" onclick={() => (playOpen = true)} aria-haspopup="dialog">
              <span class="ich-ib"><FlaskConical size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Try it out')}</b><small>{$waitQ?.play ? t('The playground is running') : t('Playground: try everything, afterwards all is as before')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </button>
          </li>
          <li>
            <button type="button" class="ich-row" onclick={() => (tidyOpen = true)} aria-haspopup="dialog">
              <span class="ich-ib"><Archive size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Clean up test data')}</b><small>{$testQ?.found.n ? tn($testQ.found.n, '{n} thing with «test» in its name', '{n} things with «test» in their name') : $testQ?.tidied ? t('Archived; «Undo» is here') : t('Nothing with «test» in its name')}</small></span>
              {#if $testQ?.found.n}<span class="pill act num" aria-hidden="true">{$testQ.found.n}</span>{/if}
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </button>
          </li>
          <li>
            <button type="button" class="ich-row" data-me-row="reste" onclick={() => (resteOpen = true)} aria-haspopup="dialog">
              <span class="ich-ib"><Trash2 size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Test and example leftovers')}</b><small>{$resteQ?.n ? tn($resteQ.n, '{n} thing left: tours, rides, templates', '{n} things left: tours, rides, templates') : t('Nothing left over')}</small></span>
              {#if $resteQ?.n}<span class="pill act num" aria-hidden="true">{$resteQ.n}</span>{/if}
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </button>
          </li>
          <!-- until Woche › Alltag takes them (Sitemap 24.11.2026, step Woche): Kursblick and Offers and requests wait here, nothing falls away -->
          <li>
            <a class="ich-row" href="#/kurse" data-me-row="kurse">
              <span class="ich-ib"><TrendingUp size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Kursblick')}</b><small>{t('Gold and the SMI, with the close of the day before')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- «Hören» (Noah 05.12.2026 «2a»): the podcast library is a place under Ich -->
            <a class="ich-row" href="#/hoeren" data-me-row="hoeren">
              <span class="ich-ib"><Headphones size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Listen|place')}</b><small>{t('New podcast episodes for the topics of your app')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
          <li>
            <!-- Wegweiser (Noah 08.11.2026 «a»): Tennis is one place; V6 (Plan 6): the row sits under Settings, no group of its own -->
            <a class="ich-row" href="#/me/tennis" data-me-row="tennis">
              <span class="ich-ib"><CalendarClock size={20} aria-hidden="true" /></span>
              <span class="ich-m"><b>{t('Offers and requests')}</b><small>{t('Free times, link for parents, requests, customers')}</small></span>
              <ChevronRight class="ich-chev" size={20} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </details>
      <!-- v0.125.0 A-J1: «Report a problem» left Me; for 30 days a quiet line says where it is now (outside the fold) -->
      {#if $waitQ?.bikes && moved.show}
        <p class="moved" role="note"><TriangleAlert size={16} aria-hidden="true" /><span>{t('Looking for «Report a problem»? It is now under + New and at the bike:')} <a href="#/bikes?tab=care">{t('Bike care')}</a></span></p>
      {/if}
    </div>
  </div>

  <!-- Leitsatz (Noah «1a 2a» 08.12.2026): the guiding sentence of the app, one quiet paragraph at the end of the page (Content first: never above the content) -->
  <p class="leit" data-leitsatz>{t('No more forgotten rain jackets and empty batteries. The Packgenerator knows where you ride, what you need and when your chain wants oil. And with every ride, every night and every answer it gets to know you better, until it notices what does you good before you notice it yourself. And everything stays with you.')}</p>

  <PageMore page="me" name={t('Me|place')} />
  {#if tidyOpen}<TestDataSheet onclose={() => (tidyOpen = false)} />{/if}
  {#if resteOpen}<RestSheet onclose={() => (resteOpen = false)} />{/if}
  {#if playOpen}<PlaySheet running={!!$waitQ?.demo} day={playDayWish ?? 'today'} onclose={() => ((playOpen = false), (playDayWish = null))} />{/if}
  {#if placeOpen}<HomePlaceSheet current={$waitQ?.home || null} onclose={closePlace} />{/if}
</div>

<style>
  .leit {
    max-width: var(--w-text);
    margin: var(--sp-4) 4px var(--sp-4);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .moved {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 0 4px 24px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .moved :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  /* UI-Ziele #6: one quiet line where the moved rows went */
  .moved-to {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 0 0 var(--sp-4);
    padding: 10px 14px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .moved-to :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .mepage {
    max-width: 1100px;
  }
  .lang {
    min-height: 60px;
  }
  /* Impeccable «Waiting for you»: the lines one under the other on a phone, side by side on a computer */
  .waits {
    display: block;
  }
  .waits h2 {
    margin: 0 0 8px;
  }
  .wl {
    list-style: none;
    display: grid;
    gap: 0;
    margin: 0;
    padding: 0;
  }
  .wl li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    min-width: 0;
    padding: 10px 0;
  }
  .wl li + li {
    border-top: 1px solid var(--line);
  }
  .wl .ich-ib {
    background: var(--paper);
  }
  .wl .ich-m small {
    color: var(--ink-2);
  }
  .wl li > :global(.btn) {
    flex: none;
    min-width: 128px;
  }
  @media (max-width: 719px) {
    .wl li > :global(.btn) {
      min-width: 112px;
    }
  }
  @media (min-width: 1000px) {
    .wl {
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 0 24px;
    }
    .wl li {
      align-content: space-between;
    }
    .wl li + li {
      border-top: 0;
    }
  }
  .alldone {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 24px;
    padding: 14px 18px;
    color: var(--ink-2);
  }
  .alldone :global(svg) {
    flex: none;
    color: var(--ok);
  }
  /* Impeccable: folded heads («More») and the row «Help»: one tap opens them, the chevron turns */
  .fold > .fsum {
    min-height: var(--tap);
    align-items: center;
    cursor: pointer;
    list-style: none;
  }
  .fold > .fsum::-webkit-details-marker {
    display: none;
  }
  .fold > .fsum :global(.fchev) {
    flex: none;
    color: var(--ink-3);
    transition: transform 0.18s ease-out;
  }
  .fold[open] > .fsum :global(.fchev) {
    transform: rotate(180deg);
  }
  .fold:not([open]) {
    margin-bottom: 16px;
  }
  @media (prefers-reduced-motion: reduce) {
    .fold > .fsum :global(.fchev) {
      transition: none;
    }
  }
  /* A phone: the language choice under its name, the whole width. */
  @media (max-width: 719px) {
    .lang > :global(.seg) {
      flex-basis: 100%;
    }
  }
</style>
