<script>
  /**
   * «Heute-Check» (Noah 30.10.2026 «1-5a», thread «Tagescheck optimieren»): a tile that is always on Heute, also when
   * everything is answered. It shows how many answers there are today and what they show (the strongest lever, the links to
   * «What goes together» and «All answers»). Since 01.12.2026 («1-9», Punkt 7, Fragen an dich selbst: ein Weg) it no longer
   * asks or starts the round: the one door is «More questions» in the question strip under the greeting.
   * Observation only: plain counts, no judgement.
   */
  import { ListChecks, TrendingUp } from '@lucide/svelte';
  import TileHead from './TileHead.svelte';
  import { abQuery, hintQuery } from '../abdb.js';
  import { db } from '../db.js';
  import { configOf } from '../abfragen.js';
  import { t, tn, num as fmt } from '../i18n.svelte.js';
  import { readRueck, rejectedIds } from '../weiss/rueckmeldung.js';

  let { today, isnew = false, calm = false } = $props(); // calm: today asks for rest, a try that moves you stays quiet (Noah «2a» 02.01.2027)
  const CALM_TIPS = ['sleepH', 'med', 'combo:rest']; // the tries that fit a calm day
  const query = $derived(abQuery(today));
  const data = $derived($query);
  const n = $derived((data?.answers ?? []).filter((a) => a.day === today).length);
  // the strongest lever of «Zusammenhänge» as one line (Noah 23.11.2026 «Heute-Zeile»): worked out on this device, loaded when Heute is ready
  // (the insights code stays out of the start), and only when there is one; a tap opens the page with the days behind it
  let lever = $state(null);
  $effect(() => {
    let gone = false;
    const sub = hintQuery().subscribe({
      next: async (h) => {
        try {
          const [E, W, A, F, S] = await Promise.all([import('../erkenntnisse.js'), import('../erkenntnisse/words.js'), import('../erkenntnisse/aktiv.js'), import('../flow/ui.svelte.js'), import('../erkenntnisse/serie.js')]);
          const acts = await A.countedActs(db);
          if (gone) return;
          const ownAll = E.ownNumberQuestions(configOf(h.cfg).own);
          const own = E.ownNumberQuestions(ownAll, h.ownOff);
          const series = S.seriesOf({ rows: h.rows, health: h.health, log: h.log, days: E.lastDays(today, E.WINDOW_DAYS + 1), weather: h.weather, events: h.events, outdoor: h.outdoor, own, acts });
          const row = E.leversOf(E.insights(series, today, { own }), 1, rejectedIds(await readRueck(db), 'lever.'))[0]; // «Stimmt nicht» keeps a lever out (Was die App über dich weiss)
          const name = (key) => (key.startsWith('act:') ? F.actName(acts.acts.find((a) => a.id === key.slice(4))) : (ownAll.find((q) => `own:${q.id}` === key)?.text ?? ''));
          lever = row ? { line: W.leverLine(t, fmt, name, row), tip: W.tipOf(t, name, row), calmOk: CALM_TIPS.includes(row.x) } : null;
        } catch {
          lever = null;
        }
      },
      error: () => (lever = null),
    });
    return () => {
      gone = true;
      sub.unsubscribe();
    };
  });
</script>

<section class="hc surf" aria-labelledby="hc-h" data-section="heutecheck">
  <div class="hd">
    <TileHead icon={ListChecks} id="hc-h" title={t("Today's check")} {isnew} />
  </div>
  <p class="was" data-hc-count>{n ? tn(n, '{n} answer today', '{n} answers today') : t('No answers yet today.')}</p>
  {#if lever}<a class="lv" href="#/me/insights" data-hc-lever><TrendingUp size={14} aria-hidden="true" /><span><b>{lever.line}</b>{#if !calm || lever.calmOk}{' '}<small>{lever.tip}</small>{/if}</span></a>{/if}
  <p class="lks"><a href="#/me/insights" data-hc-links>{t('What goes together')}</a><a href="#/me/history">{t('All answers')}</a></p>
</section>

<style>
  .hc {
    display: flex;
    flex-direction: column;
    gap: 6px;
    height: 100%;
    padding: 14px 18px;
    box-sizing: border-box;
  }
  .hd {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .hd :global(.th) {
    flex: 1;
  }
  .lv {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    color: var(--ink-2);
    text-decoration: none;
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .lv :global(svg) {
    flex: none;
    margin-top: 3px;
  }
  .lv b {
    font-weight: 500;
  }
  .lv small {
    color: var(--ink-3);
  }
  .was {
    margin: 0;
    overflow-wrap: break-word;
  }
  .was {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .lks {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 0;
  }
  .lks a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--hi);
    font-size: var(--fs-small);
  }
</style>
