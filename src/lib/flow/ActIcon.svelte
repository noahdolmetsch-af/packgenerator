<script module>
  import { Flower2, BicepsFlexed, PersonStanding, Accessibility, Footprints, Volleyball, Bike, Goal, Mountain, Dumbbell, Activity, Flame, Waves, TreePine, Heart, Moon, Snowflake, Leaf, Briefcase, Trophy, Users } from '@lucide/svelte';
  /** v0.51.0 «Im Flow»: the symbols an activity can have (the editor offers them in this order). */
  export const ACT_ICONS = { lotus: Flower2, pushup: BicepsFlexed, stretch: PersonStanding, yoga: Accessibility, run: Footprints, tennis: Volleyball, bike: Bike, hockey: Goal, climb: Mountain, gym: Dumbbell, spin: Activity, sauna: Flame, swim: Waves, walk: TreePine, ski: Snowflake, leaf: Leaf, moon: Moon, heart: Heart, work: Briefcase, race: Trophy, friends: Users };
  /** v0.69.1 (Gesamttest G-Befund): what each symbol shows, for the screen reader (English keys for t()). */
  export const ACT_ICON_NAMES = { lotus: 'Lotus|icon', pushup: 'Arm|icon', stretch: 'Standing person|icon', yoga: 'Yoga pose|icon', run: 'Footprints|icon', tennis: 'Ball|icon', bike: 'Bike|icon', hockey: 'Goal|icon', climb: 'Mountain|icon', gym: 'Dumbbell|icon', spin: 'Pulse|icon', sauna: 'Flame|icon', swim: 'Waves|icon', walk: 'Tree|icon', ski: 'Snowflake|icon', leaf: 'Leaf|icon', moon: 'Moon|icon', heart: 'Heart|icon', work: 'Briefcase|icon', race: 'Trophy|icon', friends: 'People|icon' };
</script>

<script>
  /** The activity's symbol in a soft square of its ring colour (ring: move | mind | rest). */
  let { icon = 'heart', ring = 'move', size = 18, box = true, dim = false } = $props();
  const Icon = $derived(ACT_ICONS[icon] ?? Heart);
</script>

{#if box}
  <span class="aic {ring}" class:dim aria-hidden="true"><Icon {size} strokeWidth={2} /></span>
{:else}
  <Icon {size} strokeWidth={2} aria-hidden="true" />
{/if}

<style>
  .aic {
    flex: none;
    display: inline-grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
  }
  .move {
    background: var(--hi-soft);
    color: var(--hi);
  }
  .mind {
    background: var(--l4-soft);
    color: var(--l4);
  }
  .rest {
    background: var(--l3-soft);
    color: var(--l3);
  }
  .everyday {
    background: var(--paper-2);
    color: var(--ink-3);
  }
  .dim {
    opacity: 0.55;
  }
</style>
