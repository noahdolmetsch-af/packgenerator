<script>
  /**
   * «Letzte Aktivität» bei einem Training der Uhr (Noah 07.12.2026 «1a», Thread «Fitbit-Einheiten mit Puls»; «analog wie bei einer Zwift-Fahrt über Strava»):
   * the heart rate of the workout on the card of Heute: the time in the zones as the thin bar with the one zone that took most time, and a small curve of the
   * pulse over the minutes. The curve is the one of the page of the workout (flow/uhrkurve.js loadCurve): kept on this device, else asked from the server once;
   * nothing new is saved and nothing is shown while it is not there (offline, no samples yet): the card stays calm. r: the row of the card.
   * Also for a Strava activity WITHOUT a pulse of its own (a Zwift ride without a strap, Noah 07.12.2026 «4a»): the watch recorded the same session (dieselbe.js
   * sameSession), so its pulse fills the gap, said in one small line «Heart rate from your watch». The pulse Strava has is never replaced.
   */
  import { db } from '../db.js';
  import ZoneBar from '../strava/ZoneBar.svelte';
  import UhrPulsKurve from './UhrPulsKurve.svelte';
  import { call } from '../health.js';
  import { zones } from '../strava/zones.svelte.js';
  import { HEALTH_FEEL_KEY, saneExercises } from '../flow/healthfeel.js';
  import { joinPieces, sameSession } from '../flow/dieselbe.js';
  import { parseId, workoutOf, loadCurve, curveZones } from '../flow/uhrkurve.js';
  import { untilEnd } from '../flow/pulsdiagramm.js';
  import { mainZone, ZONE_NAMES } from '../training.js';
  import { t } from '../i18n.svelte.js';

  let { r } = $props();
  let cur = $state({ state: 'wait' });
  let asked = '';
  const fromStrava = $derived(!r?.fromWatch);

  $effect(() => {
    const id = String(r?.id ?? '').replace(/^watch\|/, '');
    if (!id || asked === id) return;
    asked = id;
    cur = { state: 'wait' };
    const p = r?.fromWatch ? parseId(id) : { date: r?.day };
    if (!p?.date) return;
    (async () => {
      const [row, feel] = await Promise.all([db.healthDays.get(p.date), db.settings.get(HEALTH_FEEL_KEY)]);
      let w = null;
      if (row && r.fromWatch) w = workoutOf(id, row, feel?.value ?? null);
      else if (row) {
        // the longest workout of the watch that is the same session as this Strava activity
        const same = joinPieces(saneExercises(p.date, row.exercises, feel?.value ?? null)).filter((e) => e && e.min > 0 && sameSession(p.date, e, r));
        w = same.sort((a, b) => b.min - a.min)[0] ?? null;
      }
      cur = w ? await loadCurve(db, p.date, w, { call }) : { state: 'none' };
    })().catch(() => (cur = { state: 'none' }));
  });

  const secs = $derived(cur.state === 'ok' ? curveZones(cur, zones.bounds) : null);
  const mz = $derived(mainZone(secs));
  const line = $derived.by(() => {
    if (!secs || mz == null) return '';
    const all = secs.reduce((s, x) => s + x, 0);
    return all ? t('Most time in zone {z} {name} ({p} %)', { z: mz + 1, name: t(ZONE_NAMES[mz]), p: Math.round((secs[mz] / all) * 100) }) : '';
  });
</script>

{#if cur.state === 'ok' && secs}
  <div class="up" data-letzte-uhrpuls>
    <ZoneBar {secs} />
    <p class="zm num" data-letzte-zonen aria-label={t('Minutes per zone')}>{#each secs as s, i (i)}{#if Math.round(s / 60) > 0}<span><i class="z{i + 1}"></i>Z{i + 1} {Math.round(s / 60)}</span>{/if}{/each}<span class="un">{t('min|short')}</span></p>
    <p class="zl">{line}{#if fromStrava}{' · '}{t('Heart rate from your watch')}{/if}</p>
    <UhrPulsKurve curve={untilEnd(cur.curve, cur.endMin)} bounds={zones.bounds} avg={cur.avg} max={cur.max} />
  </div>
{/if}

<style>
  .up {
    display: grid;
    gap: var(--sp-1);
    min-width: 0;
  }
  .zm {
    display: flex;
    flex-wrap: nowrap;
    gap: 2px 10px;
    margin: 4px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .zm span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
  }
  .zm .un {
    margin-left: -4px;
  }
  .zm i {
    width: 9px;
    height: 9px;
    border-radius: 2px;
  }
  .z1 { background: var(--z1); }
  .z2 { background: var(--z2); }
  .z3 { background: var(--z3); }
  .z4 { background: var(--z4); }
  .z5 { background: var(--z5); }
  .zl {
    margin: 4px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.35;
  }
</style>
