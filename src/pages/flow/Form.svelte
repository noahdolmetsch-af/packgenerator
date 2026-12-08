<script>
  /**
   * «Form und Erholung» (Noah 20.10.2026 «1a 2b 3a 4a 5a»), #/flow/form: the page behind the card on Aktiv.
   * - today: the readiness 0–100, what today suits and every part that counted (resting pulse, HRV, sleep,
   *   the morning check's felt sleep and energy, the form);
   * - 12 weeks: fitness (load of 42 days), fatigue (7 days), form (fitness − fatigue) and the resting pulse;
   * - Tour-Bereitschaft (4a): the next or the running tour with the resting pulse per tour day, and the
   *   last multi-day tours to compare;
   * - how the app counts (load: power, else Strava effort, else pulse, 1a).
   * Noah 23.11.2026 «ja»: on top ONE answer for today from all values (tagesantwort.js), «What stands out» right under it for
   * resting pulse, HRV and sleep, the tour readiness only when a tour is within 7 days, «What if» as sentences (the table
   * folded), the Verlauf with Form only (the other lines can be switched on).
   * Loaded only when opened (Flow.svelte). Only to look at, no diagnosis.
   */
  import { Info, ChevronDown, Mountain } from '@lucide/svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import AlleAuswertungen from '../../lib/flow/AlleAuswertungen.svelte';
  import Sec from '../../lib/flow/kit/Sec.svelte';
  import FormVerlauf from '../../lib/flow/form/FormVerlauf.svelte';
  import FormLandschaft from '../../lib/flow/form/FormLandschaft.svelte';
  import FormNachrechnen from '../../lib/flow/form/FormNachrechnen.svelte';
  import FormWasWaere from '../../lib/flow/form/FormWasWaere.svelte';
  import FormTeile from '../../lib/flow/form/FormTeile.svelte';
  import FormTour from '../../lib/flow/form/FormTour.svelte';
  import FormVergleich from '../../lib/flow/form/FormVergleich.svelte';
  import TagesVorschlag from '../../lib/flow/form/TagesVorschlag.svelte';
  import FormAuffaellt from '../../lib/flow/form/FormAuffaellt.svelte';
  import MarkerCard from '../../lib/flow/MarkerCard.svelte';
  import FormGefuehl from '../../lib/antworten/FormGefuehl.svelte';
  import FormZeichen from '../../lib/antworten/FormZeichen.svelte';
  import { formQuery } from '../../lib/form-data.js';
  import { RAMP_MAX, FIT_DAYS, FAT_DAYS, shownForm } from '../../lib/form.js';
  import { levelWord, answerLine, answerWhy, tourText } from '../../lib/flow/form/words.js';
  import { dayAnswer } from '../../lib/flow/form/tagesantwort.js';
  import { localDay } from '../../lib/localday.js';
  import { t, num } from '../../lib/i18n.svelte.js';
  import { strava, STRAVA_HASH } from '../../lib/strava/client.svelte.js';
  import { suggest, watchSuggest } from '../../lib/clear/suggest.svelte.js'; // Einzelidee 36: «Performance tips» can be off
  watchSuggest();

  let howOpen = $state(false);
  const today = localDay();
  const q = formQuery(today);
  const f = $derived($q);
  const r = $derived(f?.ready);
  const s = $derived(f?.series ?? []);
  // UI-Test T3 (G3-01): today's numbers rounded so that form = fitness − Müdigkeit on screen (form.js shownForm)
  const shown = $derived(shownForm(s.at(-1)));
  const ans = $derived(dayAnswer(r));
  const rows = $derived(r ? [...r.parts, ...(r.formPts != null ? [{ key: 'form', v: r.form, delta: r.form, points: r.formPts }] : [])] : []);

</script>

<div class="fp">
  <header class="hd">
    <Crumb path={[{ href: '#/auswerten', label: t('Analysis|place') }]} here={t('Form and recovery')} />
    <h1 class="ptitle" tabindex="-1" data-page-title>{t('Form and recovery')}</h1>
    <p class="sub">{t('How ready you are today, from your activities, Fitbit and the morning check. Only to look at, no diagnosis.')}</p>
  </header>

  {#if f}
    <section class="card now" data-form-now aria-label={t('Readiness')}>
      {#if r}
        <span class="sc num" data-form-score>{num(r.score)}<small>/100</small></span>
        <span class="tx" data-form-answer={ans.level}>
          <b>{levelWord(ans.level)}</b>
          <span data-form-answer-line>{answerLine(ans.level)}</span>
          {#each answerWhy(ans) as line (line)}<small class="why" data-form-why>{line}</small>{/each}
        </span>
      {:else}
        <span class="tx"><b>{t('Readiness')}</b><span>{t('Comes with your first activities from Strava or with Fitbit: then the app shows each morning what today suits.')}</span></span>
      {/if}
    </section>
    <!-- Tagesvorschlag + next step (Noah 24.11.2026 «1-5a»): what fits to the answer -->
    {#if r}<TagesVorschlag level={ans.level} />{/if}

    <!-- «Was auffällt» (Noah 21.11.2026, K3; 23.11.2026: all values, right under the answer) -->
    <Sec id="auffaellt-h" title={t('What stands out')} sub={t('resting pulse, HRV and sleep of the last days against your normal')}>
      <FormAuffaellt {f} {today} />
    </Sec>

    <!-- «Gefühlt und gemessen» (Noah «1a 2a» 08.12.2026, Antworten überall nutzen): your answer about the night next to the watch; only after an answer -->
    <Sec id="gefuehl-h" title={t('Felt and measured')} sub={t('your answer about the night next to the sleep of the watch')}>
      <FormGefuehl {f} {today} />
    </Sec>

    {#if r}
      <Sec id="parts-h" title={t('What counts today')} sub={t('against your normal of the last 12 months · + helps, − holds back')}>
        <!-- «Diagramme zum Antippen» K3 (Noah 27.10.2026 «1-5 a»): 7 days per row, a tap opens its days -->
        <FormTeile {f} {rows} {today} />
        <FormZeichen {r} />
        {#if f.alarm && suggest.on.performance}<p class="note" data-form-alarm>{t('Resting pulse up and HRV down two days in a row: an easy day may help.')}</p>{/if}
        {#if f.rampHigh && suggest.on.performance}<p class="note" data-form-ramp>{t('Your fitness rose by {n} in 7 days. More than {m} a week often leads to overload.', { n: num(r.ramp), m: RAMP_MAX })}</p>{/if}
      </Sec>
    {/if}

    <Sec id="curve-h" title={t('Over time|form')} sub={t('form · fitness, fatigue and resting pulse can be switched on')}>
      <div class="card chart" data-form-curve>
        {#if s.some((x) => x.load > 0)}
          <!-- UI-Test T3 (G3-01): the one calculation in words, the same on Training -->
          <p class="sum num" data-form-sum>{t('Form {form} = fitness {fit} − fatigue {fat}', { form: shown.form > 0 ? `+${num(shown.form)}` : num(shown.form), fit: num(shown.fit), fat: num(shown.fat) })}</p>
          <!-- «Diagramme zum Antippen» K1 (Noah 27.10.2026 «1-5 a»): axes, the exact day on pointing, the day on a tap -->
          <FormVerlauf {f} {today} />
        {:else}
          <p class="wait">{t('The curve comes with your first activities from Strava.')}</p>
          <!-- Klick-Rundgang A07: the empty text shows the way -->
          {#if !strava.key}<a class="btn sm" href={STRAVA_HASH} data-form-strava>{t('Connect Strava')}</a>{/if}
        {/if}
      </div>
    </Sec>

    <!-- «Belastungslandschaft» (Noah 03.11.2026, Cockpit-Idee 1): the past days and the planned sessions as hills, or as curves -->
    <Sec id="land-h" title={t('Load landscape')} sub={t('past days and planned sessions · hills or curves')}>
      <div class="card chart" data-form-landscape>
        <FormLandschaft {f} {today} />
      </div>
    </Sec>

    <!-- «Was wäre, wenn …» (Noah 03.11.2026, Cockpit-Idee 2): pause, short or long session, a model with a range -->
    <Sec id="whatif-h" title={t('What if …')} sub={t('a pause, a short or a long session · a model with a range')}>
      <div class="card chart" data-form-whatif>
        <FormWasWaere {f} {today} />
      </div>
    </Sec>

    <!-- Noah 23.11.2026 «ja»: only when a tour is running or starts within 7 days; the earlier tours lie over it for comparison -->
    {#if f.tour}
      <Sec id="tour-h" title={t('Tour readiness')} sub={t('before and during a tour of several days: the resting pulse per tour day')}>
        <div class="card tour" data-form-tours>
          <p class="tl" data-tour-now><Mountain size={20} aria-hidden="true" /><span>{tourText(f.tour)}</span></p>
          <!-- «Diagramme zum Antippen» K4 (Noah 27.10.2026 «1-5 a»): one chart, day 1 = tour start, earlier tours on top -->
          <FormTour {f} {today} />
          <p class="hint">{t('A resting pulse rising day after day on a tour often means: more sleep, more food, an easier stage.')}</p>
        </div>
      </Sec>
    {/if}

    <!-- «Form im Vergleich zu früher» (Noah 21.11.2026, K2): the same months of each year, with how sure the statement is -->
    <Sec id="vergleich-h" title={t('Form compared with earlier')} sub={t('watt per heartbeat, resting pulse and hours · the same months of each year')}>
      <FormVergleich {f} {today} />
    </Sec>

    <!-- «Marker» (Noah 21.11.2026, K1): sick, injured, stress, holiday: the evaluations leave these days out and can explain what stands out -->
    <Sec id="marker-h" title={t('Markers')} sub={t('sick, injured, stress, holiday · for the evaluations')}>
      <MarkerCard />
    </Sec>

    <details class="card how" data-form-how ontoggle={(e) => (howOpen = e.currentTarget.open)}>
      <summary><Info size={16} aria-hidden="true" /><span>{t('How the app counts')}</span><ChevronDown class="cv" size={16} aria-hidden="true" /></summary>
      <p>{t('Load: every activity counts, every sport. With a power meter from the power against your FTP, else from Strava’s relative effort, else from pulse and time.')}</p>
      <p>{t('Fitness is the mean load of about {a} days, fatigue of about {b} days. Form = fitness − fatigue: below 0 you are tired, above 0 fresh.', { a: FIT_DAYS, b: FAT_DAYS })}</p>
      <p>{t('Readiness starts at 60. Form, resting pulse, HRV and sleep against your normal, and how you felt in the morning check, add or take away points. 75 and more suits a hard ride, under 35 a rest day.')}</p>
      <p>{t('The answer at the top starts from that number. When two or more of sleep, HRV, resting pulse and the morning check are clearly low, it moves towards rest even if your form is good, and says which values count.')}</p>
      <p>{t('Fitness rising by more than {n} a week is a lot: a calm hint, no rule.', { n: RAMP_MAX })}</p>
      {#if howOpen}<FormNachrechnen {f} {today} />{/if}
    </details>
    <AlleAuswertungen />
  {/if}
</div>

<style>
  .fp {
    display: grid;
    gap: var(--sp-5);
    max-width: 760px;
  }
  .hd {
    display: grid;
    gap: 4px;
  }
  .ptitle {
    margin: 0;
    font: 700 var(--fs-page) / var(--lh-title) var(--font-title);
  }
  .sub {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .now {
    display: flex;
    align-items: center;
    gap: 18px;
    padding: 18px;
  }
  .sc {
    font: 700 var(--fs-display) / 1 var(--font-body);
  }
  .sc small {
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .tx {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .why {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .note,
  .wait,
  .hint {
    margin: 8px 2px 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .chart,
  .tour {
    display: grid;
    gap: 8px;
    padding: 14px 16px;
  }
  .tl {
    display: flex;
    gap: 8px;
    margin: 0;
  }
  .tl :global(svg) {
    flex: none;
    color: var(--hi);
  }
  .how {
    padding: 0 16px;
  }
  .how summary {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap-m);
    cursor: pointer;
    list-style: none;
  }
  .how summary::-webkit-details-marker {
    display: none;
  }
  .how[open] :global(.cv) {
    transform: rotate(180deg);
  }
  .how p {
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .sum {
    margin: 4px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
