<script module>
  // «Ruhige Karten» (Noah «1-5a» 01.01.2027, 4a, docs/decisions/erster-start-ruhige-karten.md): in the first days ONE calm card at a time asks for the next useful step:
  // a first backup (from day 3), the evening-before message (after the first planned tour), Strava (after the first ride). «Not now» rests it 30 days.
  // The deciding is src/lib/firststart/karten.js; this block only reads the data and draws the card. Right under the greeting («Abschnitte»), before the question of the moment.
  export const slot = 'gruss';
  export const order = 10; // a free number for the guard test; the place is the one of orderOf
  export const orderOf = () => 0.7;
  export const show = (h) => h.ready;
</script>

<script>
  import { liveQuery } from 'dexie';
  import { BellRing, Bike, DatabaseBackup, Sparkles } from '@lucide/svelte';
  import { db } from '../../../db.js';
  import { t, tn, locale } from '../../../i18n.svelte.js';
  import { localDay } from '../../../localday.js';
  import { FIRST_KEY } from '../../../firststart.js';
  import { KARTEN_KEY, nextCard, restUntil, restDaysOf, isExample } from '../../../firststart/karten.js';
  import { finishedOwn, learned } from '../../../firststart/gelernt.js';
  import { strava, STRAVA_HASH } from '../../../strava/client.svelte.js';
  import { PUSH_KEY } from '../../../push/schedule.js';
  import { LAST_BACKUP } from '../../../backup.js';
  import ActionRow from '../../../ui/ActionRow.svelte';

  // one read of everything the card needs; undefined while it loads, so nothing flashes
  const dataQ = liveQuery(async () => {
    const [first, rest, push, file, folder, trips, debriefs, items] = await Promise.all([
      db.settings.get(FIRST_KEY), db.settings.get(KARTEN_KEY), db.settings.get(PUSH_KEY), db.meta.get(LAST_BACKUP), db.meta.get('backupFolder'),
      db.trips.toArray(), db.debriefs.toArray(), db.items.count(),
    ]);
    const ownTrips = trips.filter((x) => !isExample(x.id));
    return {
      firstAt: first?.value?.at ?? null,
      rest: rest?.value ?? null,
      pushOn: push?.value?.on === true,
      lastBackup: [file?.at, folder?.lastWrite].filter(Boolean).sort().at(-1) ?? null,
      trips: ownTrips,
      rides: debriefs.filter((d) => !isExample(d.tripId)).length,
      hasData: ownTrips.length > 0 || items > 0,
    };
  });
  // a phone that cannot be asked (no push) or has said no never gets the reminder card
  const canPush = () => !!(globalThis.navigator?.serviceWorker && globalThis.PushManager && globalThis.Notification) && globalThis.Notification.permission !== 'denied';

  const today = $derived(localDay());
  const card = $derived($dataQ ? nextCard({ today, firstAt: $dataQ.firstAt, rest: $dataQ.rest, trips: $dataQ.trips, doneTrips: finishedOwn($dataQ.trips, today).length, pushOn: $dataQ.pushOn || !canPush(), stravaOn: strava.key, rides: $dataQ.rides, lastBackup: $dataQ.lastBackup, hasData: $dataQ.hasData }) : null);

  const CARDS = {
    backup: { icon: DatabaseBackup, title: () => t('Save a first backup'), text: () => t('Everything you enter lives only on this device. One backup file takes a moment and keeps it safe.'), go: () => t('Save a backup'), href: '#/me/data' },
    reminder: { icon: BellRing, title: () => t('Remind you the evening before?'), text: () => t('The evening before a tour you get one message: the rain, the chain, what still needs charging.'), go: () => t('Set up the reminder'), href: '#/me/push' },
    learned: { icon: Sparkles, title: () => t('What the app noticed about you'), text: () => '', go: () => t('See your trips'), href: '#/trips' },
    strava: { icon: Bike, title: () => t('Bring your rides in'), text: () => t('With Strava every ride lands on the right bike by itself, and the chain knows when it wants oil.'), go: () => t('Connect Strava'), href: STRAVA_HASH },
  };
  // «What the app noticed about you» (Noah «3a» 01.01.2027): only what is counted from your own finished trips, in two or three sentences
  const weekdayName = (wd) => new Intl.DateTimeFormat(locale(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 7 + wd)));
  const lines = $derived.by(() => {
    if (card !== 'learned' || !$dataQ) return [];
    const l = learned($dataQ.trips, today);
    const out = [tn(l.n, '{n} finished trip so far. Everything stays on this device.', '{n} finished trips so far. Everything stays on this device.')];
    if (l.weekday != null) out.push(t('Most of your trips start on a {day}.', { day: weekdayName(l.weekday) }));
    if (l.days != null) out.push(tn(l.days, 'A typical trip of yours lasts {n} day.', 'A typical trip of yours lasts {n} days.'));
    return out;
  });
  const c = $derived(card ? CARDS[card] : null);
  // «Not now» rests the card (30 days; the learned card a year, it is asked once); the learned card also rests when its button is tapped
  async function later() {
    const rec = (await db.settings.get(KARTEN_KEY))?.value ?? {};
    await db.settings.put({ key: KARTEN_KEY, value: { ...rec, [card]: restUntil(localDay(), restDaysOf(card)) } });
  }
</script>

{#if c}
  {@const Icon = c.icon}
  <section class="ek" aria-labelledby="ek-h" data-first-card={card}>
    <span class="ic" aria-hidden="true"><Icon size={20} /></span>
    <div class="m">
      <h2 id="ek-h">{c.title()}</h2>
      {#if card === 'learned'}
        <ul class="ln" data-first-card-lines>
          {#each lines as l (l)}<li>{l}</li>{/each}
        </ul>
      {:else}<p>{c.text()}</p>{/if}
    </div>
    <ActionRow class="ar">
      <a class="btn hi" href={c.href} data-first-card-go onclick={card === 'learned' ? later : null}>{c.go()}</a>
      <button type="button" class="btn btn-link" onclick={later} data-first-card-later>{t('Not now')}</button>
    </ActionRow>
  </section>
{/if}

<style>
  .ek {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 6px 12px;
    align-items: start;
    margin: 2px 0 8px;
    padding: 12px 14px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-card);
    background: var(--hi-soft, var(--paper));
  }
  .ic {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--hi);
  }
  .m h2 {
    margin: 0;
    font-size: var(--fs-card);
    line-height: 1.3;
  }
  .m p {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .ln {
    margin: 2px 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 3px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .ek :global(.ar) {
    grid-column: 1 / -1;
  }
</style>
