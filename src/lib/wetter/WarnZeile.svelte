<script>
  /**
   * «Warnungen auf Jetzt» (Noah «5a» 29.12.2026, thread «Wetter-Bereich mit impeccable testen»): one quiet line inside the card «Today» of
   * Weather › Now with the weather warning of your region and, in winter, the avalanche level. A tap opens Me › Reminders › Alerts at its
   * part. Same question to the server as the line on Today (news.svelte.js), and only once you have set Alerts up: without a setup the
   * weather page talks to no one. Nothing is shown when nothing applies.
   */
  import { liveQuery } from 'dexie';
  import { untrack } from 'svelte';
  import { TriangleAlert } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { ALERTS_KEY, alertsOf, weatherLineOf, avalancheSeason } from '../clear/news.js';
  import { news, loadAlerts } from '../clear/news.svelte.js';

  const prefsQ = liveQuery(() => db.settings.get(ALERTS_KEY));
  const prefs = $derived(alertsOf($prefsQ?.value));
  const need = $derived(!!$prefsQ?.value && ((prefs.weather && !!prefs.region?.trim()) || (prefs.avalanche && avalancheSeason(new Date().getMonth() + 1))));
  $effect(() => {
    if (need && globalThis.navigator?.onLine !== false) untrack(() => loadAlerts());
  });
  const parts = $derived($prefsQ?.value ? weatherLineOf({ warnings: news.alerts?.warnings ?? [], avalanche: news.alerts?.avalanche ?? null, prefs }) : []);
</script>

{#if parts.length}
  <p class="wz" data-wx-alerts><TriangleAlert size={16} aria-hidden="true" /><a href="#/me/hinweise">{parts.map((x) => t(x.text, x.vars)).join(' · ')}</a></p>
{/if}

<style>
  /* the same look as the other notes of the card «Today» (Wetter.svelte keeps its own copy of these rules, scoped) */
  .wz {
    margin: 0;
    display: flex;
    gap: 6px;
    align-items: flex-start;
    overflow-wrap: break-word;
  }
  .wz :global(svg) {
    flex: none;
  }
</style>
