<script>
  /**
   * «Update-Fenster» (Noah 30.11.2026 «1b 2b 3a 4a 5a»): the window after an update. The three newest news, each with its PR, the first
   * test step and «Show me» / «Works» / «Does not work» (know/TestRow.svelte); «All news with test steps» leads to Me › What is new.
   * «Done» closes it for this version (the switch under Me › What is new brings it back); «Later», ×, Escape and back bring it back at the
   * next opening after an hour. The frame is the shared check-in window (clear/CheckWindow.svelte): head and foot stay put, the middle scrolls.
   */
  import CheckWindow from '../clear/CheckWindow.svelte';
  import TestRow from './TestRow.svelte';
  import { windowNews, writeLater } from './neufenster.js';
  import { tryOf } from './newsgo.js';
  import { shortVersion } from '../whatsnew.js';
  import { NEWS_HREF } from './wasneu.js';
  import { writeMute, readResults } from './wasneuStore.js';
  import { t } from '../i18n.svelte.js';
  import { liveQuery } from 'dexie';
  import { snapDb, snapshotFor } from '../maintenance/snapshots.js';

  let { entries = [], from = null, current, onclose } = $props();
  const view = $derived(windowNews(entries));
  const snapQ = liveQuery(() => snapshotFor(snapDb(), typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : ''));
  let results = $state(readResults());
  $effect(() => {
    const again = () => (results = readResults());
    window.addEventListener('pg:tested', again);
    return () => window.removeEventListener('pg:tested', again);
  });
  // «Done»: closed for this version; the card at the end of Today counts the news as seen too
  function done() {
    writeMute(current);
    window.dispatchEvent(new CustomEvent('neuseit-seen'));
    onclose?.();
  }
  const later = () => {
    writeLater();
    onclose?.();
  };
  // the jump loads on the tap only; «Show me» counts as «Done» (the person is on the way to the new place)
  async function show(entry) {
    done();
    const { goNews } = await import('./newsRun.js');
    const row = tryOf(entry);
    if (row) goNews(row.p);
  }
</script>

<CheckWindow id="nf" section="update" title={t('New since your last visit')} main={{ label: t('Done|window'), onclick: done }} onlater={later}>
  <div data-update-window data-news-from={from}>
    {#each view.shown as it (it.version)}
      <section class="nf-item" data-news-item={it.version}>
        <h3 class="nf-title"><a href={NEWS_HREF} onclick={done} data-news-title>{t('New: {title}', { title: t(it.title ?? '') })}</a></h3>
        <small class="nf-pr num" data-news-pr>{it.pr ? t('PR {n}', { n: it.pr }) + ' · ' : ''}{t('Version {v}', { v: shortVersion(it.version) })}</small>
        <TestRow e={it} pr={it.pr ?? null} result={results.get(it.version)?.result ?? null} compact onshow={tryOf(it) ? () => show(it) : null} />
      </section>
    {/each}
    <p class="nf-all"><a href={NEWS_HREF} onclick={done} data-news-all>{view.more > 0 ? t('+{n} more', { n: view.more }) + ' · ' : ''}{t('All news with test steps')} ›</a></p>
    {#if $snapQ}<p class="nf-snap" data-news-snapshot>{t('Your data was backed up before the update. Something wrong?')} <a href="#/me/data?at=before-updates" onclick={done}>{t('Back to the state before the update')}</a></p>{/if}
  </div>
</CheckWindow>

<style>
  /* the head fades out over the first 14px of the middle (app.css, dialog.sheet.vdlg .vd-head::after): the first news starts below it */
  [data-update-window] {
    padding-top: 14px;
  }
  .nf-item {
    padding: 10px 0 0;
    border-top: 1px solid var(--line);
  }
  .nf-item:first-child {
    border-top: 0;
    padding-top: 0;
  }
  .nf-title {
    margin: 0;
    font-size: var(--fs-body);
    font-weight: 600;
    line-height: 1.3;
    overflow-wrap: break-word;
  }
  .nf-title a {
    color: var(--ink);
    text-decoration: none;
  }
  .nf-pr {
    display: block;
    margin: 2px 0 4px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .nf-all {
    margin: 12px 0 0;
  }
  .nf-all a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--ink);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .nf-snap {
    margin: 4px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .nf-snap a {
    color: var(--ink-2);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
