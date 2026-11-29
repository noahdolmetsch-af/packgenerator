<script>
  /**
   * «Testkopie» (testmodus.js; Noah 29.11.2026 «a»): the bar on top of every page while the app is opened as ?test.
   * It says in one line that this is a play copy with made-up data, «Zurücksetzen» starts it again, «Zur echten App»
   * leaves it. When a tap tries to leave for the server (a login; it is off here), the bar says so for a few seconds.
   */
  import { onMount } from 'svelte';
  import { db } from './db.js';
  import { t } from './i18n.svelte.js';
  import { askDelete } from './ui/ask.js';
  import { TEST_MODE, BLOCK_EVENT, forgetTestFlag } from './testmodus.js';
  import { SNAP_DB } from './maintenance/snapshots.js';

  let busy = $state(false);
  let blocked = $state(false);
  let timer = null;

  onMount(() => {
    if (!TEST_MODE) return;
    const on = () => {
      blocked = true;
      clearTimeout(timer);
      timer = setTimeout(() => (blocked = false), 6000);
    };
    window.addEventListener(BLOCK_EVENT, on);
    return () => {
      window.removeEventListener(BLOCK_EVENT, on);
      clearTimeout(timer);
    };
  });

  async function reset() {
    const ok = await askDelete({
      title: t('Reset the test copy?'),
      text: t('Everything you did here is removed and the made-up data comes back as on the first day. Your real app is not touched.'),
      label: t('Reset'),
    });
    if (ok !== 'delete') return;
    busy = true;
    try {
      window.localStorage.clear(); // only the keys of the test copy (testboot.js)
      const { wipeTestData } = await import('./testdaten.js'); // loaded only here: the made-up data is not part of the start
      await wipeTestData(db, SNAP_DB);
    } catch {
      /* the next start puts the data in anyway when the mark is gone */
    }
    location.hash = '#/';
    location.reload();
  }
  function leave() {
    forgetTestFlag();
    location.assign(location.pathname); // the address without «?test» and without a page: the real app
  }
</script>

{#if TEST_MODE}
  <div class="test" role="region" aria-label={t('Test copy')}>
    <span class="t"><b>{t('Test copy')}</b> · {t('made-up data, server off')}</span>
    <button type="button" disabled={busy} onclick={reset}>{t('Reset')}</button>
    <button type="button" disabled={busy} onclick={leave}>{t('To the real app')}</button>
    <p class="note" role="status" aria-live="polite">{#if blocked}{t('The server is off in the test copy: nothing leaves this page.')}{/if}</p>
  </div>
{/if}

<style>
  .test {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    padding: 8px var(--gut);
    background: var(--ink);
    color: var(--paper);
    font-size: var(--fs-body);
  }
  .t {
    min-width: 0;
    overflow-wrap: break-word;
    margin-right: auto;
  }
  button {
    min-height: 36px;
    padding: 0 14px;
    border: 1.5px solid currentColor;
    border-radius: var(--r-btn);
    background: transparent;
    color: inherit;
    font: 700 var(--fs-body) var(--font-body);
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.6;
  }
  .note {
    flex-basis: 100%;
    margin: 0;
    font-size: var(--fs-small);
  }
  .note:empty {
    display: none;
  }
</style>
