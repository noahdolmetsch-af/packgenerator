<script>
  /**
   * «Diese Woche passt» (Abenteuer › Als Nächstes): the next 7 days in one row, each with what it is good for (fog sea, round,
   * short ride, wet, rest) and the best day marked. Days come from passt.js strip(); a tap picks the day for «Los».
   * A day whose weather is not known yet shows a quiet dash. Only a suggestion.
   */
  import { CloudFog, Bike, Timer, CloudRain, Moon, Minus } from '@lucide/svelte';
  import { t, num, locale } from '../i18n.svelte.js';

  /** days: strip() of passt.js; picked: the day shown in the card; onpick(day) */
  let { days = [], picked = null, onpick = null } = $props();
  const ICON = { nebel: CloudFog, runde: Bike, kurz: Timer, nass: CloudRain, erholen: Moon };
  const NAME = { nebel: 'Fog sea|day', runde: 'Round|day', kurz: 'Short|day', nass: 'Wet|day', erholen: 'Rest|day' };
  const FULL = { nebel: 'Fog sea ride possible', runde: 'A round fits', kurz: 'A short ride fits', nass: 'Rain', erholen: 'Rest day|day', none: 'Not known yet' };
  const wd = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', timeZone: 'UTC' }).replace(/\.$/, '');
  const dm = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
</script>

<ol class="ws" data-woche-streifen aria-label={t('This week fits')}>
  {#each days as d, i (d.day)}
    {@const Icon = ICON[d.kind] ?? Minus}
    <li>
      <button type="button" class="day" class:best={d.best} class:on={picked === d.day} aria-pressed={picked === d.day} aria-label={`${dm(d.day)}: ${t(FULL[d.kind ?? 'none'])}${d.wx?.tmax != null ? `, ${num(Math.round(d.wx.tmax))} °C` : ''}`} data-day={d.day} data-kind={d.kind ?? 'none'} onclick={() => onpick?.(d.day)}>
        <span class="wd">{i === 0 ? t('Today|short') : wd(d.day)}</span>
        <Icon size={20} aria-hidden="true" />
        <span class="nm">{d.kind ? t(NAME[d.kind]) : '–'}</span>
        <span class="tp">{d.wx?.tmax != null ? `${num(Math.round(d.wx.tmax))}°` : ''}</span>
      </button>
    </li>
  {/each}
</ol>

<style>
  .ws { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; list-style: none; margin: 0; padding: 0; }
  .ws li { min-width: 0; }
  .day { width: 100%; min-height: var(--tap); display: grid; justify-items: center; gap: 2px; padding: 8px 2px; border: 1px solid var(--line); border-radius: var(--r-ctl); background: var(--card); color: var(--ink-2); font: inherit; cursor: pointer; min-width: 0; }
  .day.best { border-color: var(--accent); color: var(--accent-ink); background: var(--accent-soft); }
  .day.on { outline: 2px solid var(--accent); outline-offset: 1px; }
  .wd { font-size: var(--fs-small); font-weight: 700; color: var(--ink); }
  .nm { font-size: var(--fs-small); line-height: 1.1; max-width: 100%; overflow-wrap: break-word; text-align: center; hyphens: auto; }
  .tp { font-size: var(--fs-small); color: var(--ink-3); min-height: 1em; }
  @media (min-width: 700px) {
    .ws { gap: 8px; }
  }
</style>
