<script>
  /**
   * «Neueste Version» in Ich (Noah 27.10.2026 «1-5 a», questions 1 and 2): one row with the version on this
   * device and the one online (version.json, src/lib/behind.js), and a button that always loads the newest
   * version fresh from the internet (src/lib/freshreload.js; the data stays on the device).
   * When a newer one is online, the row fetches it and loads the page anew at once (swupdate.js loadNewVersionNow); the visible page is only loaded anew here, because the person asked.
   * Question 5: a second line says how many merged changes are not online yet (public GitHub, versionline.js).
   */
  import { onMount } from 'svelte';
  import { RefreshCw } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import { t } from '../i18n.svelte.js';
  import { onlineVersion } from '../behind.js';
  import { versionState, notOnlineYet } from '../versionline.js';
  import { freshReload } from '../freshreload.js';
  import { loadNewVersionNow } from '../swupdate.js';

  const running = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '';
  let live = $state(null);
  let asked = $state(false);
  let waiting = $state(0);
  // 07.11.2026: the page is still here some seconds after the tap = the loading did not happen: say so and what to do
  let stuck = $state(false);
  // 31.12.2026: loading is held back on purpose (something plays or a ride is recorded): the row says so instead of «loading …» for ever
  let held = $state(false);
  const state = $derived(versionState(running, live));
  const line = $derived(
    !asked
      ? t('Checking the version online …')
      : state === 'unknown'
        ? t('Online version not known right now (offline?)')
        : state === 'newer'
          ? held
            ? t('Online: {v} · a new version is ready', { v: live })
            : t('Online: {v} · the new version is loading …', { v: live })
          : t('Online: {v} · this device is up to date', { v: live }),
  );

  onMount(async () => {
    live = await onlineVersion();
    asked = true;
    // 29.12.2026 (Noah: «neuste Versionen sollen immer automatisch geladen werden»): the row says «the new version is loading», so it does:
    // fetched, switched on and the page loads anew (swupdate.js); when that does not work after a while, the stuck text says what to do
    if (versionState(running, live) === 'newer') loadNewVersionNow().then((ok) => (ok === false ? (stuck = true) : ok === null && !globalThis.__PG_NO_AUTOLOAD__ && (held = true))).catch(() => (stuck = true));
    waiting = (await notOnlineYet()) || 0;
  });
</script>

<div class="ich-row ich-wrap vrow" data-version-row data-version-state={asked ? state : 'checking'}>
  <span class="ich-ib"><RefreshCw size={20} aria-hidden="true" /></span>
  <span class="ich-m"><b>{t('Version {v} on this device', { v: running })}</b><small>{line}</small>{#if held}<small data-fresh-held>{t('The new version comes as soon as the playing or the ride has stopped. Or tap «Load newest».')}</small>{/if}{#if stuck}<small data-fresh-stuck>{t('Loading did not work. Close the app completely (swipe it away in the app overview) and open it again. Your data stays on this device.')}</small>{/if}{#if waiting > 0}<small data-not-online={waiting}>{waiting === 1 ? t('1 finished change is not online yet (usually about 5 minutes)') : t('{n} finished changes are not online yet (usually about 5 minutes)', { n: waiting })}</small>{/if}</span>
  <Btn kind={state === 'newer' ? 'hi' : 'normal'} class="sm" label={t('Load newest|update')} explain={t('Loads the app fresh from the internet. Your data stays on this device.')} onclick={() => {
    stuck = false;
    held = false;
    freshReload(globalThis, { onStuck: () => (stuck = true) });
  }} data-fresh-reload />
</div>

<style>
  .vrow {
    cursor: default;
  }
</style>
