<script>
  import { backClose } from '../ui/backclose.js'; // Regeln der App (14.10.2026): back closes this window first
  import { chosenBike, chooseBike } from '../lastchoice.js';
  import { isRetired } from '../bikeretire.js';
  /**
   * v0.25.1 (Noah 2b, 3a): the small dialogs behind the Bikes tile on Today.
   * - 'problem': what is wrong with a bike (+ photo) → an open repair in Bike care, written exactly as
   *   the Inbox does when a note is sorted as "Repair" (notes.js newNote + sortNote): the note stays
   *   in "All notes" as sorted, the repair lands in db.maintenance.
   * - 'idea': "Was geil wäre", the bike's own idea list (bike.ideas, hubs.js).
   * - 'visit': a workshop visit typed in by hand (date, shop, km, cost, receipt photo) → db.visits.
   *   v0.125.0 A-J1 (mockup, Noah «aj-aj5 ok», 1a): also the window of «New › Workshop visit». The km
   *   (km book) and the last workshop are filled in, on a green field with where they come from; one
   *   tap on a known shop or a job chip («What was done?», optional) fills the rest. All can be changed.
   */
  import { keepTyped } from '../ui/keeptyped.js';
  import DateInput from '../ui/DateInput.svelte';
  import { db } from '../db.js';
  import '../bikes/velo-dlg.css';
  import { wantBike } from '../nav.js';
  import { newNote, sortNote, nextNumber } from '../notes.js';
  import { addIdea, newVisit, parseChf } from '../hubs.js';
  import { shrinkImage } from '../photo.js';
  import { liveQuery } from 'dexie';
  import { localDay } from '../localday.js';
  import { visitPrefill } from '../visitprefill.js';
  import { VISIT_JOBS } from '../inbox.js';
  import { JOB_PARTS } from '../workshop.js';
  import { visitService } from '../visitdb.js';
  import { readInBackground } from '../werkstatt/belegauto.js';
  import { vig } from '../veloimgriff.svelte.js';
  import { hoursOn } from '../bikehours.js';
  import Btn from '../ui/Btn.svelte';
  import { explain } from '../ui/explain.js';
  import PhotoPick from '../ui/PhotoPick.svelte';
  import { t, dateOf } from '../i18n.svelte.js';
  import '../ui/daumen.css'; // FE1: Save stays at the bottom edge of the window on a phone
  import { weiter } from '../daumen.js'; // FE16: «Weiter» to the next field, the number keyboard

  let { kind, bikes: allBikes = [], bikeId = null, tripId = null, cameraFirst = false, onclose, onsaved } = $props();
  // «Werkstatt-Seite» (Noah «1a» 01.01.2027): a retired bike is not offered for a new visit, problem or idea
  const bikes = $derived(allBikes.filter((b) => !isRetired(b)));

  let dialog;
  // svelte-ignore state_referenced_locally
  let bike = $state(bikeId ?? chosenBike(bikes) ?? bikes[0]?.id ?? ''); // P3b 4a: else the bike chosen last
  $effect(() => {
    if (bike && bike !== bikeId) chooseBike(bike);
  });
  let text = $state('');
  let photo = $state(null);
  // P3b Teil 3: a receipt of the visit can have several pages («Weitere Seite»)
  let shots = $state([]);
  let reading = $state(false);
  let msg = $state('');
  let busy = $state(false);
  const today = localDay();
  let date = $state(today);
  let shop = $state('');
  let km = $state('');
  let chf = $state('');
  let jobs = $state([]);
  // A-J1: what the window suggests (km book, last visit); a field typed in by hand keeps its value.
  // svelte-ignore state_referenced_locally
  const kmQ = kind === 'visit' ? liveQuery(() => db.kmBook.toArray()) : null;
  // svelte-ignore state_referenced_locally
  const visitsQ = kind === 'visit' ? liveQuery(() => db.visits.toArray()) : null;
  const pre = $derived(kind === 'visit' ? visitPrefill({ bike: bikes.find((b) => b.id === bike) ?? null, date, today, entries: $kmQ ?? [], visits: $visitsQ ?? [] }) : null);
  let kmOwn = $state(false);
  let shopOwn = $state(false);
  $effect(() => {
    if (pre && !kmOwn) km = pre.km != null ? String(pre.km) : '';
  });
  $effect(() => {
    if (pre && !shopOwn) shop = pre.shop;
  });
  const kmPre = $derived(!!pre && !kmOwn && pre.km != null && km === String(pre.km));
  const shopPre = $derived(!!pre && !shopOwn && !!pre.shop && shop === pre.shop);
  const toggleJob = (j) => (jobs = jobs.some((x) => x.part === j.part) ? jobs.filter((x) => x.part !== j.part) : [...jobs, j]);
  // «Verschleiss» (Noah 20.10.2026, answer 1): any part, replaced, serviced or checked; replaced starts
  // the part at 0 km, serviced starts «since service» at 0. And the whole-bike counter (on by default).
  const ACT_NAME = { replace: 'replaced', service: 'serviced', check: 'checked' };
  let morePart = $state('');
  let moreAct = $state('replace');
  let wholeBike = $state(false);
  // Noah 1.11.2026 «2a»: what saving resets, in words, before it happens
  const resetLines = $derived([
    ...(wholeBike ? [t('The bike counter «since the last service» goes back to 0')] : []),
    ...jobs.filter((j) => j.action === 'replace').map((j) => t('{part}: starts again at 0 km', { part: partLabel(j.part) })),
    ...jobs.filter((j) => j.action === 'service').map((j) => t('{part}: «since the service» goes back to 0', { part: partLabel(j.part) })),
  ]);
  const chipParts = new Set(VISIT_JOBS.map((j) => j.part));
  const extraJobs = $derived(jobs.filter((j) => !chipParts.has(j.part)));
  const partLabel = (key) => t(JOB_PARTS.find((p) => p.key === key)?.name ?? key);
  function addMore() {
    if (!morePart) return;
    jobs = [...jobs.filter((x) => x.part !== morePart), { part: morePart, action: moreAct, name: '' }];
    morePart = '';
  }

  const TITLE = { problem: 'Log a problem', idea: 'Idea for a bike', visit: 'Log a workshop visit' };
  function addFirstBike() {
    dialog.close();
    wantBike();
    location.hash = '#/bikes';
  }
  const bikeName = (id) => bikes.find((b) => b.id === id)?.name ?? '';

  $effect(() => {
    dialog.showModal();
  });

  async function addPhoto(file) {
    reading = true;
    msg = '';
    try {
      const small = await shrinkImage(file, 1200, 0.8);
      if (kind === 'visit') shots = [...shots, small];
      else photo = small;
    } catch (err) {
      msg = err.message || t('This photo could not be read.');
    } finally {
      reading = false;
    }
  }

  async function saveProblem() {
    if (!text.trim() && !photo) return t('Write a few words or add a photo.');
    const now = new Date().toISOString();
    const note = newNote({ text: text.trim() || t('Photo'), photo, page: 'home', tripId, bikeId: bike }, { id: `note-${Date.now().toString(36)}`, now });
    await db.transaction('rw', db.notes, db.maintenance, async () => {
      const ids = { task: nextNumber(await db.maintenance.toArray()) };
      const out = sortNote(note, 'repair', { bikeId: bike, ids, now, bikeName: bikeName(bike) });
      await db.maintenance.put(out.repair);
      await db.notes.put(out.note);
    });
    return null;
  }

  async function saveIdea() {
    if (!text.trim()) return t('Write a few words.');
    await db.transaction('rw', db.bikes, async () => {
      const b = await db.bikes.get(bike);
      if (!b) throw new Error(t('This bike is gone.'));
      await db.bikes.update(bike, { ideas: addIdea(b.ideas ?? [], text, { id: `idea-${Date.now().toString(36)}` }) });
    });
    return null;
  }

  async function saveVisit() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return t('Choose the date of the visit.');
    if (!shop.trim()) return t('Name the bike shop.');
    const kmN = km.trim() === '' ? null : Math.round(Number(km.replace(/['’,\s]/g, '')));
    if (kmN !== null && !(kmN >= 0 && kmN <= 500000)) return t('Type the km as a whole number, e.g. 8200.');
    const cost = parseChf(chf);
    if (Number.isNaN(cost)) return t('Type the cost in CHF, e.g. 120.50.');
    const id = `visit-${Date.now().toString(36)}`;
    const parts = jobs.map((j) => ({ part: j.part, action: j.action, what: '' }));
    await db.visits.put({ ...newVisit({ bikeId: bike, date, shop, km: kmN, chf: cost, photos: $state.snapshot(shots) }, { id }), parts, ...(wholeBike ? { service: true } : {}) });
    if (wholeBike) await visitService(bike, { day: date, km: kmN, hours: hoursOn(vig.hours[bike] ?? null, date), visitId: id });
    savedId = id;
    if (shots.length) readInBackground(id, bike); // «Beleg als Text»: the photo is read on the device, the lines come as a suggestion
    return null;
  }

  let savedId = null;
  async function save(event) {
    event.preventDefault();
    if (!bike) return (msg = t('Choose a bike.'));
    busy = true;
    try {
      const err = await (kind === 'problem' ? saveProblem() : kind === 'idea' ? saveIdea() : saveVisit());
      if (err) return (msg = err);
      onsaved?.({ kind, bikeId: bike, id: savedId, ...(kind === 'visit' ? { resets: [...resetLines] } : {}) });
      dialog.close();
    } catch (err) {
      msg = err.message || t('This could not be saved.');
    } finally {
      busy = false;
    }
  }
</script>

<dialog use:backClose use:keepTyped={'bikequick:' + kind + ':' + (bikeId ?? '') + ':' + (tripId ?? '')} class="sheet" bind:this={dialog} onclose={onclose} aria-labelledby="bq-h">
  <form onsubmit={save} use:weiter>
    <h2 id="bq-h" class="title">{t(TITLE[kind])}</h2>
    {#if kind === 'idea'}<p class="hint">{t('What would be great: your own list of ideas for this bike, not the Gear wishlist.')}</p>{/if}
    {#if bikes.length}
      <label class="field">
        <span class="lbl">{t('Bike')}</span>
        <select class="sel" bind:value={bike}>
          {#each bikes as b (b.id)}<option value={b.id}>{b.name}</option>{/each}
        </select>
      </label>
    {:else}
      <!-- Noah 1.11.2026: without a bike there is nothing to save to; say so and lead to the bike form -->
      <div class="nobike" data-bq-nobike>
        <p class="hint">{t('Add a bike first. Then this can be saved for it.')}</p>
        <Btn kind="hi" label={t('Add bike')} onclick={addFirstBike} />
      </div>
    {/if}

    {#if kind === 'visit'}
      <!-- P3b Teil 3 «Kamera überall» (Noah 15.10.2026 «1-5 a»): the receipt first, a big green «Beleg
           fotografieren» (from Neu › Werkstattbesuch the camera opens at once), then «Weitere Seite» -->
      <div class="row shots">
        <PhotoPick onfile={addPhoto} busy={reading} has={shots.length > 0} camera="Photograph the receipt" choose="Choose the receipt photo" big pages first={cameraFirst} />
        {#each shots as src, i (i)}<span class="shot"><img class="th" {src} alt={t('Receipt, page {n}', { n: i + 1 })} /><button type="button" class="link" onclick={() => (shots = shots.filter((_, k) => k !== i))}>{t('Remove photo')}</button></span>{/each}
      </div>
      {#if shots.length}<p class="hint">{t('{n} page(s) of the receipt. More pages: «Another page».', { n: shots.length })}</p>{/if}
      <div class="grid">
        <label class="field"><span class="lbl">{t('Date')}</span><DateInput bind:value={date} max={today} /></label>
        <div class="field">
          <label class="field in"><span class="lbl">{t('km at the visit')}</span><input class="inp num" class:pre={kmPre} type="text" inputmode="numeric" bind:value={km} oninput={() => (kmOwn = true)} placeholder={t('not known')} aria-describedby={kmPre ? 'bq-kmfrom' : undefined} /></label>
          {#if kmPre}<small class="prefrom" id="bq-kmfrom">{pre.kmFrom === 'book' ? t('from the km book · you can change it') : t("from the bike's counter · you can change it")}</small>{/if}
        </div>
      </div>
      <div class="field">
        <label class="field in"><span class="lbl">{t('Bike shop')}</span><input class="inp" class:pre={shopPre} type="text" bind:value={shop} oninput={() => (shopOwn = true)} autocomplete="off" placeholder={t('Name of the shop')} aria-describedby={shopPre ? 'bq-shopfrom' : undefined} /></label>
        {#if shopPre}<small class="prefrom" id="bq-shopfrom">{t('from your last visit on {date} · you can change it', { date: dateOf(pre.shopDate) })}</small>{/if}
        {#if pre?.shops.length > 1}
          <div class="vd-chips chips" role="group" aria-label={t('Known bike shops')}>
            {#each pre.shops as s (s.shop)}<button type="button" class="vd-chip" aria-pressed={shop === s.shop} onclick={() => ((shop = s.shop), (shopOwn = true))}>{s.shop}{#if s.last}<small class="n">{t('(last)')}</small>{/if}</button>{/each}
          </div>
        {/if}
      </div>
      <p class="lbl">{t('What was done?')} <span class="q">{t('optional')}</span></p>
      <div class="vd-chips chips" role="group" aria-label={t('What was done?')}>
        {#each VISIT_JOBS as j (j.part)}<button type="button" class="vd-chip" aria-pressed={jobs.some((x) => x.part === j.part)} onclick={() => toggleJob(j)}>{t(j.name)}</button>{/each}
      </div>
      {#if extraJobs.length}
        <ul class="vd-more" aria-label={t('More parts of this visit')}>
          {#each extraJobs as j (j.part)}<li data-visit-job={j.part}><span>{partLabel(j.part)} · {t(ACT_NAME[j.action])}</span><button type="button" class="link" aria-label={t('Remove {name}', { name: partLabel(j.part) })} onclick={() => (jobs = jobs.filter((x) => x.part !== j.part))}>×</button></li>{/each}
        </ul>
      {/if}
      <div class="vd-addpart">
        <select class="sel" aria-label={t('Another part')} bind:value={morePart} data-visit-part>
          <option value="">{t('+ another part')}</option>
          {#each JOB_PARTS.filter((p) => p.key !== 'other' && !jobs.some((x) => x.part === p.key)) as p (p.key)}<option value={p.key}>{t(p.name)}</option>{/each}
        </select>
        <select class="sel" aria-label={t('What was done with it?')} bind:value={moreAct} data-visit-act>
          <option value="replace">{t('replaced')}</option>
          <option value="service">{t('serviced')}</option>
          <option value="check">{t('checked')}</option>
        </select>
        <button type="button" class="btn sm" disabled={!morePart} onclick={addMore} data-visit-add>{t('Add|part')}</button>
      </div>
      <label class="vd-whole"><input type="checkbox" bind:checked={wholeBike} data-visit-whole /> <span>{t('Service of the whole bike: set the counter to 0')}</span></label>
      <div class="vd-reset" data-visit-reset aria-live="polite">
        {#if resetLines.length}
          <p class="lbl">{t('Saving resets these counters:')}</p>
          <ul>{#each resetLines as l (l)}<li>{l}</li>{/each}</ul>
        {:else}
          <p class="hint">{t('Saving resets no counter. Tick a part as replaced or serviced, or the whole bike.')}</p>
        {/if}
      </div>
      <p class="hint">{t('Replaced parts start again at 0 km, serviced parts at 0 km since the service. The total km of the bike always stay.')}</p>
      <label class="field"><span class="lbl">{t('Cost CHF (optional)')}</span><input class="inp num cost" type="text" inputmode="decimal" bind:value={chf} placeholder={t('not known')} /></label>
    {:else}
      <label class="field">
        <span class="lbl">{kind === 'problem' ? t('What is wrong?') : t('What would be great?')}</span>
        <!-- svelte-ignore a11y_autofocus -->
        <textarea class="inp" bind:value={text} rows="3" placeholder={kind === 'problem' ? t('e.g. Rear brake squeaks') : t('e.g. Dropper post, lighter wheels')} autofocus></textarea>
      </label>
    {/if}

    {#if kind === 'problem'}
      <div class="row">
        <PhotoPick onfile={addPhoto} busy={reading} has={!!photo} camera="Take photo" />
        {#if photo}<img class="th" src={photo} alt={t('Photo of the problem')} /><button type="button" class="link" onclick={() => (photo = null)}>{t('Remove photo')}</button>{/if}
      </div>
    {/if}
    {#if kind === 'problem'}<p class="hint">{t('Lands in Bike care as an open repair.')}</p>{/if}
    {#if msg}<p class="err" role="alert">{msg}</p>{/if}
    <div class="foot daumen-foot">
      <Btn type="submit" kind="hi" label={t('Save')} explain={explain('Save')} disabled={busy || reading || !bikes.length} />
      <Btn kind="quiet" label={t('Cancel')} explain={explain('Cancel')} onclick={() => dialog.close()} />
    </div>
  </form>
</dialog>

<style>
  .vd-more {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .vd-more li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 4px 2px 10px;
    border: 1px solid var(--line);
    border-radius: 999px;
    font-size: var(--fs-small);
  }
  .vd-more .link {
    min-width: 32px;
    min-height: 32px;
  }
  .vd-addpart {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 8px 0 0;
  }
  .vd-addpart .sel {
    flex: 1 1 140px;
    min-width: 0;
  }
  .vd-whole {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 12px 0 0;
    min-height: var(--tap);
  }
  .vd-reset {
    margin: 8px 0 0;
  }
  .vd-reset ul {
    margin: 4px 0 0;
    padding-left: 20px;
  }
  .vd-whole input {
    margin-top: 3px;
  }
  /* A-J1: the green field with its origin (.inp.pre, .prefrom) is the shared rule in app.css since v0.127.0 A-U5 */
  .field.in {
    margin: 0;
  }
  .cost {
    max-width: 220px;
  }
  .q {
    font-weight: 400;
    color: var(--ink-3);
  }
  p.lbl {
    margin: 10px 0 4px;
  }
  .vd-chips {
    margin-top: 4px;
  }
  .n {
    margin-left: 6px;
    opacity: 0.75;
    font-size: var(--fs-tiny);
  }
  h2 {
    font-size: var(--fs-section); font-weight: 700;
    margin: 0 0 8px;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 8px 0;
    min-width: 0;
  }
  .lbl {
    font: 600 var(--fs-small)/1.3 var(--font-body);
    color: var(--ink-3);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(176px, 1fr)); /* the date «Fr., 1. Jan. 2027» needs 176 px: on a phone the two fields stand one under the other */
    gap: 0 12px;
  }
  .grid .inp {
    width: 100%;
    box-sizing: border-box;
  }
  textarea {
    width: 100%;
    box-sizing: border-box;
    font: var(--fs-body)/1.4 var(--font-body);
    resize: vertical;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 8px 0;
    flex-wrap: wrap;
  }
  .shot {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .th {
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: 6px;
  }
  .hint {
    margin: 4px 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .err {
    color: var(--bad);
    font-size: var(--fs-small);
    margin: 6px 0 0;
  }
  .foot {
    display: flex;
    gap: 12px;
    align-items: center;
    margin: 12px 0 4px;
  }
  .link {
    border: 0;
    background: none;
    padding: 0;
    font: inherit;
    font-size: var(--fs-small);
    color: var(--ink);
    text-decoration: underline;
    cursor: pointer;
  }
</style>
