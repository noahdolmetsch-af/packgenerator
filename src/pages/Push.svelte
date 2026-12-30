<script>
  let { embedded = false } = $props(); // inside the one page «Reminders» (Noah «2a» 19.12.2026): its head and tabs stay with the host
  import PasstHier from '../lib/ui/PasstHier.svelte'; // Wegweiser 8: «Fits here»
  /**
   * Erinnerungen aufs Handy (Web-Push; Noah 15.10.2026 «1a 2b 3a 4b 5a»): Ich › Erinnerungen aufs Handy
   * (#/me/push). 5a: one main switch and one switch per kind; 2b: everything off until switched on one by
   * one. Turning the main switch on asks Chrome once for notifications and signs this phone up; then the
   * app sends the server its next reminders (push/client.js), and the server sends them at their time.
   * Paket B (anleitung.md Teil 7): «Adresse für cron-job.org kopieren» fetches the tick address (with the
   * code the server made itself) and copies it; when the clipboard refuses, the address is shown to select.
   * Idee A1 (Noah 27.10.2026 «3a»): «One message in the morning» (on unless switched off, push/morning.js).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { t, tn } from '../lib/i18n.svelte.js';
  import { KINDS, PUSH_GROUPS, PUSH_KEY, pushOf, watchable } from '../lib/push/schedule.js';
  import { localDay } from '../lib/localday.js';
  import { dayShort } from '../lib/flow/words.js';
  import { supported, permission, syncNow, off, testNow, cronUrl } from '../lib/push/client.js';
  import ErinnerungenReiter from '../lib/ich/ErinnerungenReiter.svelte'; // «Erinnerungen an einem Ort»: In der App · Aufs Handy · Hinweise · Termine
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import EveOffer from '../lib/remindlearn/EveOffer.svelte';
  import { remindOf, withAt } from '../lib/abfragen/erinnerung.js';
  import { DAILY, DAILY_KINDS } from '../lib/push/taeglich.js';
  import { BellRing, Send, Info, Copy, Check, ChevronRight } from '@lucide/svelte';
  import '../lib/ich/ich.css';

  const pushQ = liveQuery(() => db.settings.get(PUSH_KEY));
  const p = $derived(pushOf($pushQ?.value));
  // «Täglich» (Noah 13.12.2026 «4a»): the daily messages and their times, from the one list push/taeglich.js
  const dailyQ = liveQuery(() => db.settings.bulkGet(DAILY.map((e) => e.rec)));
  const dailyAt = (e) => remindOf(($dailyQ ?? [])[DAILY.indexOf(e)]?.value).at || e.std;
  const tripsQ = liveQuery(() => db.trips.toArray());
  const watchTrips = $derived(watchable($tripsQ ?? [], localDay()));
  const can = supported();
  // the first sentence of a hint stays in the row, the rest sits behind «More» (Impeccable 29.12.2026, Noah «1-5a» Fund 2)
  const split = (x) => { const i = x.search(/[.!?](\s|$)/); return i < 0 || i >= x.length - 1 ? [x, ''] : [x.slice(0, i + 1), x.slice(i + 1).trim()]; };
  let busy = $state(false);
  let msg = $state('');
  let planned = $state(null);

  // the browser's answer, read again after every try (the person may have changed it in the lock menu)
  let perm = $state(permission());
  const WHY = {
    unsupported: 'This browser cannot get reminders. On the phone it works in Chrome.',
    denied: 'Your browser blocks notifications.',
    not_set_up: 'The server is not set up for this yet.',
    storage_not_set_up: 'The server is not set up for this yet.',
  };
  // blocked: the status line says so and the steps show under it (blocked), so no second message
  const fail = (e) => (msg = e?.code === 'denied' ? '' : t(WHY[e?.code] ?? 'The server could not be reached. Try again later.'));

  async function save(value) {
    await db.settings.put({ key: PUSH_KEY, value });
  }
  async function sync() {
    busy = true;
    msg = '';
    try {
      const out = await syncNow({ force: true });
      planned = out ? out.items + out.weather : null;
    } catch (e) {
      fail(e);
    }
    busy = false;
  }
  async function setMain(on) {
    if (on && !can) return (msg = t(WHY.unsupported));
    await save({ ...p, on });
    if (on) {
      await sync();
      perm = permission();
      if (msg) await save({ ...p, on: false });
    } else {
      planned = null;
      await off();
    }
  }
  async function setKind(key, on) {
    await save({ ...p, kinds: { ...p.kinds, [key]: on } });
    if (p.on) await sync();
  }
  // a daily message: switching on keeps its time (6:45 or 20:30 at the start); a new time is kept and sent
  async function setDaily(e, on) {
    if (on) await db.settings.put({ key: e.rec, value: withAt(($dailyQ ?? [])[DAILY.indexOf(e)]?.value, dailyAt(e), e.std) });
    await setKind(e.kind, on);
  }
  async function setDailyAt(e, at) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(at)) return;
    await db.settings.put({ key: e.rec, value: withAt(($dailyQ ?? [])[DAILY.indexOf(e)]?.value, at, e.std) });
    if (p.on) await sync();
  }
  async function setMorning(on) {
    await save({ ...p, morning: on });
    if (p.on) await sync();
  }
  async function setTour(id, on) {
    await save({ ...p, wxOff: on ? p.wxOff.filter((x) => x !== id) : [...p.wxOff, id] });
    if (p.on) await sync();
  }
  async function test() {
    msg = '';
    try {
      const r = await testNow(t('Pack Generator'), t('This is how your reminders arrive.'));
      if (!r.ok) msg = t('The test did not arrive. Try again later.');
    } catch (e) {
      fail(e);
    }
  }
  // cron-job.org wakes the server every 2 minutes (Noah «2b» 18.10.2026 every minute; «1a 2b 3b» 04.12.2026 every 2 minutes, Upstash limit): the address to paste there, set up once
  let cron = $state({ busy: false, done: false, shown: '', msg: '' });
  const CRON_WHY = {
    no_owner: 'First connect Strava on this device.',
    unauthorized: 'First connect Strava on this device.',
    storage_not_set_up: 'The server is not set up for this yet.',
  };
  async function copyCron() {
    cron = { busy: true, done: false, shown: '', msg: '' };
    let url;
    try {
      url = await cronUrl();
    } catch (e) {
      cron = { busy: false, done: false, shown: '', msg: t(CRON_WHY[e?.code] ?? 'The server could not be reached. Try again later.') };
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      cron = { busy: false, done: true, shown: '', msg: '' };
    } catch {
      cron = { busy: false, done: false, shown: url, msg: '' }; // the clipboard refused: select it by hand
    }
  }

  const blocked = $derived(can && !p.on && perm === 'denied');
  const status = $derived(!can ? t(WHY.unsupported) : p.on ? (planned != null ? tn(planned, 'On. {n} reminder is planned.', 'On. {n} reminders are planned.') : t('On.')) : blocked ? t(WHY.denied) : t('Off. Nothing goes to the phone.'));
</script>

<div class="ich-page pushpage" data-push-page>
  {#if !embedded}
  <VeloHead crumbs={[{ label: t('Me|place'), href: '#/me' }]} title={t('Reminders on the phone')} sub={t('The app sends you reminders on the phone, also when it is closed. Nothing comes until you switch on «On the phone»; then you choose what should come.')} />
  <ErinnerungenReiter view="phone" />
  {/if}

  <section class="card ps-card" aria-label={t('Reminders on the phone')}>
    <div class="ps-row ps-main">
      <span class="ps-ib" aria-hidden="true"><BellRing size={20} /></span>
      <span class="ps-m"><b id="ps-main-l">{t('On the phone')}</b><small role="status">{status}</small></span>
      <input class="ps-sw" type="checkbox" role="switch" aria-labelledby="ps-main-l" checked={p.on} disabled={busy} onchange={(e) => setMain(e.currentTarget.checked)} data-push-main />
    </div>
    {#if blocked}<p class="ps-steps" data-push-steps>{t('Tap the lock next to the address, then «Notifications», then «Allow».')}</p>{/if}
    {#if blocked}<p class="ps-acts ps-retry"><button type="button" class="btn" onclick={() => setMain(true)} disabled={busy} data-push-retry>{t('Try again')}</button></p>{/if}
    {#if msg}<p class="ps-msg" role="alert">{msg}</p>{/if}
  </section>

  <section class="ps-sec" class:ps-wait={!p.on} aria-labelledby="ps-morning-h" data-push-morning>
    <h2 id="ps-morning-h">{t('In the morning')}</h2>
    {#if !p.on}<p class="ps-waitnote" data-push-wait>{t('First switch on «On the phone». Until then your choices are only saved; nothing is sent.')}</p>{/if}
    <div class="card ps-card">
      <div class="ps-row">
        <span class="ps-m"><b id="ps-morning-l">{t('One message in the morning')}</b><small>{t('The reminders of 08:00 come together at 07:00 as one message, with your trip and the first appointments of the day. Warnings (weather, ice, light, rain) still come on their own.')}</small></span>
        <input class="ps-sw" type="checkbox" role="switch" aria-labelledby="ps-morning-l" checked={p.morning} disabled={busy} onchange={(e) => setMorning(e.currentTarget.checked)} />
      </div>
    </div>
  </section>

  <section class="ps-sec" class:ps-wait={!p.on} aria-labelledby="ps-daily-h" data-push-daily>
    <h2 id="ps-daily-h">{t('Daily|reminders')}</h2>
    <div class="card ps-card">
      <ul class="ps-list">
        {#each DAILY as e (e.id)}
          {@const h = split(t(e.hint))}
          <li class="ps-row" data-push-kind={e.kind}>
            <span class="ps-m"><b id="ps-{e.kind}">{t(e.label)}</b><small>{h[0]}</small>{#if h[1]}<details class="ps-more" data-push-more><summary>{t('More|hint')}<ChevronRight size={14} aria-hidden="true" /></summary><small>{h[1]}</small></details>{/if}</span>
            <input class="ps-sw" type="checkbox" role="switch" aria-labelledby="ps-{e.kind}" checked={p.kinds[e.kind]} disabled={busy} onchange={(ev) => setDaily(e, ev.currentTarget.checked)} />
          </li>
          {#if p.kinds[e.kind]}
            <li class="ps-row ps-sub ps-time" data-push-daily-time={e.id}>
              <label class="ps-m" for="ps-at-{e.id}"><b>{t('Time of the message')}</b></label>
              <input id="ps-at-{e.id}" class="inp ps-at" type="time" value={dailyAt(e)} disabled={busy} onchange={(ev) => setDailyAt(e, ev.currentTarget.value)} />
            </li>
          {/if}
        {/each}
      </ul>
    </div>
  </section>

  <section class="ps-sec" class:ps-wait={!p.on} aria-labelledby="ps-kinds-h">
    <h2 id="ps-kinds-h">{t('Which reminders')}</h2>
    {#if !p.on}<p class="ps-waitnote">{t('First switch on «On the phone». Until then your choices are only saved; nothing is sent.')}</p>{/if}
    <div class="card ps-card ps-groups">
      {#each PUSH_GROUPS as g (g.key)}
        {@const keys = g.keys.filter((k) => !DAILY_KINDS.has(k))}
        {@const n = keys.filter((k) => p.kinds[k]).length}
        <details class="ps-grp" data-push-group={g.key}>
          <summary><span class="ps-gl">{t(g.label)}</span><span class="ps-gs">{n ? t('{n} of {m} on', { n, m: keys.length }) : t('All off')}</span></summary>
          <ul class="ps-list">
          {#each KINDS.filter((x) => keys.includes(x.key)) as k (k.key)}
            <li class="ps-row" data-push-kind={k.key}>
              <span class="ps-m"><b id="ps-{k.key}">{t(k.label)}</b><small>{t(k.hint)}</small></span>
              <input class="ps-sw" type="checkbox" role="switch" aria-labelledby="ps-{k.key}" checked={p.kinds[k.key]} disabled={busy} onchange={(e) => setKind(k.key, e.currentTarget.checked)} />
            </li>
            {#if k.key === 'eve'}
              <!-- Idee A2: the name and what it does stay in sight; the offer itself comes after 3 evenings -->
              <li class="ps-row ps-sub" data-remind-time>
                <span class="ps-m"><b>{t('Reminder at your time')}</b><small>{t('After 3 evenings the app suggests moving the reminder to when you usually do the check.')}</small></span>
              </li>
            {/if}
            {#if k.key === 'wxwatch' && p.kinds.wxwatch}
              <li class="ps-row ps-sub" data-push-tours>
                {#if watchTrips.length}
                  <span class="ps-m"><small>{t('Which tours it watches:')}</small></span>
                  <ul class="ps-tours">
                    {#each watchTrips as tr (tr.id)}
                      <li data-push-tour={tr.id}>
                        <span class="ps-m"><b id="ps-tr-{tr.id}">{tr.title || t('Your trip')}</b><small>{dayShort(tr.startDate)}</small></span>
                        <input class="ps-sw" type="checkbox" role="switch" aria-labelledby="ps-tr-{tr.id}" checked={!p.wxOff.includes(tr.id)} disabled={busy} onchange={(e) => setTour(tr.id, e.currentTarget.checked)} />
                      </li>
                    {/each}
                  </ul>
                {:else}
                  <span class="ps-m"><small>{t('No planned tour in the next 10 days yet.')}</small></span>
                {/if}
              </li>
            {/if}
          {/each}
          </ul>
        </details>
      {/each}
    </div>
    <!-- Idee A2: the evening reminder at your usual time -->
    {#if p.kinds.eve}<EveOffer />{/if}
  </section>

  {#if p.on}<p class="ps-acts"><button type="button" class="btn" onclick={test} data-push-test><Send size={16} aria-hidden="true" />{t('Send a test')}</button></p>{/if}
  <section class="ps-sec" aria-labelledby="ps-cron-h" data-push-cron>
    <h2 id="ps-cron-h">{t('Wake-up call for the server')}</h2>
    <div class="card ps-card">
      <details class="ps-fold ps-setup" data-push-cron-setup>
        <summary><span class="ps-gl">{t('Set up once')}</span><span class="ps-gs">{t('Without it the reminders do not come on time.')}</span></summary>
      <p class="ps-txt">{t('The reminders only come on time if someone wakes the server every 2 minutes. The free service cron-job.org does that. You set it up once, then you have nothing more to do.')}</p>
      <p class="ps-acts ps-cron-acts">
        <button type="button" class="btn" onclick={copyCron} disabled={cron.busy} data-push-cron-copy><Copy size={16} aria-hidden="true" />{t('Copy the address for cron-job.org')}</button>
      </p>
      {#if cron.done}<p class="ps-ok" role="status"><Check size={16} aria-hidden="true" />{t('Address copied. In cron-job.org, paste it as the URL.')}</p>{/if}
      {#if cron.shown}
        <label class="ps-txt" for="ps-cron-url">{t('Copying did not work. Select the address and copy it:')}</label>
        <input id="ps-cron-url" class="inp ps-url" type="text" readonly value={cron.shown} onfocus={(e) => e.currentTarget.select()} />
      {/if}
      {#if cron.msg}<p class="ps-msg" role="alert">{cron.msg}</p>{/if}
      <details class="ps-fold" data-push-cron-steps>
        <summary><span class="ps-gl">{t('Step by step')}</span></summary>
        <ol class="ps-stepl">
          <li>{t('Copy the address with the button above.')}</li>
          <li>{t('Open cron-job.org and sign in. The account is free.')}</li>
          <li>{t('Create a new cron job and paste the address as the URL.')}</li>
          <li>{t('Set it to run every 2 minutes, then save.')}</li>
        </ol>
      </details>
      <p class="ps-txt ps-small">{t('Keep the address to yourself: with it, anyone can wake the server.')}</p>
          </details>
    </div>
  </section>

  <p class="ps-note"><Info size={16} aria-hidden="true" /><span>{t('The reminders come through our free server, at most 2 minutes late. It only gets the words of the reminders you switched on and forgets them once they are sent.')}</span></p>
  <!-- Wegweiser 8: how many reminders a day, and what the app no longer suggests -->
  <PasstHier place="push" />
</div>

<style>
  .ps-card,
  .ps-list {
    margin: 0;
    padding: 4px 16px;
    list-style: none;
  }
  .ps-groups {
    padding: 0 16px;
  }
  .ps-grp {
    border-top: 1px solid var(--line);
  }
  .ps-grp:first-child {
    border-top: 0;
  }
  .ps-grp summary,
  .ps-fold summary {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    min-height: var(--row);
    padding: 8px 28px 8px 0;
    cursor: pointer;
  }
  .ps-grp summary::-webkit-details-marker,
  .ps-fold summary::-webkit-details-marker {
    display: none;
  }
  .ps-grp summary::marker,
  .ps-fold summary::marker {
    content: '';
  }
  /* the arrow that says «opens»: it turns up when the group is open */
  .ps-grp summary::after,
  .ps-fold summary::after {
    content: '';
    position: absolute;
    top: 50%;
    right: 6px;
    width: 8px;
    height: 8px;
    margin-top: -6px;
    border-right: 2px solid var(--ink-2);
    border-bottom: 2px solid var(--ink-2);
    transform: rotate(45deg);
    transition: transform 0.15s;
  }
  .ps-grp[open] summary::after,
  .ps-fold[open] summary::after {
    margin-top: -2px;
    transform: rotate(225deg);
  }
  .ps-gl {
    font-weight: 600;
  }
  .ps-setup {
    margin-top: 0;
    border-top: 0;
  }
  .ps-more {
    margin: 0;
  }
  .ps-more summary {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap-sq);
    min-width: var(--tap-sq);
    padding: 0;
    cursor: pointer;
    color: var(--ink-2);
    text-decoration: underline;
    font-size: var(--fs-small);
  }
  .ps-more[open] summary {
    display: none;
  }
  .ps-more small {
    display: block;
  }
  .ps-fold {
    margin-top: 12px;
    border-top: 1px solid var(--line);
  }
  .ps-stepl {
    margin: 0 0 12px;
    padding-left: 22px;
    display: grid;
    gap: 6px;
  }
  .ps-gs {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ps-grp .ps-list {
    padding: 0 0 8px;
  }
  .ps-sec {
    margin-top: 20px;
  }
  .ps-sec h2 {
    margin: 0 0 8px;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  .ps-row {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .ps-row:first-child {
    border-top: 0;
  }
  .ps-ib {
    display: grid;
    flex: none;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: var(--hi-soft);
    color: var(--hi);
  }
  .ps-sub {
    display: grid;
    gap: 6px;
    padding-left: var(--s4, 16px);
  }
  .ps-time {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--tap);
  }
  .ps-time .ps-at {
    flex: none;
    width: auto;
    min-width: 7.5rem;
  }
  .ps-tours {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 4px;
  }
  .ps-tours li {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
  }
  .ps-m {
    flex: 1;
    min-width: 0;
  }
  .ps-m b {
    display: block;
    font-weight: 500;
  }
  .ps-m small {
    display: block;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* a 44 px tap target; the track and the knob are drawn inside it */
  .ps-sw {
    flex: none;
    position: relative;
    width: 52px;
    height: 44px;
    margin: 0;
    border: 0;
    background: none;
    appearance: none;
    cursor: pointer;
  }
  .ps-sw::before {
    content: '';
    position: absolute;
    top: 8px;
    left: 2px;
    width: 48px;
    height: 28px;
    border-radius: 14px;
    background: var(--line);
    transition: background 0.15s;
  }
  .ps-sw::after {
    content: '';
    position: absolute;
    top: 11px;
    left: 5px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--paper);
    box-shadow: 0 1px 3px var(--shadow);
    transition: transform 0.15s;
  }
  .ps-sw:checked::before {
    background: var(--hi);
  }
  .ps-sw:checked::after {
    transform: translateX(20px);
  }
  /* main switch off: a chosen switch is only «saved», grey instead of green */
  .ps-wait .ps-sw:checked::before {
    background: var(--ink-2);
    opacity: 0.55;
  }
  .ps-waitnote {
    margin: 0 0 8px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ps-steps {
    margin: 4px 0 0;
    color: var(--ink);
    font-size: var(--fs-small);
  }
  .ps-retry {
    margin: 10px 0 10px;
  }
  .ps-sw:disabled {
    opacity: 0.6;
  }
  .ps-sw:focus-visible {
    outline: 2px solid var(--hi);
    outline-offset: 2px;
    border-radius: 16px;
  }
  .ps-msg {
    margin: 0 0 10px;
    color: var(--warn, var(--ink));
    font-size: var(--fs-small);
  }
  .ps-acts {
    margin: 16px 0 0;
  }
  .ps-acts :global(.btn) {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .ps-txt {
    margin: 12px 0 0;
    color: var(--ink);
  }
  .ps-small {
    margin-bottom: 12px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ps-cron-acts {
    margin-top: 12px;
  }
  .ps-ok {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 10px 0 0;
    color: var(--ok, var(--ink));
    font-size: var(--fs-small);
  }
  .ps-url {
    width: 100%;
    margin-top: 6px;
  }
  .ps-note {
    display: flex;
    gap: 8px;
    margin: 16px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ps-note :global(svg) {
    flex: none;
    margin-top: 2px;
  }
</style>
