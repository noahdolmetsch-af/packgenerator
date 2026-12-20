<script>
  /**
   * «Stöbern» on Hören (Noah 19.12.2026 «noch viel viel mehr Auswahl», answer «1b 2a 3b 4a 5a»): one closed row under the topics. Opened, it
   * shows links out to big free podcast collections: Apple's categories and top charts (as chips), lists made by people and the public
   * broadcasters (as rows with one line on what you find there), then your own links. A tap opens the collection in a new tab; nothing is
   * loaded into the app. Every link has the one menu of the app (a built-in one: Hide; your own: Change, Replace with … (another address),
   * Delete, each with Undo; a right click or a long press opens it on the quiet chips). The lists are stoebern.js.
   * st: the state of Hören (stateOf); onput(next): saves it. This part offers the Undo (the state as it was) after every change.
   */
  import { ExternalLink, Plus, Link as LinkIcon, Radio, Users, Eye } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import Btn from '../ui/Btn.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { shownGroups, hiddenLinks, linkCount, linkName, withHidden, withLink, withLinkRenamed, withLinkAddress, withoutLink, knownUrl, linkUrl, MAX_OWN, NAME_MAX, URL_MAX } from './stoebern.js';

  let { st, onput } = $props();

  const groups = $derived(shownGroups(st));
  const hidden = $derived(hiddenLinks(st));
  const own = $derived(st.links ?? []);
  const ROWS = { people: Users, radio: Radio };
  let adding = $state(false);
  let renaming = $state(null);
  let readdress = $state(null);

  // a change, with Undo for a few seconds (the state as it was)
  async function onsave(next, text) {
    const before = JSON.parse(JSON.stringify(st));
    await onput(next);
    offerDone(text, () => onput(before));
  }
  const newId = () => `own-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  function add(raw) {
    if (!linkUrl(raw)) return t('This is no web address. It starts with https:// or a name like fyyd.de.');
    if (knownUrl(st, raw)) return t('This link is already here.');
    const next = withLink(st, { id: newId(), url: raw });
    if (!next) return t('There are {n} links already. Delete one first.', { n: MAX_OWN });
    onsave(next, t('Link «{name}» added. Change the name in its «…».', { name: next.links[0].name }));
  }
  const hide = (l) => onsave(withHidden(st, l.id, true), t('«{name}» hidden.', { name: linkName(l, t) }));
  const showAll = () => onsave({ ...st, hideLinks: [] }, tn(hidden.length, '{n} link is back.', '{n} links are back.'));
</script>

{#snippet out()}<ExternalLink size={14} aria-hidden="true" />{/snippet}

<div data-hoeren-stoebern>
  <Section title={t('Browse|podcasts')} sub={t('Many more podcasts in big free collections')} fold count={linkCount(st)}>
    <div class="card stb">
      {#each groups as g (g.id)}
        <div class="grp" data-stoebern-group={g.id}>
          <h3>{t(g.name)}</h3>
          <p class="sub">{t(g.sub)}</p>
          {#if ROWS[g.id]}
            {@const Icon = ROWS[g.id]}
            <ul class="slist">
              {#each g.links as l (l.id)}
                <li class="srow lrow">
                  <a class="lk" href={l.url} target="_blank" rel="noopener noreferrer" data-stoebern-link={l.id}>
                    <span class="sib info" aria-hidden="true"><Icon size={20} /></span>
                    <span class="sm"><b>{linkName(l, t)} {@render out()}</b>{#if l.note}<small>{t(l.note)}</small>{/if}</span>
                  </a>
                  <ItemMenu name={linkName(l, t)} verbs={{ hide: () => hide(l) }} />
                </li>
              {/each}
            </ul>
          {:else}
            <div class="chips">
              {#each g.links as l (l.id)}
                <ItemMenu name={linkName(l, t)} button={false} sheet verbs={{ hide: () => hide(l) }}>
                  <a class="chip" href={l.url} target="_blank" rel="noopener noreferrer" data-stoebern-link={l.id}>{linkName(l, t)} {@render out()}</a>
                </ItemMenu>
              {/each}
            </div>
          {/if}
        </div>
      {/each}

      <div class="grp" data-stoebern-group="own">
        <h3>{t('Your links')}</h3>
        {#if own.length}
          <ul class="slist">
            {#each own as l (l.id)}
              <li class="srow lrow" data-stoebern-own={l.id}>
                <a class="lk" href={l.url} target="_blank" rel="noopener noreferrer" data-stoebern-link={l.id}>
                  <span class="sib" aria-hidden="true"><LinkIcon size={20} /></span>
                  <span class="sm"><b>{l.name} {@render out()}</b><small class="addr">{l.url.replace(/^https:\/\//, '')}</small></span>
                </a>
                <ItemMenu
                  name={l.name}
                  verbs={{
                    rename: () => (renaming = l),
                    replace: { run: () => (readdress = l), explain: 'Put another address in its place' },
                    remove: () => onsave(withoutLink(st, l.id), t('Link «{name}» deleted.', { name: l.name })),
                  }}
                />
              </li>
            {/each}
          </ul>
        {:else}
          <p class="sub">{t('A collection you like that is missing here? Add its address.')}</p>
        {/if}
        <div class="acts">
          <Btn icon={Plus} label={t('Add your own link')} explain={t('Keeps the address of a podcast collection here')} onclick={() => (adding = true)} data-stoebern-add />
          {#if hidden.length}
            <Btn icon={Eye} label={tn(hidden.length, 'Show {n} hidden link again', 'Show {n} hidden links again')} explain={t('Brings back the links you hid')} onclick={showAll} data-stoebern-unhide />
          {/if}
        </div>
      </div>
      <p class="sub foot">{t('These links open the collection in a new tab. The app sends nothing there.')}</p>
    </div>
  </Section>
</div>

{#if adding}
  <RenameSheet
    kicker={t('Your links')}
    title={t('Add your own link')}
    value=""
    hint={t('Paste the address of a podcast collection, for example a list on fyyd or a page of a radio station.')}
    max={URL_MAX}
    onsave={add}
    onclose={() => (adding = false)}
  />
{/if}
{#if renaming}
  <RenameSheet
    kicker={t('Your links')}
    title={t('Rename link')}
    value={renaming.name}
    hint={t('The address stays as it is.')}
    max={NAME_MAX}
    onsave={(n) => {
      const name = n.trim();
      if (!name) return t('The link needs a name.');
      onsave(withLinkRenamed(st, renaming.id, name), t('Link renamed to «{name}».', { name }));
    }}
    onclose={() => (renaming = null)}
  />
{/if}
{#if readdress}
  <RenameSheet
    kicker={t('Your links')}
    title={t('Other address')}
    value={readdress.url}
    hint={t('The name stays as it is.')}
    max={URL_MAX}
    onsave={(raw) => {
      const next = withLinkAddress(st, readdress.id, raw);
      if (!next) return t('This is no web address. It starts with https:// or a name like fyyd.de.');
      onsave(next, t('Address of «{name}» changed.', { name: readdress.name }));
    }}
    onclose={() => (readdress = null)}
  />
{/if}

<style>
  .stb {
    display: grid;
    gap: var(--sp-4);
  }
  .grp {
    display: grid;
    gap: var(--sp-2);
    min-width: 0;
  }
  h3 {
    margin: 0;
    font-size: var(--fs-body);
  }
  .sub {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font-weight: 600;
    text-decoration: none;
  }
  .chip:hover {
    border-color: var(--accent);
  }
  /* phone: small chips like ui/LinkRow (32 px tall, the tap area stays 44 px with an invisible border), so 24 categories do not fill three screens */
  @media (max-width: 700px) {
    .chip {
      position: relative;
      min-height: 32px;
      padding: 0 10px;
      font-size: var(--fs-small);
    }
    .chip::after {
      content: '';
      position: absolute;
      inset: -6px -2px;
    }
  }
  .stb .slist {
    padding: 0;
  }
  .slist .lrow {
    flex-wrap: nowrap;
    min-height: 0;
    padding: 4px 0;
  }
  .lk {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    flex: 1;
    min-width: 0;
    min-height: var(--row);
    color: inherit;
    text-decoration: none;
  }
  .lk :global(svg) {
    vertical-align: -2px;
  }
  .addr {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .foot {
    border-top: 1px solid var(--line);
    padding-top: var(--sp-3);
  }
</style>
