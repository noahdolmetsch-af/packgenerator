<script>
  /**
   * «Du sitzt oft länger» (Noah 23.12.2026 «4a»): one quiet line under the durations of the timer, only when your last sessions often ran longer than planned. A tap
   * on the button picks the next duration for the start; nothing changes by itself. «Nicht jetzt» keeps it quiet for 30 days (setting `flow.medLaenger`).
   */
  import { db } from '../../db.js';
  import { putSetting } from '../../flowdb.js';
  import { MED_DURATIONS } from '../../flowmed.js';
  import { usualExtra, suggestMinutes, quietNow, HINT_KEY, QUIET_DAYS } from '../laengerhinweis.js';
  import { addDays } from '../../flow.js';
  import { t } from '../../i18n.svelte.js';

  let { sessions = [], actId = 'meditation', minutes = 10, today = '', onpick = () => {} } = $props();

  let quiet = $state(null); // null while it is read; then the saved record or {}
  $effect(() => {
    db.settings
      .get(HINT_KEY)
      .then((r) => (quiet = r?.value ?? {}))
      .catch(() => (quiet = {}));
  });
  const usual = $derived(usualExtra(sessions, actId));
  const sug = $derived(usual ? suggestMinutes(minutes, usual.min, MED_DURATIONS) : null);
  const show = $derived(quiet != null && !quietNow(quiet, today) && !!usual && sug != null);
  async function later() {
    quiet = { until: addDays(today, QUIET_DAYS) };
    await putSetting(db, HINT_KEY, quiet).catch(() => {});
  }
</script>

{#if show}
  <div class="lh" data-laenger-hinweis>
    <p>{t('You sat on after the gong in {n} of your last {total} sessions, usually about {m} min.', { n: usual.longer, total: usual.n, m: usual.min })}</p>
    <span class="la">
      <button type="button" class="lgbtn" onclick={() => onpick(sug)} data-laenger-pick={sug}>{t('Choose {n} min', { n: sug })}</button>
      <button type="button" class="lnk" onclick={later} data-laenger-later>{t('Not now')}</button>
    </span>
  </div>
{/if}

<style>
  .lh {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
    flex-wrap: wrap;
    margin: 8px 0 0;
  }
  .lh p {
    flex: 1 1 14rem;
    margin: 0;
    color: var(--ink-2);
    min-width: 0;
  }
  .la {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .lgbtn {
    min-height: var(--tap);
  }
  .lnk {
    min-height: var(--tap);
    padding: 0 8px;
    border: 0;
    background: none;
    color: var(--accent);
    font: inherit;
    cursor: pointer;
    text-decoration: underline;
  }
</style>
