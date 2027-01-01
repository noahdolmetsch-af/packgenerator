<script>
  /**
   * «Woher?» (Noah 22.11.2026 «3a»): one tap on a number of the week opens a window with what the number is made of, instead of a fixed
   * footnote: the sessions with their time («ca.» where nothing was measured) and the rides with their km, each with its source. Only
   * reading (weekcalc.js `items`); nothing is changed here. Escape and ✕ close it.
   * «Nicht gezählt» and «Erholung» (Noah «D2», «D5» 10.12.2026): what is not in the hours, with its reason (weekcalc.js `dropped`), and the minutes
   * of recovery that are told next to the hours (`rest`).
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { dauerSek } from '../dauer.js';
  import { t, tn, num, locale, lang } from '../i18n.svelte.js';

  let { calc, onclose } = $props();
  let dialog;
  $effect(() => {
    dialog?.showModal();
  });

  const day = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'numeric' });
  const QUELLE = { strava: 'Strava', timer: 'Timer', plan: 'Plan|source', tp: 'TrainingPeaks', weg: 'Ride to work', hand: 'ticked' };
  const SOURCE = { fit: 'File|source', csv: 'Strava list', strava: 'Strava', wait: 'waits in «Zum Prüfen»', file: 'File|source' };
  const sessions = $derived(calc?.items?.sessions ?? []);
  const rides = $derived(calc?.items?.rides ?? []);
  const timeOf = (s) => (s.min ? `${s.minQuelle === 'ca.' ? t('ca.') + ' ' : ''}${dauerSek(s.min * 60)}` : '–');
  const dropped = $derived(calc?.dropped ?? []);
  const rest = $derived(calc?.rest ?? null);
  const quiet = $derived(calc?.quiet ?? []);
  const dur = (m) => dauerSek(Math.round(m) * 60);
  const why = (d) =>
    d.why === 'walk' ? t('a walk of the watch: everyday, not training')
    : d.why === 'declined' ? t('you chose «Do not count»')
    : d.why === 'toolong' ? t('recording too long: correct it under Auswerten › Woche')
    : d.why === 'unclear' ? t('the watch says {w}, your tick {t}: not clear, the tick counts', { w: dur(d.min), t: dur(d.tick ?? 0) })
    : d.why === 'trip' ? t('on a trip day: it counts with the trip')
    : d.why === 'commute' ? t('Ride to work')
    : t('a tick of a deleted sport: a session without time');
</script>

<dialog bind:this={dialog} use:backClose class="where" aria-labelledby="ww-h" onclose={() => onclose?.()} data-wr-where>
  <header>
    <h2 id="ww-h">{t('Where the numbers come from')}</h2>
    <button type="button" class="x" onclick={() => dialog.close()} aria-label={t('Close')}><X size={20} aria-hidden="true" /></button>
  </header>
  <p class="cap">{t('Hours: measured time (Strava, the watch, timer, typed) plus the usual duration where nothing was measured, marked «ca.». km and Hm: each ride once, also rides that wait in «Zum Prüfen». Only reading: nothing here is changed.')}</p>

  <h3>{t('Sessions and time')}</h3>
  {#if sessions.length}
    <ul data-where="sessions">
      {#each sessions as s (s.id)}
        <li><span class="d">{day(s.day)}</span><span class="n">{(lang.v === 'de' && s.nameDe) || s.name}</span><span class="v num">{timeOf(s)}</span><small>{t(QUELLE[s.quelle] ?? 'ticked')}{#if s.uhr}{' · '}{t('time of the watch, longer than the tick')}{/if}</small></li>
      {/each}
    </ul>
  {:else}
    <p class="cap">{t('No session in this week.')}</p>
  {/if}

  <h3>{t('Rides (km and Hm)')}</h3>
  {#if rides.length}
    <ul data-where="rides">
      {#each rides as r, i (i)}
        <li><span class="d">{day(r.day)}</span><span class="n">{num(r.km)} km{r.hm ? ` · ${num(Math.round(r.hm))} m` : ''}</span><small>{t(SOURCE[r.source] ?? 'File|source')}</small></li>
      {/each}
    </ul>
  {:else}
    <p class="cap">{t('No ride in this week.')}</p>
  {/if}
  {#if quiet.length}
    <h3>{t('Meditation and stretching (in the hours)')}</h3>
    <ul data-where="quiet">
      {#each quiet as q, i (i)}
        <li><span class="d">{day(q.day)}</span><span class="n">{q.name || (q.kind === 'med' ? t('Meditation|where') : t('Stretching'))}</span><span class="v num">{dur(q.min)}</span><small>{q.plan ? t('ticked in the weekly plan') : t('ticked or typed')}</small></li>
      {/each}
    </ul>
  {/if}
  {#if dropped.length}
    <details class="nz" data-where="dropped">
      <summary>{t('Not counted ({n})', { n: dropped.length })}</summary>
      <ul>
        {#each dropped as d, i (i)}
          <li><span class="d">{day(d.day)}</span><span class="n">{d.name || t('Unknown sport')}</span><span class="v num">{d.min ? dur(d.min) : '–'}</span><small>{why(d)}</small></li>
        {/each}
      </ul>
    </details>
  {/if}
  {#if rest?.min}
    <h3>{t('Recovery (not in the hours)')}</h3>
    <p class="cap" data-where="rest">{tn(rest.n, '{h} in {n} entry', '{h} in {n} entries', { h: dur(rest.min) })}{rest.names.length ? `: ${rest.names.join(', ')}` : ''}</p>
  {/if}
  <p class="cap">{t('The watch counts when nothing else has the session; when it measured clearly longer than your one tick of the same sport, its time counts.')}</p>
</dialog>

<style>
  .where {
    width: min(92vw, 480px);
    max-height: 80dvh;
    padding: var(--sp-4);
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper);
    color: var(--ink);
    overflow: auto;
  }
  .where::backdrop {
    background: var(--scrim);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  h3 {
    margin: var(--sp-3) 0 var(--sp-1);
    font-size: var(--fs-card);
  }
  .x {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border: 0;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 4px;
  }
  li {
    display: grid;
    grid-template-columns: 5.5em minmax(0, 1fr) auto;
    gap: 2px var(--sp-2);
    align-items: baseline;
    font-size: var(--fs-body);
  }
  li small {
    grid-column: 2 / -1;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .d {
    color: var(--ink-3);
  }
  .n {
    overflow-wrap: break-word;
  }
  .nz {
    margin-top: var(--sp-3);
  }
  .nz summary {
    min-height: var(--tap);
    display: flex;
    align-items: center;
    font-weight: 600;
    font-size: var(--fs-card);
    cursor: pointer;
  }
  .cap {
    margin: var(--sp-2) 0 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
</style>
