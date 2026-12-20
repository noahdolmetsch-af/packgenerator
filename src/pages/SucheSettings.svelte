<script>
  /**
   * «Suche mit Sprache und Antworten» (Noah 21.10.2026 «5b»): Ich › Suche (#/me/suche). What the top
   * search does with the microphone and which ones answer there: the app from your data,
   * «Ask further at» (Claude, ChatGPT … in a new tab), Chrome's AI, the AI on this device. Every source
   * can be switched off; everything is kept only on this device. The speech model is the one of the
   * dictation (Ich › Darstellung › Bedienung), shown here too.
   */
  import { t } from '../lib/i18n.svelte.js';
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import Seg from '../lib/ui/Seg.svelte';
  import { suche, setSuche } from '../lib/suche/suche.svelte.js';
  import { READ_MODES } from '../lib/suche/logic.js';
  import { dict, setDict } from '../lib/dictation.svelte.js';
  import { ENGINES, speechApi, voiceApi } from '../lib/speak.js';
  import { SERVICES, SERVICE_KEYS, shownServices } from '../lib/assistent/elsewhere.js';
  import { aiStatus } from '../lib/kisuche/chromeAi.js';
  import { meaning, refreshMeaning, downloadMeaning, dropMeaning } from '../lib/localai/bedeutung.svelte.js';
  import { MEANING } from '../lib/suche/bedeutung.js';
  import { local, refreshLocal } from '../lib/localai/localai.svelte.js';
  import { canRunLocal } from '../lib/localai/models.js';
  import { loadOpen, recentOpen } from '../lib/assistent/offen.js';
  import { localDay } from '../lib/localday.js';

  const hasBrowser = !!speechApi();
  const canRead = !!voiceApi();
  const shown = $derived(shownServices(dict.others));
  const readText = $derived(READ_MODES.find((m) => m.key === suche.read)?.text ?? '');
  const engineText = $derived(ENGINES.find((e) => e.key === dict.engine)?.text ?? '');
  let chromeAi = $state('none');
  aiStatus().then((s) => (chromeAi = s));
  function toggleService(key, on) {
    setDict('others', SERVICE_KEYS.filter((k) => (k === key ? on : shown.includes(k))).join(','));
  }
  // «Suche versteht mehr» (Noah «3a 4b 5a» 19.12.2026): the meaning model, «In Worten erklären», the questions without an answer
  const able = canRunLocal();
  if (able) {
    refreshMeaning();
    if (!local.checked) refreshLocal();
  }
  const mb = (b) => Math.max(1, Math.round(b / 1e6));
  async function meaningSwitch(on) {
    setSuche('meaning', on);
    if (on && !meaning.ready && !meaning.busy) await downloadMeaning();
  }
  async function removeMeaning() {
    await dropMeaning();
    setSuche('meaning', false);
  }
  const openQs = recentOpen(loadOpen(), localDay());
  const SOURCES = [
    { key: 'app', name: 'The app, from your data', text: 'Free, on this device. Answers questions like «How many km this week?» or «When is the next service?».' },
    { key: 'links', name: 'Ask further at …', text: 'Buttons that open Claude, ChatGPT and others in a new tab with your question. Free with your normal account.' },
    { key: 'chrome', name: 'Chrome AI', text: 'The AI built into Chrome on a computer answers on the device. Only where Chrome offers it.' },
    { key: 'local', name: 'AI on this device', text: 'The AI you loaded onto this device answers without internet.' },
  ];
</script>

<div class="su ich-page" data-suche-settings>
  <VeloHead crumbs={[{ label: t('Me|place'), href: '#/me' }]} title={t('Search|page')} sub={t('Speak into the search and get answers right there')} />

  <section class="card su-card" aria-labelledby="su-mic">
    <h2 id="su-mic">{t('Speaking')}</h2>
    <p class="note">{t('Tap the microphone in the search and say what you want: «chain lubed Gravel», «note brake squeaks», «How many km this week?». The search writes it into the field and answers.')}</p>
    <p class="note" data-suche-more>{t('It also understands: «weight 72 and pulse 48», «slept badly», «remind me Friday to pump the tyres», «plan me 3 days Jura», «open diary», «create a to-do list: tidy up, wax the chain, sign up for the race».')}</p>
    <p class="note" data-suche-saetze>{t('And a whole trip or tick in one sentence: «3 days bikepacking in the Engadin, rain» opens «Help me plan» filled in; «30 min gym, then sauna» ticks your activities (with minutes, Undo takes all back).')}</p>
    <ul class="su-sw">
      <li><label><span><b>{t('Microphone in the search')}</b><small>{hasBrowser ? t('Always next to the magnifier.') : t('This browser cannot listen by itself: choose «On this device» below.')}</small></span><input type="checkbox" role="switch" checked={suche.mic} onchange={(e) => setSuche('mic', e.currentTarget.checked)} data-suche="mic" /></label></li>
      <li><label><span><b>{t('Run spoken commands at once')}</b><small>{t('When exactly one command fits, it runs right away; «Undo» takes it back. A spoken note goes straight into the Inbox.')}</small></span><input type="checkbox" role="switch" checked={suche.run} onchange={(e) => setSuche('run', e.currentTarget.checked)} data-suche="run" /></label></li>
    </ul>
    {#if canRead}
      <p class="su-l" id="su-read">{t('Read answers aloud')}</p>
      <Seg labelledby="su-read" value={suche.read} options={READ_MODES.map((m) => ({ key: m.key, name: t(m.name) }))} onchange={(k) => setSuche('read', k)} />
      <p class="note">{t(readText)}</p>
    {/if}
    <p class="su-l" id="su-engine">{t('Speech model')}</p>
    <Seg labelledby="su-engine" value={dict.engine} options={ENGINES.map((e) => ({ key: e.key, name: t(e.name) }))} onchange={(k) => setDict('engine', k)} />
    <p class="note">{t(engineText)} {t('The same as for dictation in notes.')}</p>
  </section>

  <section class="card su-card" aria-labelledby="su-src">
    <h2 id="su-src">{t('Who answers in the search')}</h2>
    <p class="note">{t('Switch off what you do not want. The order in the search: first what the app does, then its answer, then the AIs.')}</p>
    <ul class="su-sw">
      {#each SOURCES as s (s.key)}
          <li>
            <label><span><b>{t(s.name)}</b><small>{t(s.text)}</small>
              {#if s.key === 'local'}<small><a href="#/me/look">{t('AI without internet: load it once (Me › Appearance › Handling)')}</a></small>{/if}
              {#if s.key === 'chrome' && chromeAi === 'none'}<small>{t('Not on this device.')}</small>{/if}
            </span><input type="checkbox" role="switch" checked={suche[s.key]} onchange={(e) => setSuche(s.key, e.currentTarget.checked)} data-suche={s.key} /></label>
          </li>
      {/each}
    </ul>
    {#if suche.links}
      <p class="su-l">{t('Ask further at')}</p>
      <ul class="sv">
        {#each SERVICES as s (s.key)}
          <li><label><input type="checkbox" checked={shown.includes(s.key)} onchange={(e) => toggleService(s.key, e.currentTarget.checked)} data-suche-service={s.key} /><span><b>{s.key === 'google' ? t(s.name) : s.name}</b> <small>{t(s.what)}</small></span></label></li>
        {/each}
      </ul>
    {/if}
  </section>
  <section class="card su-card" aria-labelledby="su-more" data-suche-ki>
    <h2 id="su-more">{t('Understands more')}</h2>
    <p class="note">{t('The search already understands whole sentences and everyday words. Two more helpers work only on this device and only when you want.')}</p>
    <ul class="su-sw">
      <li>
        <label><span><b>{t('Search by meaning')}</b><small>{t('A small model finds functions that mean the same, even without a common word («I am worn out» finds «Form and recovery»). Loads once, {size}, then works without internet.', { size: t(MEANING.size) })}</small>
          {#if !able}<small>{t('Not on this device.')}</small>{/if}
        </span><input type="checkbox" role="switch" checked={suche.meaning} disabled={!able || meaning.busy} onchange={(e) => meaningSwitch(e.currentTarget.checked)} data-suche="meaning" /></label>
        {#if meaning.busy}
          <p class="note" role="status" data-meaning-load>{t('Loading the meaning search: {p} %', { p: meaning.pct ?? 0 })}</p>
        {:else if meaning.fail}
          <p class="note" role="status">{t('Loading did not work. Is there internet? Switch it on again to retry.')}</p>
        {:else if suche.meaning && meaning.ready}
          <p class="note" data-meaning-ready>{t('Loaded, {mb} MB on this device.', { mb: mb(meaning.bytes) })} <button type="button" class="btn btn-link" onclick={removeMeaning} data-meaning-remove>{t('Remove from this device')}</button></p>
        {:else if suche.meaning && meaning.checked}
          <button type="button" class="btn sm" onclick={downloadMeaning} data-meaning-get>{t('Load ({size})', { size: t(MEANING.size) })}</button>
        {/if}
      </li>
      <li>
        <label><span><b>{t('Explain in words')}</b><small>{t('Under the results a button: the AI on this device sums up in two or three sentences what was found. Only on a tap.')}</small>
          {#if able && local.checked && !local.ready}<small><a href="#/me/look">{t('AI without internet: load it once (Me › Appearance › Handling)')}</a></small>{/if}
        </span><input type="checkbox" role="switch" checked={suche.explain} onchange={(e) => setSuche('explain', e.currentTarget.checked)} data-suche="explain" /></label>
      </li>
    </ul>
    {#if openQs.length}
      <p class="note" data-suche-open>{t('Asked in the last 30 days without an answer:')} {#each openQs as e, i (e.key)}{i ? ', ' : ''}«{e.q}»{#if e.n > 1}{' '}({e.n}×){/if}{/each}. <a href="#/assistent">{t('All open questions')} ›</a></p>
    {/if}
  </section>
  <section class="card su-card" aria-labelledby="su-learn">
    <!-- «Die Suche lernt von dir» (Noah 24.11.2026 «1-4a»): only on this device, never in the backup -->
    <h2 id="su-learn">{t('Learn|search')}</h2>
    <ul class="su-sw">
      <li><label><span><b>{t('The search learns what you open')}</b><small>{t('When you open gear three times for the same word, the next search for it shows gear first. Only on this device, not in the backup.')}</small></span><input type="checkbox" role="switch" checked={suche.learn} onchange={(e) => setSuche('learn', e.currentTarget.checked)} data-suche="learn" /></label></li>
    </ul>
  </section>
</div>

<style>
  .su {
    display: grid;
    gap: 12px;
    max-width: 760px;
  }
  .su-card {
    display: grid;
    gap: 8px;
  }
  h2 {
    margin: 0;
    font-size: var(--fs-section); font-weight: 700;
  }
  .su-l {
    margin: 8px 0 0;
    font-weight: 600;
  }
  .note {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .su-sw,
  .sv {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .su-sw label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .su-sw span {
    display: grid;
    gap: 2px;
  }
  small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .sv label {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
  }
  input[type='checkbox'] {
    width: 20px;
    height: 20px;
    flex: none;
  }
</style>
