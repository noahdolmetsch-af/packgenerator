<script>
  // Heute in Bausteine (Noah 29.11.2026 «a»): the greeting band of Heute: the greeting, date and weather, «Was häsch vor?» and the rows
  // under it, which are blocks of their own (./bausteine, place «gruss»).
  import HelloSheet from '../HelloSheet.svelte'; // HG1d
  import GoalChips from '../GoalChips.svelte';
  import RaceLine from '../../race/RaceLine.svelte'; // Paket U «3b»: «Race in X days»
  import HomePlaceForm from '../../know/HomePlaceForm.svelte';
  import Bausteine from './Bausteine.svelte';
  import HeuteLebt from '../HeuteLebt.svelte'; // «Das Heutebild weiss es» (Probe 3, Noah «1-5a» 19.12.2026): the picture in place of the date and weather line
  import { ops } from '../../bedienung.svelte.js';
  import { heute } from './kontext.js';
  import { strava } from '../../strava/client.svelte.js';
  import { phone } from '../../media.svelte.js';
  import { countUse } from '../usage.js';
  import { openNew } from '../../nav.js';
  import { t, tn } from '../../i18n.svelte.js';

  // «Starte hier» (Noah «1a» 07.12.2026): while the app is new, its card stands right under the greeting and the chips (a snippet of Home.svelte);
  // whoever has done something lately sees «Letzte Aktivität» first (block order 2), «Starte hier» follows it
  let { first = null } = $props();
  const h = heute();
  let placeOpen = $state(false);
</script>

<section class="greet solo" aria-labelledby="hello-h" data-section="greeting">
  <div class="ghead">
    <div class="hi-text">
      <!-- UI-Ziele #15 (Noah 20.10.2026 «freigabe»): the short greeting is the button itself, no «antippen» line -->
      {#if h.night}<h1 id="hello-h" class="hello">{h.hello}</h1>{:else}<HelloSheet name={h.userName} label={h.hello} />{/if}
      <!-- «Handy: Seitenanfang» (Noah «1-5a» 05.12.2026, Frage 2a): date, weather and the next race stand in one row, not three -->
      <div class="meta">
        {#if ops.heutelebt && h.wx}<HeuteLebt />{:else}<p class="dl">{phone.matches ? h.shortDate : h.dateLine}{#if h.wx}<span aria-hidden="true">{' · '}</span><a class="wxa" href="#/wetter" title={t('Weather at your home place')} data-weather-home><span class="sr">{t('Weather at your home place')}: </span><span class="wx" data-weather>{h.wx.text}</span>{#if h.wx.hi != null}{' '}<span class="wxr" data-weather-range>{t('↑{hi}° ↓{lo}°', { hi: h.wx.hi, lo: h.wx.lo })}</span>{/if}{' ›'}</a>{:else if h.ready}<span aria-hidden="true">{' · '}</span><a class="wxa" href="#/wetter" data-weather-home>{t('Weather at your home place')}{' ›'}</a>{/if}{#if h.ready}<span aria-hidden="true">{' · '}</span><button type="button" class="wearq" onclick={h.openWear} data-wear-open>{t('What do I wear?')}</button>{/if}{#if strava.changes.length}<span aria-hidden="true">{' · '}</span><span data-strava-questions>{tn(strava.changes.length, '{n} question from Strava', '{n} questions from Strava')}</span>{/if}</p>{/if}
        {#if h.loaded}<RaceLine today={h.today} />{/if}
      </div>
      {#if h.mundart}<p class="mundart" data-mundart lang="gsw">{h.mundart}</p>{/if}
      <!-- UI-Ziele #17 (Noah 20.10.2026 «freigabe»): «Was häsch vor?» as chips; while customising a list to sort -->
      <!-- «Alltag sichtbar» (Noah 24.10.2026 «1a»): the quick start «Heute fahren» stays visible at night too -->
      {#if h.ready}<GoalChips next={h.next} now={h.now} hideTrip={h.tourOnce} hideTick={h.hakenTop} onride={h.startQuick} ontrip={() => (countUse('trip'), openNew('list'))} />{/if}
      {#if !h.wx && h.ready && !h.emptyDevice}
        {#if !h.place}
          <button type="button" class="linkq" aria-expanded={placeOpen} onclick={() => (placeOpen = !placeOpen)}>{t('Set your home place for the weather')}</button>
          <!-- Alles fertig (Noah 24.10.2026 «1a»): the weather page stays one tap away without a home place: the link «Weather at your home place ›»
               in the date line. Wohnort (Noah 30.11.2026 «5a»): the second link «Weather page ›» here is gone, it led to the same page. -->
        {/if}
      {/if}
      {#if placeOpen}<div class="pf"><HomePlaceForm onchosen={() => (placeOpen = false)} /></div>{/if}
    </div>
  </div>
  <!-- the rows under the greeting are blocks of their own (./bausteine, place «gruss»): Favoriten, Heute abhaken, «Was ist neu», the sentence, the day's sentence, the idea -->
  <Bausteine slot="gruss" mark={first} markAfter={2} />
</section>

<style>
  .linkq {
    min-height: var(--tap);
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 15px var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
    text-align: left;
  }
  /* 1. greeting */
  .greet {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    align-items: end;
  }
  @media (min-width: 900px) {
    .greet {
      grid-template-columns: minmax(0, 1fr) minmax(320px, 480px);
      gap: 32px;
    }
    .greet.solo {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  /* «Platz am Computer» (Noah «1-5a» 03.12.2026, Seite Heute): with a mouse the blocks under the greeting stand one step closer */
  @media (min-width: 900px) and (pointer: fine) {
    .greet.solo {
      row-gap: var(--sp-4);
    }
  }
  /* «Platz am Computer» (Noah «ja» 05.12.2026, «fortfahren» 06.12.2026): «Frage am Morgen» and «Für heute» stand one under the other with «Heute abhaken» between them;
     on a wide window they stand side by side (two equal columns), «Heute abhaken» keeps its own full row under them. Alone, each takes the full width. */
  @media (min-width: 1100px) and (pointer: fine) {
    .greet.solo {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: var(--sp-4);
    }
    .greet.solo > :global(*) {
      grid-column: 1 / -1;
      order: 5;
    }
    .greet.solo > .ghead {
      order: 0;
    }
    .greet.solo > :global(.fm),
    .greet.solo > :global(.fh) {
      align-self: stretch;
    }
    /* «Letzte Aktivität» (Noah 06.12.2026): the newest thing done stands first, in the full width, right under the greeting; so does the ski tour on its day (SkiTourtag, Noah 19.12.2026 «1-5a») */
    .greet.solo > :global([data-letzte]),
    .greet.solo > :global([data-abschnitte-host]),
    .greet.solo > :global([data-section='weiterhoeren']), /* «Weiterhören» (Noah 31.12.2026 «a»): one calm line, stays on top */
    .greet.solo > :global([data-examples-band]), /* «Das sind Beispiele» (Noah «5a» 01.01.2027): stays on top, before «Letzte Aktivität» */
    .greet.solo > :global([data-ski-tourtag]) {
      order: 0;
    }
    .greet.solo > :global(.fm) {
      grid-column: 1;
      order: 1;
    }
    .greet.solo > :global(.fh) {
      grid-column: 2;
      order: 2;
    }
    .greet.solo > :global(.hktop) {
      order: 3;
    }
    /* «Ruhige Karten» (Noah «1-5a» 01.01.2027, 4a): the calm card of the first days stands on top, in the full width */
    .greet.solo > :global([data-first-card]) {
      order: 0;
    }
    :global(.greet.solo:not(:has(> .fh)) > .fm),
    :global(.greet.solo:not(:has(> .fm)) > .fh) {
      grid-column: 1 / -1;
    }
  }
  /* v0.101.0 Design-Refresh P2 (H1): the greeting alone in the heading, date and weather in one quiet
     line under it (since «Neuer Schwung» 26.10.2026 «Customise the start page» is at the bottom) */
  .ghead {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px 24px;
    min-width: 0;
  }
  .hi-text {
    flex: 1 1 440px; /* HG1a: room for the greeting's question (was 320px) */
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  .greet :global(.hello) {
    margin: 0;
    font: 700 var(--fs-page) / 1.1 var(--font-body);
    /* HG1a: the longer Swiss greeting (a question) is a little smaller, as in the mockup */
    font-size: var(--fs-title);
    line-height: 1.15;
    letter-spacing: -0.01em;
    overflow-wrap: break-word;
  }
  /* «Wetter-Sprüche auf Mundart» (Idee 27): one quiet line under the date and weather */
  .mundart {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-style: italic;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 14px;
  }
  .meta :global(.raceline) {
    margin: 0;
  }
  .dl {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  @media (max-width: 719px) {
    .greet :global(.hello) {
      font-size: 25px;
    }
  }
  .pf {
    max-width: 520px;
  }
  .wxr {
    white-space: nowrap;
  }
  /* «Neuer Schwung» (Noah 26.10.2026 «diese beiden buttons scheinen verschoben zu sein»): the weather and «What do I
     wear?» sit in the date line as two quiet links (they were a crooked row of their own under the chips);
     «332 Use Cases»: «was ziehe ich an, wetter für meinen standort (höchst- und tiefsttemperatur)» on Heute */
  .wxa,
  .wearq {
    display: inline;
    padding: 12px 0; /* a taller tap area without moving the line */
    margin: -12px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    text-decoration-color: var(--line-strong);
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .wxa:hover,
  .wearq:hover {
    color: var(--ink);
    text-decoration-color: currentColor;
  }
</style>
