<script>
  /**
   * «Letzte Aktivität» ganz oben auf Heute (Noah 06.12.2026: «Ich habe soeben ein Training abgehakt in Strava … zuoberst auf Heute als letztes Training, mit allen
   * Auswertungen dazu … und danach abspringen zu allen anderen abgeschlossenen Aktivitäten, alle Sportarten»). It took over from the activity part of the old tile
   * «Letzte Aktivität» (Strava only, hidden under «Mehr»): the newest thing the person did, every sport, from the one list of flow/abgeschlossen.js
   * (Strava, workouts of the watch, ticked sports; the same list as Training › Aktivitäten). For today and yesterday a calm card: the name, when, up to four numbers,
   * the time in the heart rate zones with the one zone that took most time, the time before of the same sport, and ONE main button to the page of the activity
   * (`#/flow/training/a/<id>`: every evaluation, power, laps, climbs, ghost, similar rides …, built once there and not copied here), next to «Alle Aktivitäten».
   * For the days after, until a week, one quiet line; later nothing. «Nicht jetzt» puts it away. Rules: home/letzte.js. Observation only: nothing is graded.
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { ChevronRight } from '@lucide/svelte';
  import KindIcon from '../strava/KindIcon.svelte';
  import ZoneBar from '../strava/ZoneBar.svelte';
  import ActionRow from '../ui/ActionRow.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte'; // «Nicht gemacht» (Noah 23.12.2026 «2a»)
  import { notDoneRow } from '../flow/nichtgemacht.js';
  import { checkHist, ceilingOf } from '../flow/pulsquelle.js';
  import { sourceText } from '../flow/pulsquelletext.js';
  import UhrPuls from './UhrPuls.svelte'; // the pulse of a workout of the watch: zones and curve (Noah 07.12.2026 «1a»)
  import NichtJetzt from '../nichtjetzt/NichtJetzt.svelte';
  import { nj } from '../nichtjetzt/nichtjetzt.svelte.js';
  import { isAway } from '../nichtjetzt/nichtjetzt.js';
  import { db } from '../db.js';
  import { abgeschlossenQ } from '../flow/abgeschlossen-lesen.js';
  import { hrefOfRow } from '../flow/abgeschlossen.js';
  import { actName } from '../flow/ui.svelte.js';
  import { watchTitle } from '../flow/uhrkurve.js';
  import { strava } from '../strava/client.svelte.js';
  import { zones } from '../strava/zones.svelte.js';
  import { dayWhen } from '../strava/when.js';
  import { rideTimeS } from '../review/fmt.js';
  import { shiftDay, zoneSecs, mainZone, ZONE_NAMES, typeKey } from '../training.js';
  import { stravaName } from '../stravanames.js';
  import { zeileFuerRow } from '../rueckmeldung/zeile.js';
  import { ops } from '../bedienung.svelte.js'; // the switch «Sentences about your numbers»
  import { loadSeen, markSeen } from '../rueckmeldung/neudb.js'; // «Neu für dich»: what this device announced already
  import { zieleQuery } from '../ziele/daten.svelte.js';
  import { itemsOf } from '../ziele/quellen.js';
  import { letzte, before, tilesOf } from './letzte.js';
  import { pulsZahlen } from '../flow/pulszahlen.js';
  import { compactLine } from '../flow/pulszahlentext.js';
  import { t, num } from '../i18n.svelte.js';

  let { today } = $props();

  // the last 120 days are enough for «the last activity» and «the time before»; the Strava rows are the slim ones (no raw curves)
  const rowsQ = $derived(abgeschlossenQ(shiftDay(today, -120)));
  const rows = $derived($rowsQ ?? []);
  const actsQ = liveQuery(() => db.flowActs.toArray());
  const away = $derived(isAway(nj.rec, 'letzte', today));
  const pick = $derived(away ? null : letzte(rows, today));
  const r = $derived(pick?.row ?? null);
  const card = $derived(pick?.mode === 'card');
  // «Eine ruhige Rückmeldung pro Ereignis» (Noah «1a 2a» 07.12.2026): for the card only, the ticks are read to say the one line of the central place
  // (rueckmeldung/): the same for a tick by hand, a Strava ride and a workout of the watch that counted by itself
  const logQ = $derived(card ? liveQuery(() => db.flowLog.toArray()) : null);
  // «Fast geschafft» / «Ziel erreicht» (Noah «3a» 07.12.2026): the goals of «Ziele im Blick», read once for all (ziele/daten.svelte.js), only for an activity of
  // today and a moment after the first paint (Tempo rule)
  let ready = $state(false);
  onMount(() => {
    const id = setTimeout(() => (ready = true), 1200);
    return () => clearTimeout(id);
  });
  const zQ = $derived(ready && card && r?.day === today ? zieleQuery(today) : null);
  const items = $derived($zQ ? itemsOf($zQ) : []);

  const isWatch = $derived(r?.fromWatch === true);
  const isTick = $derived(r?.fromTick === true);
  const title = $derived.by(() => {
    if (!r) return '';
    if (isTick) return actName(($actsQ ?? []).find((a) => a.id === r.actId)) || t('Activity');
    if (isWatch) return watchTitle({ name: r.name, type: r.exType, km: r.exKm }, $actsQ ?? [], actName, t('Workout')).title;
    return stravaName(r.name) || t(typeKey(r.type));
  });
  const gearName = $derived(r && strava.prefs.gear.find((g) => g.id === r.gearId)?.name);
  const sub = $derived.by(() => {
    if (!r) return '';
    const what = isTick ? t('Ticked') : isWatch ? t('From your Fitbit watch|la') : r.kind === 'bike' && gearName ? gearName : t(typeKey(r.type));
    return [dayWhen(r.day, r.time, today), what].filter(Boolean).join(' · ');
  });
  const tiles = $derived(r ? tilesOf(r) : []);
  const LABEL = { time: 'Time|la', km: 'Distance|la', hm: 'Climb|la', hr: 'Heart rate|la' };
  const valueOf = (x) => (x.k === 'time' ? rideTimeS(x.v) : x.k === 'km' ? `${num(x.v)} km` : x.k === 'hm' ? `${num(x.v)} ${t('Hm|short')}` : String(Math.round(x.v)));

  // the time in the zones (a Strava activity once its heart rate has come), with the one zone that took most time
  const secs0 = $derived(r && !isWatch && !isTick ? zoneSecs(r.hist, zones.bounds) : null);
  // «Eine Pulsquelle pro Training» (Noah 08.12.2026): a Strava pulse that makes no sense (far too high values, dropouts) gives way to the watch of the same session when its pulse is usable
  const histChk = $derived(secs0 ? checkHist(r.hist, { ceiling: ceilingOf(zones.bounds) }) : null);
  let watchUsed = $state(false);
  const secs = $derived(secs0 && !(histChk && !histChk.ok && watchUsed) ? secs0 : null);
  const mz = $derived(mainZone(secs));
  const zoneLine = $derived.by(() => {
    if (!secs || mz == null) return '';
    const z = pulsZahlen(secs, r?.hrMax ?? null);
    if (!z) return '';
    // «Max 157 · Z2 18 Min (62 %)» (Noah 08.12.2026); the zone with most time only when it is another than zone 2
    const most = mz === 1 ? '' : t('Most time in zone {z} {name} ({p} %)', { z: mz + 1, name: t(ZONE_NAMES[mz]), p: z.pct[mz] });
    return [compactLine(z, t), most].filter(Boolean).join(' · ');
  });

  // «Letztes Mal»: the same Strava sport before, to look at next to this one
  const prev = $derived(r ? before(rows, r) : null);
  const prevLine = $derived(
    prev ? t('Last time ({when}): {what}', { when: dayWhen(prev.day, '', today), what: [rideTimeS(prev.movingS), prev.km ? `${num(prev.km)} km` : '', prev.hrAvg ? `Ø ${prev.hrAvg}` : ''].filter(Boolean).join(' · ') }) : '',
  );

  const seenQ = liveQuery(() => loadSeen(db));
  const rm = $derived(card && r && $logQ ? zeileFuerRow({ row: r, log: $logQ, acts: $actsQ ?? [], nameOf: actName, items, today, rows, saetze: ops.saetze, seen: $seenQ }) : null);
  // «Neu für dich» (Noah «5a»): the first time the line is shown, this device remembers it (meta, not in the backup); it stays for this activity and is gone for the next
  $effect(() => {
    if (rm?.kind === 'neu' && rm.neuId && $seenQ && $seenQ[rm.neuId] == null) markSeen(db, rm.neuId, rm.rowId);
  });

  const href = $derived(r ? hrefOfRow(r) : '#/flow/training?view=list');
  const mainLabel = $derived(isTick ? t('See it|la') : isWatch ? t('Heart rate and zones') : t('All evaluations'));
  const LIST = '#/flow/training?view=list';
</script>

{#if pick && r}
  {#if card}
    <section class="la surf" aria-labelledby="la-h" data-letzte data-letzte-mode="card">
      <div class="hd">
        <h2 id="la-h">{t('Last activity')}</h2>
        <span class="hdr"><NichtJetzt id="letzte" {today} /><ItemMenu name={title} verbs={{ notdone: () => notDoneRow(r) }} /></span>
      </div>
      <a class="act" {href} data-letzte-open>
        <span class="nm"><KindIcon kind={r.kind} size={16} /><b title={title}>{title}</b></span>
        <span class="sub">{sub}</span>
      </a>
      {#if tiles.length}
        <ul class="vals num" data-letzte-values>
          {#each tiles as x (x.k)}<li data-val={x.k}><b>{valueOf(x)}</b><small>{t(LABEL[x.k])}</small></li>{/each}
        </ul>
      {/if}
      {#if r.note}<p class="nt" data-letzte-note>{r.note}</p>{/if}
      {#if rm}<p class="rm" data-letzte-rueckmeldung data-kind={rm.kind}>{rm.text}{#if rm.href}{' '}<a class="rml" href={rm.href} data-letzte-rueckmeldung-link>{rm.label}</a>{/if}</p>{/if}
      {#if secs}
        <div class="zn"><ZoneBar {secs} /><p class="zl">{zoneLine}{#if zoneLine}{' · '}{/if}{sourceText('strava', r)}</p></div>
      {/if}
      {#if isWatch || (!isTick && (!secs0 || (histChk && !histChk.ok)))}<UhrPuls {r} fell={histChk?.why ?? false} bind:used={watchUsed} />{/if}
      {#if prevLine}<p class="pv" data-letzte-before>{prevLine}</p>{/if}
      <ActionRow>
        <a class="btn hi" {href} data-letzte-main>{mainLabel}</a>
        <a class="btn btn-link" href={LIST} data-letzte-list>{t('All activities')}</a>
      </ActionRow>
    </section>
  {:else}
    <a class="ln surf" {href} data-letzte data-letzte-mode="line">
      <KindIcon kind={r.kind} size={16} />
      <span class="tx">{t('Last activity: {name}, {when}', { name: title, when: dayWhen(r.day, '', today) })}</span>
      <ChevronRight size={16} aria-hidden="true" />
    </a>
  {/if}
{/if}

<style>
  .la {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    margin: 12px 0 4px;
    padding: 12px 16px 12px;
    min-width: 0;
  }
  .hd {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .hdr {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-1);
  }
  h2 {
    margin: 0;
    color: var(--ink-2);
    font: 600 var(--fs-small) / 1.3 var(--font-body);
  }
  .act {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    color: var(--ink);
    text-decoration: none;
  }
  .nm {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .nm b {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font: 700 var(--fs-sub) / 1.3 var(--font-body);
  }
  .sub {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .vals {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(4.6rem, 1fr));
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .vals li {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 6px 10px;
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  .vals b {
    font: 700 var(--fs-sub) / 1.2 var(--font-body);
    white-space: nowrap;
  }
  .vals small {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .rm,
  .zl,
  .pv {
    margin: 4px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.35;
  }
  .nt {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
    white-space: pre-line;
    overflow-wrap: break-word;
  }
  .rm {
    margin: 0;
    color: var(--ink);
  }
  .rml {
    color: var(--ink-2);
    white-space: nowrap;
  }
  .pv {
    margin: 0;
  }
  .ln {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap);
    margin: 12px 0 4px;
    padding: 0 var(--sp-3);
    color: var(--ink-2);
    font-size: var(--fs-small);
    text-decoration: none;
  }
  .ln .tx {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .ln :global(svg:last-child) {
    flex: none;
    color: var(--ink-3);
  }
</style>
