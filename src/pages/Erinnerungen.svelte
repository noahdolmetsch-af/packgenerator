<script>
  /**
   * «Erinnerungen» als EINE Seite (Noah «2a» 19.12.2026, `docs/decisions/vereinfachen-doppeltes.md`): «In der App», «Aufs Handy» und
   * «Hinweise und News» sind Zeilen dieser Seite und öffnen ihren Teil an Ort und Stelle (der Inhalt lädt erst beim Öffnen); «Termine
   * und Aufgaben» ist ein Kalender mit Wochenraster und bleibt eine eigene Seite, erreicht über die vierte Zeile. Jede Zeile ist ein echter
   * Link auf ihre alte Adresse (#/me/reminders, #/me/push, #/me/hinweise): die Adresse bestimmt, welche Zeile offen ist (immer nur eine,
   * ohne Angabe «In der App»), ein Tipp auf die offene Zeile schliesst sie (…?zu=1). Alle alten Adressen und Verweise gelten unverändert.
   */
  import { tick } from 'svelte';
  import { ChevronRight, Bell, BellRing, Newspaper, CalendarDays } from '@lucide/svelte';
  import PageHead from '../lib/ui/PageHead.svelte';
  import '../lib/ich/ich.css';
  import { t } from '../lib/i18n.svelte.js';

  let { view = 'app', hash = '' } = $props();
  const ROWS = [
    { key: 'app', hash: '#/me/reminders', icon: Bell, title: 'In the app|reminders', sub: 'Every reminder, switched on and off', load: () => import('./Reminders.svelte') },
    { key: 'phone', hash: '#/me/push', icon: BellRing, title: 'To the phone|reminders', sub: 'Messages on the phone, also when the app is closed', load: () => import('./Push.svelte') },
    { key: 'alerts', hash: '#/me/hinweise', icon: Newspaper, title: 'Alerts|reminders', sub: 'Weather, ice and news on the way', load: () => import('./Hinweise.svelte') },
    { key: 'dates', hash: '#/me/agenda', icon: CalendarDays, title: 'Appointments|tab', sub: 'Your Google calendar and tasks' },
  ];
  const closed = $derived(/[?&]zu=1(&|$)/.test(hash));
  const current = $derived(closed ? '' : view);
  // a tap on the OPEN row closes it (the link itself always names its own address)
  function close(e, open, href) {
    if (!open || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    location.hash = `${href}?zu=1`;
  }
  let box = $state(null);
  // a row named in the address: the page scrolls to it once it stands (not for the first row, which stands on top anyway)
  $effect(() => {
    const key = view;
    if (key === 'app' || !box) return;
    tick().then(() => box?.querySelector(`[data-er-row="${key}"]`)?.scrollIntoView({ block: 'start' }));
  });
</script>

<div class="ich-page erpage" data-page="erinnerungen">
  <PageHead title={t('Reminders')} text={t('Everything the app reminds you of. Everything can be changed, everything can be switched off.')} />
  <div class="er-hub" data-er-hub bind:this={box}>
    {#each ROWS as r (r.key)}
      {@const Icon = r.icon}
      {@const open = !!r.load && current === r.key}
      <div class="er-row" data-er-row={r.key} data-open={r.load ? open : undefined}>
        <a class="lrow klapp er-head" href={r.hash} aria-expanded={r.load ? open : undefined} data-er-head={r.key} onclick={(e) => close(e, open, r.hash)}>
          <span class="m t">
            <span class="er-ic"><Icon size={18} aria-hidden="true" /></span>
            <span class="er-t"><b>{t(r.title)}</b><small>{t(r.sub)}</small></span>
          </span>
          <ChevronRight class="chev" size={16} aria-hidden="true" />
        </a>
        {#if open}
          <div class="er-in" data-er-part={r.key}>
            {#await r.load() then m}<m.default embedded />{/await}
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  /* a plain block, not a «card»: the stars of PinMarks would take the chips inside the open row for cards */
  .er-hub {
    background: var(--paper);
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    box-shadow: var(--card-shadow);
    padding: 4px var(--sp-4);
  }
  .er-row + .er-row {
    border-top: 1px solid var(--line);
  }
  .er-row > .er-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    min-height: var(--row);
  }
  .er-row > .er-head[aria-expanded='true'] :global(.chev) {
    transform: rotate(90deg);
  }
  .er-row > .er-head :global(.m) {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
    min-width: 0;
  }
  .er-ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--accent-soft);
    color: var(--accent);
  }
  .er-t {
    flex: 1;
    min-width: 0;
  }
  .er-t b {
    display: block;
    font-weight: 600;
  }
  .er-row .er-t small {
    display: block;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .er-in {
    padding: 4px 0 var(--sp-4);
  }
</style>
