<script>
  /**
   * «Challenges» (Noah 21.11.2026 «4a», Entwurf freigegeben 22.11.2026): #/flow/challenges, in Meilensteine. One page for
   * every challenge with a daily goal:
   *   «Running now»  Draussen (60 minutes outdoors, counts Strava by itself) and your own daily goals, each as a card with
   *                  «Tick off» (the goal of today is reached) and, under «More», smaller or larger amounts;
   *   «New challenge»  name, unit (minutes, a count, steps), goal per day, first and last day;
   *   «Ideas»        a few to take over, only ideas, nothing starts by itself;
   *   «Over»         ended ones with their days reached, to start again or delete (with Undo).
   * The older «do X n times until a day» challenges (src/lib/challenge.js) keep living on Meilensteine.
   * «Challenges einfacher» (Noah «3a» 01.01.2027, `docs/decisions/challenges-einfacher.md`): first everything that runs («Running now», also the week
   * challenges and the counter challenges), then «Over (n)» as one closed line, then ONE card «New challenge» with the button and the ideas as chips
   * (a tap on an idea starts it at once, with Undo); the sentence, the week ideas, Draussen and the question every 10 days (AskCard) stand behind «More ways».
   */
  import { Plus, Sprout } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../../lib/db.js';
  import { OUTDOOR_KEY, outdoorOf } from '../../lib/outdoor.js';
  import { yearReady } from '../../lib/outdoor-year.js';
  import KlappZeile from '../../lib/ui/KlappZeile.svelte';
  import { ASK_KEY, askDue } from '../../lib/challengeask.js';
  import { toast } from '../../lib/flow/ui.svelte.js';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import OutdoorCard from '../../lib/home/OutdoorCard.svelte';
  import AskCard from '../../lib/challenges/AskCard.svelte';
  import ZielCard from '../../lib/challenges/ZielCard.svelte';
  import ZielSheet from '../../lib/challenges/ZielSheet.svelte';
  import SatzCard from '../../lib/challenges/SatzCard.svelte';
  import WocheCard from '../../lib/challenges/WocheCard.svelte';
  import { zieleQuery, saveOne, removeOne, stopOne, removeWithUndo } from '../../lib/challenges/zieldb.js';
  import { running, standing, newZiel, SUGGESTIONS } from '../../lib/tagesziel.js';
  import { localDay } from '../../lib/localday.js';
  import { t, tn, locale } from '../../lib/i18n.svelte.js';

  const today = localDay();
  const q = zieleQuery();
  const list = $derived($q ?? []);
  const now = $derived(running(list, today));
  const over = $derived(list.filter((c) => !now.includes(c)));
  const ideas = $derived(SUGGESTIONS.filter((s) => !list.some((c) => c.name === t(s.name))));

  // «Dein Draussen-Jahr» stays findable after «Close» (Noah «5.1» 06.12.2026): the look back at the challenge Outdoors that is over
  const oq = liveQuery(() => db.settings.get(OUTDOOR_KEY));
  const outdoorOver = $derived.by(() => {
    const r = outdoorOf($oq?.value);
    return r?.from && (r.closed || r.stopped || today > r.until) && yearReady(r, today) ? r : null;
  });
  // nothing runs (no own challenge, no Draussen): «Running now» stays away and the card «New challenge» says so in its first line (Fund F-17)
  const outdoorLive = $derived.by(() => {
    const r = outdoorOf($oq?.value);
    return !!(r?.from && !r.closed && !r.stopped && today <= r.until);
  });
  // the question every 10 days (AskCard) stands first behind «More ways»; the line is open while the question is due, so it is seen (Noah «3a» 01.01.2027, selbst entschieden)
  const aq = liveQuery(async () => (await db.settings.get(ASK_KEY))?.value ?? null);
  const askOpen = $derived($aq !== undefined && askDue($aq, today));
  // the week challenges and the counter challenges («5 × Gym») run in their own cards; they tell here how many
  let nWoche = $state(0);
  let nSatz = $state(0);
  const nothing = $derived(!now.length && !outdoorLive && !nWoche && !nSatz);
  const overCount = $derived(over.length + (outdoorOver ? 1 : 0));
  const dayText = (x) => new Date(`${x}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' });
  let YearC = $state(null);
  let yearOpen = $state(false);
  async function openYear() {
    YearC ??= (await import('../../lib/home/OutdoorYear.svelte')).default;
    yearOpen = true;
  }

  let open = $state(false);
  let edit = $state(null);
  let preset = $state(null);
  // «Tap an idea = it runs» (Noah «4a» 01.01.2027): today is day 1, the goal and the days come from the idea, Undo in the message; the pencil on its card changes everything
  async function startIdea(s) {
    const c = newZiel({ today, name: t(s.name), unit: s.unit, word: s.word ? t(s.word) : '', link: s.link ?? '', goal: s.goal, days: s.days });
    if (!c) return;
    await saveOne(c);
    toast(t('«{name}» runs since today, {n} days. Change it with the pencil.', { name: c.name, n: s.days }), () => removeOne(c.id));
  }
  const start = (c = null, p = null) => ((edit = c), (preset = p), (open = true));
  const again = (c) => start(null, { name: c.name, unit: c.unit, word: c.word, goal: c.goal, days: standing(c, today)?.total });
  const reached = (c) => {
    const s = standing(c, today);
    return t('{n} of {total} days reached', { n: s.doneN, total: s.total });
  };
</script>

<div class="ch" data-challenges-page>
  <header class="ph">
    <Crumb path={[{ href: '#/flow/milestones', label: t('Milestones') }]} here={t('Challenges|page')} />
    <PageHead title={t('Challenges|page')} text={t('Goals per day that you set yourself: minutes, a count or steps. Every day that reaches the goal counts. All of it is changeable.')} />
  </header>

  <section class="blk" aria-labelledby="ch-now" data-challenges-now hidden={nothing}>
    <h2 id="ch-now" class="sh">{t('Running now')}</h2>
    <OutdoorCard {today} noOffer runOnly />
    {#each now as c (c.id)}<ZielCard {c} {today} onput={saveOne} onedit={() => start(c)} />{/each}
    <WocheCard {today} part="running" onrunning={(n) => (nWoche = n)} />
    <SatzCard {today} part="running" onrunning={(n) => (nSatz = n)} />
  </section>

  {#if overCount}
    <details class="blk over" data-challenges-over>
      <KlappZeile data-challenges-over-toggle>{t('Over ({n})', { n: overCount })}</KlappZeile>
      <div class="blk in">
        {#if outdoorOver}
          <div class="cc row" data-outdoor-over-row>
            <span class="nm">{outdoorOver.name === 'Outdoors' ? t('Outdoors') : outdoorOver.name}<small>{dayText(outdoorOver.from)} – {dayText(outdoorOver.until)}</small></span>
            <button type="button" class="btn sm" onclick={openYear} data-outdoor-year-open><Sprout size={16} aria-hidden="true" />{t('Your outdoor year')}</button>
          </div>
        {/if}
        {#each over as c (c.id)}
          <div class="cc row" data-ziel-over={c.id}>
            <span class="nm">{c.name}<small>{reached(c)}</small></span>
            <button type="button" class="btn sm" onclick={() => again(c)}>{t('Start again')}</button>
            <button type="button" class="btn sm" onclick={() => removeWithUndo(c)}>{t('Delete')}</button>
          </div>
        {/each}
      </div>
    </details>
  {/if}

  <!-- ONE card with the ways to start (Noah «jetzt» 11.12.2026, Fund F-17; «3a» 01.01.2027): the window, the ideas as chips; everything else behind «More ways» -->
  <SatzCard {today} title={t('New challenge')} part="new" fold foldOpen={askOpen}>
    {#snippet ask()}<AskCard {today} onchallenge={() => start()} />{/snippet}
    {#snippet before()}
      <div class="newc" data-ziel-new-row>
        {#if nothing}<p data-challenges-empty>{t('Nothing is running. Start one, for example stretching for 10 minutes, 8000 steps or 8 glasses of water.')}</p>
        {:else}<p>{t('For example stretching for 10 minutes, 8000 steps or 8 glasses of water.')}</p>{/if}
        <button type="button" class="btn hi" onclick={() => start()} data-ziel-new><Plus size={16} aria-hidden="true" />{t('New challenge')}</button>
      </div>
      {#if ideas.length}
        <div class="ideas" data-ziel-ideas>
          <span class="quiet">{t('Or take over an idea. It starts today.')}</span>
          <span class="chips">{#each ideas as s (s.name)}<button type="button" class="btn sm" onclick={() => startIdea(s)} data-ziel-idea>{t(s.name)}</button>{/each}</span>
        </div>
      {/if}
    {/snippet}
    {#snippet after()}
      <WocheCard {today} part="ideas" />
      <div class="way"><OutdoorCard {today} offerOnly /></div>
    {/snippet}
  </SatzCard>

  <p class="next"><a href="#/flow/milestones">{t('Back to Milestones')}</a></p>
</div>

{#if yearOpen && YearC && outdoorOver}<YearC rec={outdoorOver} {today} onclose={() => (yearOpen = false)} />{/if}

<ZielSheet bind:open c={edit} {preset} {today} onsave={saveOne} onstop={stopOne} onremove={removeWithUndo} />

<style>
  .ch {
    display: grid;
    gap: 16px;
    max-width: 720px;
  }
  .blk {
    display: grid;
    gap: 10px;
  }
  .blk[hidden] {
    display: none;
  }
  .sh {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: var(--fs-body);
    color: var(--ink-2);
  }
  .cc {
    padding: 12px 16px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    box-shadow: var(--card-shadow);
  }
  .way:not(:has(section)) {
    display: none;
  }
  .way {
    padding-top: 10px;
    border-top: 1px solid var(--card-line);
  }
  .newc {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--card-line);
  }
  .newc p {
    flex: 1 1 16rem;
    margin: 0;
    color: var(--ink-2);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }
  .nm {
    flex: 1 1 10rem;
    display: grid;
    font-weight: 650;
  }
  .nm small {
    color: var(--ink-3);
    font-weight: 400;
    font-size: var(--fs-small);
  }
  .over .in {
    padding-top: 4px;
  }
  .ideas {
    display: grid;
    gap: 6px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--card-line);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .quiet {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .next {
    margin: 0;
  }
</style>
