<script>
  import { backClose } from '../../ui/backclose.js'; // Regeln der App (14.10.2026): back closes this window first
  /**
   * Hobby pages 2 «Kissenzeit»: a session runs (mockup B7, Noah 10.10.2026, H26a, H27a). The whole screen
   * for the clock: the arc that ran, the marks, the next one in orange, the time left large; only three
   * buttons (sound quieter · pause · end). On a phone the navigation steps back and only «Beenden» stays
   * on top (H26a); on a computer the sidebar folds into a narrow strip («Leiste öffnen» makes the session
   * small: the mini clock floats on every page). «Beenden» saves what ran, without asking; when the time is
   * up the session is saved by itself (flowLog + flowSessions). The end gong comes as a notification on a
   * locked phone, only where the browser can and allowed it (H27a); else a quiet hint.
   * v0.86.0 «Meditation einfach» (mockup D, Noah «1-5 a»): calm. The time left once and large, «noch»
   * above, «nächster Gong in m:ss» below; no «0:01 von 20:00», no legend, no «Beenden» on top; one
   * control row (leiser · Pause · Beenden); the settings fold behind «Einstellungen ›»; on a computer
   * «Leiste öffnen ›» top right makes the session small.
   * v0.93.0 «Meditation Wünsche» (mockups G, H, Noah «1-5 a» 11.10.2026): four clocks, one switch on top
   * «Ring · Sanduhr · Mond · Zahl», remembered (db.settings flow.medClock). Ring = the dial; Sanduhr = the
   * sand runs from the top into the bottom with the time left, a thin stream while it runs, and the time
   * can be hidden («Zeit ausblenden»); Mond = a circle filling from below like water; Zahl = only the
   * digits. All keep «nächster Klang in …», the controls and what they do. No moving stream with reduced
   * motion.
   * acts: for the activity's symbol.
   */
  import { Pause, Play, Square, Volume1, Volume2, Smartphone, Lock, BellRing, ChevronRight, ChevronDown, Check, Eye, EyeOff, MoonStar, Smile } from '@lucide/svelte';
  import Dial from './Dial.svelte';
  import ClockFace from './ClockFace.svelte';
  import ActIcon from '../ActIcon.svelte';
  import { ui, clockState, togglePause, endSession, stopClock, sessionVolume, screen, askNotify, notifyState, notifyWanted, actName, forgotContinue, clockPick, clockHide, discardSession, setMoodBefore } from '../ui.svelte.js';
  import { elapsedSec, remainingSec, isDone, clock, leadLeft } from '../../flowtimer.js';
  import { soundAt, SOUNDS, canVibrate } from '../../flowsounds.js';
  import { bowlWords, medMoodsOffered, CLOCK_KEY, CLOCK_VIEWS, MORE_CLOCK_VIEWS, CLOCK_NAMES, clockPrefOf } from '../../flowmed.js';
  import { db } from '../../db.js';
  import { putSetting } from '../../flowdb.js';
  import { moodLabel } from './words.js';
  import { t, locale } from '../../i18n.svelte.js';
  import { wide } from '../../media.svelte.js';

  let { acts = [] } = $props();
  let dlg = $state();
  const tm = $derived(clockState.tm);
  const now = $derived(clockState.now);
  const act = $derived(tm ? acts.find((a) => a.id === tm.actId) : null);
  const done = $derived(!!tm && isDone(tm, now));
  const el = $derived(tm ? elapsedSec(tm, now) : 0);
  const left = $derived(tm ? remainingSec(tm, now) : 0);
  // «Ohne Ende» (Noah 01.12.2026): no target; the clock counts up and the ring, the hourglass and the moon show one gong interval at a time
  const isOpen = $derived(!!tm?.open);
  const lead = $derived(tm ? leadLeft(tm, now) : 0);
  const step = $derived(isOpen && tm.bowl?.mode === 'every' ? tm.bowl.every * 60 : 0);
  const between = $derived(tm && !isOpen ? tm.bowls.filter((s) => s > 0 && s < tm.targetSec) : []);
  const marks = $derived(between.map((sec) => ({ sec, sound: (tm.marks ?? []).find((m) => m.sec === sec)?.sound })));
  const nextSec = $derived(tm ? (tm.bowls.find((s) => s > el) ?? null) : null);
  const nextMark = $derived(nextSec != null && (isOpen || nextSec < tm.targetSec) ? nextSec : null);
  const soundName = (id) => t(SOUNDS.find((s) => s.id === id)?.name ?? '');
  const title = $derived(tm?.session?.artLabel || (act ? actName(act) : t('Meditation')));
  const subLine = $derived.by(() => {
    if (!tm) return '';
    const parts = [];
    if (tm.session?.name) parts.push(`«${tm.session.name}»`);
    if (isOpen) parts.push(step ? t('No end · gong every {n} min', { n: step / 60 }) : t('No end'));
    else parts.push(t('{n} min', { n: Math.round(tm.targetSec / 60) }));
    if (tm.session?.placeLabel) parts.push(tm.session.placeLabel);
    return parts.join(' · ');
  });
  const modeLine = $derived.by(() => {
    if (!tm?.bowl) return '';
    const w = bowlWords(tm.bowl);
    return t(w.key, w.vars);
  });
  const vol = $derived(tm?.vol ?? 0.8);
  const quiet = $derived(vol < 0.5);
  // v0.86.0 «Meditation einfach» (mockup D): the settings fold behind «Einstellungen ›» under the controls
  let setOpen = $state(false);
  let notify = $state(notifyWanted());
  let perm = $state(notifyState());
  async function toggleNotify() {
    notify = !notify;
    perm = await askNotify(notify);
  }

  /* v0.93.0: the four clocks, remembered */
  let pref = $state(clockPrefOf(null));
  let moreOpen = $state(false); // «More clocks»: the choice of the other hourglasses and the funny clocks
  $effect(() => {
    db.settings
      .get(CLOCK_KEY)
      .then((r) => ((pref = clockPrefOf(r?.value)), (clockHide.v = pref.hideTime)))
      .catch(() => {});
  });
  $effect(() => {
    if (clockPick.v) {
      const p = clockPrefOf(clockPick.v); // the clock of the template just started (never read `pref` here: this effect writes it)
      pref = p;
      clockHide.v = p.hideTime;
    }
  });
  function setPref(patch) {
    pref = clockPrefOf({ ...pref, ...patch });
    clockHide.v = pref.hideTime;
    putSetting(db, CLOCK_KEY, pref);
  }
  const isMore = $derived(MORE_CLOCK_VIEWS.includes(pref.view));
  const CHOOSE_AT = 0.4; // the picture of a clock in the choice: a bit more than a third has run
  const frac = $derived(isOpen ? (step ? (el % step) / step : 0) : tm && tm.targetSec > 0 ? Math.min(1, Math.max(0, el / tm.targetSec)) : 0);
  // without a gong there is no lap to show: only the number
  const view = $derived(isOpen && !step ? 'digits' : pref.view);
  const flowing = $derived(!!tm && !tm.pausedAt && !done);
  // the moon (viewBox 0 0 200 200, radius 92): the water rises from below
  const waterY = $derived(192 - frac * 184);
  // «Zeit ausblenden» (Noah «3a» 13.12.2026): one switch for every clock, also «next gong in …», any time, also while the session runs
  const timeShown = $derived(!pref.hideTime);
  const faceOf = $derived(view === 'ring' || view === 'moon' || view === 'digits' ? null : view);
  // the app was away for long: «Still running?»
  const hm = (ms) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });

  $effect(() => {
    const open = ui.sessionOpen && !!tm?.session;
    if (open && dlg && !dlg.open) dlg.showModal();
    if (!open && dlg?.open) dlg.close();
  });
  const small = () => (ui.sessionOpen = false);
  // «Beenden» before the time is up asks once (Noah «1a» 13.12.2026: a session ended after 6 of 20 minutes); «Ohne Ende» and a finished one do not
  // the question opens below the clock: bring it into view so no button is cut off (rule «Nie abgeschnitten»)
  const reveal = (node) => void node.scrollIntoView?.({ block: 'nearest' });
  let confirmEnd = $state(false);
  // «Bildschirm abdunkeln» (Noah 13.12.2026): one tap makes the screen black (a dark screen saves the battery and does not shine into the room), one tap anywhere brings it back;
  // the clock, the gongs and the screen lock of the page go on. It ends with the session.
  let dim = $state(false);
  $effect(() => {
    if (!tm || done || !ui.sessionOpen) dim = false;
  });
  // «Stimmung vorher» (Noah 13.12.2026): one optional tap before or early in the session; the end screen then shows before and after at a glance
  let moodOpen = $state(false);
  const moodsOffer = $derived(medMoodsOffered(tm?.moodBefore ? [tm.moodBefore] : []));
  $effect(() => {
    if (!tm || done) confirmEnd = false;
  });
  async function end() {
    if (!isOpen && !done && !tm?.saved && !confirmEnd) return void (confirmEnd = true);
    confirmEnd = false;
    await endSession();
  }
  const endAtSeen = () => endSession(clockState.forgot?.seenAt ?? null);
  function close() {
    stopClock();
  }
</script>

<dialog use:backClose class="sess" class:wide={wide.matches} bind:this={dlg} onclose={() => (ui.sessionOpen = false)} oncancel={(e) => (e.preventDefault(), small())} aria-labelledby="sess-h">
  {#if ui.sessionOpen && tm?.session}
    <div class="body">
      <header class="top">
        {#if act}<ActIcon icon={act.icon} ring={act.ring} size={22} />{/if}
        <div class="tt">
          <h2 id="sess-h" class="h">{title}</h2>
          <p class="sub">{subLine}</p>
        </div>
        {#if wide.matches}<button type="button" class="lk side" onclick={small}>{t('Open the sidebar')}<ChevronRight size={16} aria-hidden="true" /></button>{/if}
      </header>

      {#if clockState.forgot}
        <section class="surf forgot" aria-labelledby="forgot-h" data-forgot>
          <h3 id="forgot-h" class="zlabel">{t('Still running?')}</h3>
          <p>{t('The app was not open since {time}. Is the session still running?', { time: hm(clockState.forgot.seenAt) })}</p>
          <div class="acts">
            <button type="button" class="btn hi" onclick={forgotContinue} data-forgot-go>{t('Yes, keep going')}</button>
            <button type="button" class="btn" onclick={endAtSeen} data-forgot-end>{t('End at {time}', { time: hm(clockState.forgot.seenAt) })}</button>
          </div>
        </section>
      {/if}

      {#if !(isOpen && !step)}
      <div class="views" role="group" aria-label={t('Clock')}>
        {#each CLOCK_VIEWS as v (v)}<button type="button" class="vb" class:on={pref.view === v} aria-pressed={pref.view === v} onclick={() => setPref({ view: v })} data-clock-view={v}>{t(CLOCK_NAMES[v])}</button>{/each}
        <button type="button" class="vb" class:on={isMore} aria-expanded={moreOpen} onclick={() => (moreOpen = !moreOpen)} data-more-clocks>{isMore ? t(CLOCK_NAMES[pref.view]) : t('More clocks')}{#if moreOpen}<ChevronDown size={14} aria-hidden="true" />{:else}<ChevronRight size={14} aria-hidden="true" />{/if}</button>
      </div>
      {#if moreOpen}
        <div class="more" role="group" aria-label={t('More clocks')} data-more-list>
          {#each MORE_CLOCK_VIEWS as v (v)}
            <button type="button" class="mc" class:on={pref.view === v} aria-pressed={pref.view === v} onclick={() => (setPref({ view: v }), (moreOpen = false))} data-clock-view={v}>
              <ClockFace view={v} frac={CHOOSE_AT} uid="pick-{v}" mini />
              <span>{t(CLOCK_NAMES[v])}</span>
            </button>
          {/each}
        </div>
      {/if}
      {/if}

      <section class="clock" data-clock={view}>
        {#snippet mid(withK = true)}
          {#if done}
            {#if withK}<span class="k">{t('done|session')}</span>{/if}
            <b class="time num" data-left="0"><Check size={40} aria-hidden="true" /></b>
            <span class="of num">{tm.savedMin ? t('{n} min saved', { n: tm.savedMin }) : t('Time is up ✓')}</span>
          {:else if lead > 0}
            {#if withK}<span class="k">{t('Get ready')}</span>{/if}
            <b class="time num" role="timer" aria-live="off" data-lead={lead}>{lead}</b>
          {:else}
            {#if withK}<span class="k" data-time-hidden={timeShown ? null : ''}>{tm.pausedAt ? t('paused') : !timeShown ? t('Time hidden') : isOpen ? t('running for') : t('left|time')}</span>{/if}
            <b class="time num" role="timer" aria-live="off" data-left={Math.ceil(isOpen ? el : left)} hidden={!timeShown}>{clock(isOpen ? el : left)}</b>
            {#if nextMark != null && timeShown}<span class="next num" title={`${soundName(soundAt(tm, nextSec))}${modeLine ? ` · ${modeLine}` : ''}`}>{t('next gong in {t}', { t: clock(nextSec - el) })}</span>{/if}
          {/if}
        {/snippet}
        {#if faceOf}
          <div class="glass" data-face-box={faceOf}>
            <ClockFace view={faceOf} {frac} {flowing} uid="sess" />
            <div class="gmid">{@render mid(false)}</div>
          </div>
        {:else if view === 'moon'}
          <div class="moon">
            <svg viewBox="0 0 200 200" role="img" aria-label={t('Moon: {n} % of the time has run', { n: Math.round(frac * 100) })}>
              <defs><clipPath id="sess-moon"><circle cx="100" cy="100" r="92" /></clipPath></defs>
              <circle class="mface" cx="100" cy="100" r="92" />
              {#if frac > 0}
                <g clip-path="url(#sess-moon)"><path class="water" d="M0 200 L0 {waterY} Q50 {waterY - 8} 100 {waterY} T200 {waterY} L200 200 Z" /></g>
              {/if}
              <circle class="mrim" cx="100" cy="100" r="92" />
            </svg>
            <div class="mmid">{@render mid()}</div>
          </div>
        {:else if view === 'digits'}
          <div class="digits">{@render mid()}</div>
        {:else}
          <Dial total={isOpen ? step : tm.targetSec} {marks} elapsed={isOpen ? el % step : el} next={isOpen ? null : nextMark}>
            {@render mid()}
          </Dial>
        {/if}
        {#if !done && lead <= 0}
          <div class="hrow">
                      <button type="button" class="lk" aria-pressed={!timeShown} onclick={() => setPref({ hideTime: !pref.hideTime })} data-hide-time>{#if timeShown}<EyeOff size={16} aria-hidden="true" />{t('Hide the time')}{:else}<Eye size={16} aria-hidden="true" />{t('Show the time')}{/if}</button>
            <button type="button" class="lk" onclick={() => (dim = true)} data-dim><MoonStar size={16} aria-hidden="true" />{t('Dim the screen')}</button>
            {#if tm?.session}<button type="button" class="lk" aria-expanded={moodOpen} onclick={() => (moodOpen = !moodOpen)} data-mood-before><Smile size={16} aria-hidden="true" />{tm.moodBefore ? t('Before: {mood}', { mood: moodLabel(tm.moodBefore) }) : t('Mood before')}</button>{/if}
          </div>
          {#if moodOpen && tm?.session}
            <div class="mbrow" role="group" aria-label={t('Mood before')} data-mood-before-list>
              {#each moodsOffer as m (m.id)}<button type="button" class="chip" class:on={tm.moodBefore === m.id} aria-pressed={tm.moodBefore === m.id} onclick={() => setMoodBefore(m.id)} data-mood-before-pick={m.id}>{moodLabel(m.id)}</button>{/each}
            </div>
          {/if}
        {/if}
        {#if done}
          <div class="acts">
            <button type="button" class="btn hi big" onclick={close} data-close-session>{t('Close')}</button>
          </div>
        {:else if confirmEnd}
          <section class="surf endask" aria-labelledby="endask-h" data-end-ask use:reveal>
            <h3 id="endask-h" class="zlabel">{t('End before the time?')}</h3>
            <p>{el >= 60 ? t('Only {a} of {b} min so far. Ending saves what ran.', { a: clock(el), b: Math.round(tm.targetSec / 60) }) : t('Under a minute: ending would not save it. Only {a} of {b} min so far.', { a: clock(el), b: Math.round(tm.targetSec / 60) })}</p>
            <div class="acts">
              <button type="button" class="btn hi" onclick={() => (confirmEnd = false)} data-end-keep>{t('Keep going')}</button>
              <button type="button" class="btn" onclick={end} data-end-confirm>{t('End now')}</button>
              {#if el >= 60}<button type="button" class="btn" onclick={discardSession} data-end-discard>{t('Do not save')}</button>{/if}
            </div>
          </section>
        {:else}
          <div class="acts three">
            <button type="button" class="rb" aria-pressed={quiet} onclick={() => sessionVolume(quiet ? 0.8 : 0.3)}><span class="rc">{#if quiet}<Volume2 size={24} aria-hidden="true" />{:else}<Volume1 size={24} aria-hidden="true" />{/if}</span>{quiet ? t('louder|sound') : t('quieter|sound')}</button>
            <button type="button" class="rb main" onclick={togglePause}><span class="rc">{#if tm.pausedAt}<Play size={30} aria-hidden="true" />{:else}<Pause size={30} aria-hidden="true" />{/if}</span>{tm.pausedAt ? t('Continue') : t('Pause')}</button>
            <button type="button" class="rb stop" onclick={end} data-end-session><span class="rc"><Square size={20} aria-hidden="true" /></span>{t('End|session')}</button>
          </div>
        {/if}
        <p class="foot">{t('Locking the screen is fine')}{' · '}<button type="button" class="lk" aria-expanded={setOpen} onclick={() => (setOpen = !setOpen)} data-session-settings>{t('Settings')}{#if setOpen}<ChevronDown size={16} aria-hidden="true" />{:else}<ChevronRight size={16} aria-hidden="true" />{/if}</button></p>
      </section>

      {#if setOpen}
        <section class="surf during">
          <h3 class="zlabel">{t('During the session')}</h3>
          <div class="row"><Smartphone size={20} aria-hidden="true" /><span><b>{screen.held ? t('The screen stays on') : t('The screen may go dark')}</b><small>{screen.held ? t('until the end or a pause') : t('this browser cannot keep it on; the time stays right')}</small></span></div>
          <div class="row"><Lock size={20} aria-hidden="true" /><span><b>{t('Locking the screen is fine')}</b><small>{t('Android: the gongs come anyway. iPhone: sounds in between only with the screen open; the end gong comes when you unlock.')}</small></span></div>
          <div class="row vol"><Volume2 size={20} aria-hidden="true" /><label><b>{t('Gong volume')}</b><span class="vr"><small>{t('soft')}</small><input type="range" min="0" max="1" step="0.05" value={vol} oninput={(e) => sessionVolume(Number(e.currentTarget.value))} /><small>{t('loud')}</small></span></label></div>
          {#if perm === 'none'}
            <div class="row"><BellRing size={20} aria-hidden="true" /><span><b>{t('End gong as a notification')}</b><small>{t('This browser cannot show notifications. Keep the screen open for the end gong.')}</small></span></div>
          {:else}
            <label class="row swr"><BellRing size={20} aria-hidden="true" /><span><b>{t('End gong as a notification')}</b><small>{perm === 'denied' ? t('Notifications are blocked in this browser.') : t('if the sound cannot play on a locked phone')}</small></span><input type="checkbox" class="switch" checked={notify && perm !== 'denied'} disabled={perm === 'denied'} onchange={toggleNotify} /></label>
          {/if}
          {#if tm.marks?.some((m) => m.sound === 'vibrate') && !canVibrate()}<p class="hint">{t('Vibration only works on Android; an iPhone cannot vibrate from a web page.')}</p>{/if}
          <p class="hint">{t('Pause stops the clock. End saves what ran, without asking.')}</p>
          {#if !wide.matches && !done}<button type="button" class="lk" onclick={small}><ChevronDown size={16} aria-hidden="true" />{t('Make small, it keeps running')}</button>{/if}
        </section>
      {/if}
    </div>
    {#if dim}
      <button type="button" class="dimmer" onclick={() => (dim = false)} aria-label={t('Tap to bring the screen back')} data-dimmer><span>{t('Tap to bring the screen back')}</span></button>
    {/if}
  {/if}
</dialog>

<style>
  .sess {
    width: 100vw;
    max-width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    margin: 0;
    padding: 0;
    border: 0;
    background: var(--ground);
    color: var(--ink);
  }
  .sess[open] {
    display: flex;
  }
  .sess::backdrop {
    background: var(--ground);
  }
  .body {
    flex: 1;
    min-width: 0;
    overflow-y: auto;
    padding: 16px var(--gut) calc(24px + env(safe-area-inset-bottom));
  }
  .wide .body {
    padding: 24px 48px 40px;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: 1280px;
    margin: 0 auto 24px;
  }
  .tt {
    flex: 1;
    min-width: 0;
  }
  .h {
    margin: 0;
    font: 800 var(--fs-title)/1.1 var(--font-brand);
  }
  .sub {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .clock {
    max-width: 520px;
    margin: 0 auto;
    padding: 8px 0 0;
  }
  .wide .clock :global(.dial) {
    width: min(100%, 470px);
  }
  .forgot {
    max-width: var(--w-text);
    margin: 0 auto 16px;
    padding: 16px 18px;
  }
  .forgot p {
    margin: 4px 0 12px;
  }
  .forgot .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .views {
    display: flex;
    width: fit-content;
    max-width: 100%;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px;
    margin: 0 auto 8px;
    padding: 4px;
    border-radius: var(--r-4);
    background: var(--paper);
    box-shadow: 0 1px 2px var(--shadow);
  }
  .vb {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    padding: 0 11px;
    border: 0;
    border-radius: 999px;
    background: none;
    color: var(--ink-2);
    font: 600 var(--fs-small)/1 var(--font-body);
    cursor: pointer;
  }
  .vb.on {
    background: var(--accent);
    color: var(--paper);
  }
  .glass,
  .digits {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    text-align: center;
  }
  .endask {
    max-width: 440px;
    margin: 16px auto 0;
    padding: 14px 18px;
    text-align: center;
  }
  .endask .acts {
    flex-wrap: wrap;
    margin-top: 12px;
  }
  .endask .acts .btn {
    flex: 1 1 40%;
    justify-content: center;
  }
  .endask .acts .btn.hi {
    flex-basis: 100%;
  }
  .hrow {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 2px 14px;
    width: 100%;
    margin: 4px auto 0;
  }
  .mbrow {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin: 4px auto 0;
    max-width: 440px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 6px 14px;
    border: 1.5px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small)/1.3 var(--font-body);
    cursor: pointer;
  }
  .chip.on {
    border-color: var(--accent);
    background: var(--accent);
    color: var(--paper);
  }
  /* black over the whole session; the text is a quiet grey so a dark room does not light up */
  .dimmer {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 0 0 max(24px, env(safe-area-inset-bottom));
    border: 0;
    background: var(--dim-bg);
    color: var(--dim-ink);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .more {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
    gap: 8px;
    max-width: 440px;
    margin: 0 auto 12px;
  }
  .mc {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-height: var(--tap-m);
    padding: 8px 4px;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
    color: var(--ink-2);
    font: 600 var(--fs-small)/1.2 var(--font-body);
    cursor: pointer;
  }
  .mc.on {
    border-color: var(--accent);
    background: var(--paper-2);
    color: var(--ink);
  }
  .gmid {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .moon {
    position: relative;
    width: min(100%, 380px);
    margin: 0 auto;
    aspect-ratio: 1;
  }
  .wide .moon {
    width: min(100%, 470px);
  }
  .moon svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .mface {
    fill: var(--paper);
  }
  .water {
    fill: var(--accent);
    fill-opacity: 0.3;
  }
  .mrim {
    fill: none;
    stroke: var(--accent);
    stroke-width: 3;
  }
  .mmid {
    position: absolute;
    inset: 22%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    text-align: center;
  }
  .digits {
    --fs-huge: calc(var(--fs-display) * 1.8);
    justify-content: center;
    min-height: min(46dvh, 380px);
  }
  .digits .time {
    font-size: var(--fs-huge);
  }
  .digits .next {
    margin-top: 10px;
  }
  .next {
    color: var(--hi);
    font-weight: 600;
    font-size: var(--fs-small);
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 0 4px;
    margin: 18px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .side {
    flex: none;
  }
  .during {
    max-width: 520px;
    margin: 20px auto 0;
    padding: 14px 18px;
  }
  .during .zlabel {
    margin-top: 0;
  }
  .k {
    color: var(--ink-2);
    font-size: var(--fs-body);
  }
  .time {
    font: 800 var(--fs-display)/1 var(--font-brand);
    color: var(--ink);
  }
  .of {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .acts {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-top: 20px;
  }
  .acts.three {
    justify-content: center;
    gap: 24px;
    align-items: flex-start;
  }
  .big {
    min-height: var(--row-m);
    min-width: 200px;
    border-radius: 12px;
  }
  .rb {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    min-width: 88px;
    padding: 4px;
    border: 0;
    background: none;
    color: var(--ink);
    font: 600 var(--fs-small)/1.2 var(--font-body);
    cursor: pointer;
  }
  .rc {
    display: grid;
    place-items: center;
    width: 60px;
    height: 60px;
    border: 1.5px solid var(--line-strong);
    border-radius: 50%;
    background: var(--paper);
    color: var(--ink);
  }
  .main .rc {
    width: 78px;
    height: 78px;
    border-color: var(--accent);
    background: var(--accent);
    color: var(--paper);
  }
  .stop .rc {
    border-color: var(--bad);
    color: var(--bad);
  }
  .row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 0;
    border-top: 1px solid var(--line);
    line-height: 1.35;
  }
  .row > :global(svg) {
    flex: none;
    margin-top: 2px;
    color: var(--ink-2);
  }
  .row > span,
  .row > label {
    flex: 1;
    min-width: 0;
  }
  .row b {
    display: block;
    font-weight: 600;
  }
  .row small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .vr {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .vr input {
    flex: 1;
    min-width: 0;
    min-height: var(--tap);
    accent-color: var(--accent);
  }
  .swr {
    align-items: center;
    cursor: pointer;
  }
  .switch {
    flex: none;
    appearance: none;
    width: 52px;
    height: 30px;
    margin: 0;
    border-radius: 15px;
    background: var(--line-strong);
    position: relative;
    cursor: pointer;
  }
  .switch::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--paper);
    transition: transform 0.15s;
  }
  .switch:checked {
    background: var(--accent);
  }
  .switch:checked::after {
    transform: translateX(22px);
  }
  .hint {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .lk {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: var(--tap);
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
</style>
