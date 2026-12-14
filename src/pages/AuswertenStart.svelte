<script>
  import AreaTile from '../lib/ui/AreaTile.svelte'; // «Bereichs-Symbol vor dem Titel» (Noah «1-5a» 13.12.2026)
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  /**
   * «Aktiv neu» (Noah 22.10.2026, spec «Aktiv-Bereich: Beschreibung», «Aktiv ist zum Machen, Auswerten zum
   * Anschauen»): the start of the place «Auswerten» (#/auswerten). What was below «Heute abhaken» on the old
   * Aktiv start moved here: the form card on top, «Aktivitäten von heute», «Im Fokus», «Überblick» and «Letzte
   * 7 Tage» (Overview), «Wi gaht's?» with today's values and the 7 days, then the tip of the day, «Das kann die App
   * hier» and the tiles. The tabs above lead to the pages (Form und Erholung, Körperwerte, Fahrten, Haken ausgewertet,
   * Gipfelbuch, …; lib/nav.js PLACE_TABS.analysis). «Auswerten aufräumen» (Noah 07.11.2026 «4a»): the six link cards
   * that doubled the tabs (Ideen, Meilensteine, Trophäen, Impulse, Gipfelbuch, Haken ausgewertet) are gone.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { averages, averagesBetween, checkOf, FIXED } from '../lib/flowcheck.js';
  import { waitingThisMonth } from '../lib/kmbook.js';
  import { CHECK_HASH } from '../lib/strava/client.svelte.js';
  import Sec from '../lib/flow/kit/Sec.svelte';
  import Overview from '../lib/flow/garmin/Overview.svelte';
  import BereitZeile from '../lib/flow/form/BereitZeile.svelte'; // «Bereit nur an einem Ort» (Noah «1 ja» 14.12.2026): the card stands on Stand
  import PeriodLine from '../lib/flow/PeriodLine.svelte';
  import { period, enterPage } from '../lib/flow/zeitraum.svelte.js';
  import { rangeOf, labelOf } from '../lib/flow/zeitraum.js';
  import TipLine from '../lib/pageinfo/TipLine.svelte';
  import PageMore from '../lib/pageinfo/PageMore.svelte';
  import PageTiles from '../lib/sk/PageTiles.svelte';
  import { localDay } from '../lib/localday.js';
  import { t, tn, lang, locale } from '../lib/i18n.svelte.js';
  import { cols } from '../lib/media.svelte.js';

  enterPage('start');
  const today = localDay();
  const q = liveQuery(async () => {
    const [checks, kmBook] = await Promise.all([db.flowChecks.toArray(), db.kmBook.toArray()]);
    return { checks, kmBook };
  });
  const data = $derived($q);
  // 0.136.0: Strava rides of this month without a bike wait in «Zum Prüfen» and count after «Passt»
  const kmWaiting = $derived(waitingThisMonth(data?.kmBook ?? [], today));
  /* WG: the daily check is «Wi gaht's?»; here today's values and the mean of 7 days */
  const check = $derived(checkOf(data?.checks.find((c) => c.day === today), today));
  const known = $derived(FIXED.some((f) => check[f.key] != null));
  // «Zeitraum» (Noah 05.11.2026 «1a 2b 3a 4a»): the switch on top; the list of the sports and the mean of the questions follow it
  const win = $derived(rangeOf(period, today));
  const week = $derived(period.mode === 'week' && win.now);
  const title = $derived(period.mode === 'all' ? t('All time') : labelOf(period, today, locale()));
  const range = $derived({ from: win.from, to: win.to, week, title });
  const avg = $derived(week ? averages(data?.checks ?? [], today, 7) : averagesBetween(data?.checks ?? [], win.from, win.to));
  // one decimal like every number of the app (de-CH: «6.4», never «6,4»)
  const n1 = (v) => (v == null ? '–' : v.toLocaleString(lang.v === 'de' ? 'de-CH' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
</script>

{#snippet waiting()}
  {#if kmWaiting}<a class="kmwait" href={CHECK_HASH} data-km-waiting>{tn(kmWaiting, '{n} Strava ride without a bike waits in «To check»: it counts after «Fits»', '{n} Strava rides without a bike wait in «To check»: they count after «Fits»')} ›</a>{/if}
{/snippet}

<!-- «Zeitraum» (Noah 24.11.2026 «1-5a»): one line right above «Overview and last 7 days»; «Change» unfolds the known switch -->
{#snippet zeitraum()}
  <PeriodLine {today} />
{/snippet}

<div class="aus" data-page="auswerten">
  <header class="ph">
    <h1 class="title" data-page-title><AreaTile place="analysis" />{t('Overview|tab')}</h1>
    <p class="sub">{t('Form, body values, rides and what you ticked.')}</p>
    <!-- «Sportjahr» (Noah 21.11.2026 «1 a dann b»): one quiet line, not a tab (the tabs of Auswerten may not grow).
         «Knapper Seitenkopf» (Noah 23.11.2026 «3a»): one sentence; the way to «Heute abhaken» stands in the same line -->
    <p class="sjl"><a href="#/auswerten/sportjahr" data-sportjahr-link>{t('Sports year')} ›</a><a href="#/flow" data-aktiv-link>{t('Tick off today')} ›</a></p>
  </header>
  <!-- «Form und Erholung» (Noah 20.10.2026 «2b 3a»): the readiness of today, directly under the title (Noah 24.11.2026 «1-5a»: the answer of the day first).
       «Bereit nur an einem Ort» (Noah «1 ja» 14.12.2026): the card stands only on Stand; here one quiet line leads there -->
  <BereitZeile {today} />
  <div class="lay">
    <div class="col">
      <!-- Garmin-Übersicht (Noah 20.10.2026 «1:1 nachbauen»): today, «Im Fokus», «Überblick» and «Letzte 7 Tage» -->
      <!-- «Computer-Breite» (Noah 26.10.2026 «2a»): in two columns «Letzte 7 Tage» stands right, under «Wi gaht's?» -->
      <Overview {today} {range} part={cols.matches ? 'main' : 'all'} lead={zeitraum}>{#if !cols.matches}{@render waiting()}{/if}</Overview>
    </div>
    <aside class="col">
      <Sec id="chk-h" title={t('Your questions')} sub={t('sleep, energy and mood · one tap per question')} more={{ href: '#/me/history', label: t('History') }}>
        <div class="card">
          {#if known}
            <div class="crow done" data-check-row="done">
              <span class="ct"><b>{t('Today|values')}</b><small>{FIXED.map((f) => `${t(f.short)} ${check[f.key] ?? '–'}`).join(' · ')}</small></span>
              <a class="btn" href="#/me/abfragen">{t('Change')}</a>
            </div>
          {:else}
            <div class="crow" data-check-row="open">
              <span class="ct"><b>{t('Still open today')}</b></span>
              <!-- 20.10.2026 (Noah: «Was startet das überhaupt?»): «Start» opens the questions themselves -->
              <a class="btn hi" href="#/check/morning" data-check-start>{t('Start|check')}</a>
            </div>
          {/if}
          {#if FIXED.some((f) => avg[f.key].mean != null)}<p class="avg num" data-check-avg>{week ? t('⌀ 7 days') : `⌀ ${title}`}: {FIXED.map((f) => `${t(f.short)} ${n1(avg[f.key].mean)}`).join(' · ')}</p>{/if}
          <details class="whyf" data-check-why-fold>
            <KlappZeile>{t('Why questions? Where do I see the answers?')}</KlappZeile>
            <ul class="why" data-check-why>
              <li><b>{t('Why|check')}</b> {t('a few seconds a day show you over weeks what does you good.')}</li>
              <li><b>{t('Your data|check')}</b> {t('stays on your devices; nobody else sees it.')}</li>
              <li><b>{t('Where you see it')}</b> <a href="#/me/history">{t('in the history')}</a>, <a href="#/me/insights">{t('in your insights')}</a> {t('and in the Rückblick of a trip.')}</li>
            </ul>
          </details>
        </div>
      </Sec>
      {#if cols.matches}
        <Overview {today} {range} part="last7">{@render waiting()}</Overview>
      {/if}
    </aside>
  </div>
  <TipLine page="aktiv" name={t('Analysis|place')} />
  <PageMore page="aktiv" name={t('Analysis|place')} />
  <PageTiles page="flow" />
</div>

<style>
  .aus {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1240px;
    margin: 0 auto;
    min-width: 0;
  }
  .sjl {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--sp-4);
    margin: var(--sp-1) 0 0;
    font-size: var(--fs-small);
  }
  .sjl a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
  }
  .ph .sub {
    margin: var(--sp-1) 0 0;
    color: var(--ink-3);
    font: 400 var(--fs-body) / 1.45 var(--font-body);
  }
  .lay {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-5);
    align-items: start;
  }
  @media (min-width: 1000px) {
    .lay {
      grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
    }
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    min-width: 0;
  }
  .kmwait {
    display: block;
    margin-top: 6px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .crow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2) var(--sp-3);
  }
  .ct {
    flex: 1 1 160px;
    min-width: 0;
    line-height: 1.35;
  }
  .ct b {
    display: block;
    font-weight: 500;
  }
  .ct small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .avg {
    margin: var(--sp-3) 0 0;
    padding-top: var(--sp-2);
    border-top: 1px solid var(--line);
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  /* «Auswerten aufräumen» 3 (Noah 07.11.2026): the explanation is one folded line */
  .whyf {
    margin-top: var(--sp-3);
    border-top: 1px solid var(--line);
  }
  .why {
    display: grid;
    gap: 4px;
    margin: 0 0 var(--sp-2);
    padding: 0;
    list-style: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .why b {
    color: var(--ink);
    font-weight: 600;
  }
  .why a {
    color: var(--ink);
  }
  @media (max-width: 719px) {
    .aus {
      padding-bottom: 72px;
    }
  }
</style>
