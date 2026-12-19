/**
 * «Übungen» on Hören (Noah 19.12.2026 «4a»): guided exercises, spoken by the voice of the device (speechSynthesis: free, no account, nothing
 * goes out, works offline): breathing, meditation and stretching. Pure rules and the texts, tested in tests/hoeren-uebungen.test.js; the
 * runner is uebung.svelte.js, the tab UebungenTab.svelte.
 *
 * - An exercise is a list of steps { say, sec, phase? }: `say` is an English key for t() (German in i18n/de/hoeren-uebungen.js), spoken at
 *   the start of the step; `phase` ('in' | 'hold' | 'out') draws the breathing circle.
 * - A breathing exercise is built from its rhythm (`breath`: seconds in, hold, out, hold) and its minutes.
 * - A finished meditation or breathing exercise can be entered as a meditation of the kind «Guided» (like «Start with playlist» on the
 *   meditation page); the meditation thread chooses which exercise fits when (GUIDED below is the list it reads).
 */

export const KINDS = ['breath', 'meditation', 'stretch'];
export const KIND_NAMES = { breath: 'Breathing', meditation: 'Meditation|guided', stretch: 'Stretching' };
export const PLAY_PARAM = 'play';

const S = (say, sec) => ({ say, sec });

/** The exercises. min: about how long; for: when it fits (a short English key for t()). */
export const EXERCISES = [
  { id: 'ruhig', kind: 'breath', name: 'Calm breathing', for: 'Calms down: breathe out longer than in', min: 5, breath: [4, 0, 6, 0], intro: 'Sit or lie comfortably. Breathe in through the nose for four, out slowly for six. Follow the circle.' },
  { id: 'box', kind: 'breath', name: 'Box breathing', for: 'Clear head before a start or a hard task', min: 4, breath: [4, 4, 4, 4], intro: 'Sit upright. Four in, hold four, four out, hold four. Follow the circle.' },
  { id: 'schlaf478', kind: 'breath', name: '4-7-8 for falling asleep', for: 'In bed, when sleep does not come', min: 4, breath: [4, 7, 8, 0], intro: 'Lie on your back. Four in through the nose, hold seven, eight out through the mouth.' },
  {
    id: 'ankommen',
    kind: 'meditation',
    name: 'Arrive after the tour',
    for: 'Right after a ride or a tour',
    min: 4,
    steps: [
      S('Sit down and close your eyes. The tour is over, you have arrived.', 30),
      S('Feel the weight of your body. Your legs may be heavy now. Let them be heavy.', 40),
      S('Notice your breath. It is calming down by itself. You do not have to do anything.', 50),
      S('What stays from today? A view, a moment, a feeling. Let it come, without judging.', 60),
      S('Thank your body for carrying you. Breathe in deeply once more.', 40),
      S('Slowly open your eyes. Drink something and eat something soon.', 20),
    ],
  },
  {
    id: 'koerper',
    kind: 'meditation',
    name: 'Body scan',
    for: 'Recovery on a rest day',
    min: 10,
    steps: [
      S('Lie down comfortably and close your eyes. Breathe calmly a few times.', 45),
      S('Go with your attention to your feet. Toes, soles, heels. Only notice.', 75),
      S('Now your calves and knees. Where are they tense, where are they soft?', 75),
      S('Your thighs and your hips. The big muscles that drive you. Let them rest.', 75),
      S('Your belly and your back. With every breath out the back sinks a little deeper.', 75),
      S('Your hands, arms and shoulders. Let the shoulders fall away from your ears.', 75),
      S('Your neck, your jaw, your forehead. Let the face become soft.', 75),
      S('Now feel the whole body at once, from head to feet. Stay here for a while.', 60),
      S('Move your fingers and toes. Take your time to come back.', 30),
    ],
  },
  {
    id: 'abend',
    kind: 'meditation',
    name: 'Evening calm',
    for: 'In the evening, to let the day go',
    min: 8,
    steps: [
      S('Sit or lie comfortably. Close your eyes. The day is done.', 40),
      S('Breathe in slowly, and breathe out a little longer. Do it a few times.', 70),
      S('Think of three things from today that were good. Small things count too.', 90),
      S('Is something still busy in your head? Put it down for tonight. Tomorrow is another day.', 90),
      S('Let your breath flow by itself. With every breath out, a little heavier.', 120),
      S('Stay as long as you like. Good night.', 30),
    ],
  },
  {
    id: 'velo',
    kind: 'stretch',
    name: 'Stretch after cycling',
    for: 'After a ride, the muscles that cycling shortens',
    min: 8,
    steps: [
      S('Stand up and shake out your legs. We stretch hips, legs and chest, each side about forty seconds. Never into pain.', 15),
      S('Hip flexor, left: kneel on your left knee, the right foot in front. Push the hips forward, upper body upright.', 40),
      S('Change sides: kneel on your right knee, the left foot in front, hips forward.', 40),
      S('Front of the thigh, left: stand on the right leg, hold the left foot behind you, knees together.', 40),
      S('Change sides: hold the right foot behind you.', 40),
      S('Back of the thighs: put one heel on a step, leg straight, lean forward with a straight back.', 40),
      S('Change legs.', 40),
      S('Calves: hands against a wall, one leg far back, heel on the ground.', 40),
      S('Change legs.', 40),
      S('Buttocks: lie on your back, put the left ankle on the right knee and pull the right leg towards you.', 40),
      S('Change sides.', 40),
      S('Chest: forearm against a door frame, turn the body away. This opens what the handlebar closes.', 40),
      S('Change sides.', 30),
      S('Well done. Drink something.', 10),
    ],
  },
  {
    id: 'ski',
    kind: 'stretch',
    name: 'Stretch after ski touring',
    for: 'After a ski tour: legs, hips and back',
    min: 6,
    steps: [
      S('Take off your boots. We stretch legs, hips and back, each side about forty seconds.', 15),
      S('Calves and Achilles tendon: hands against a wall, one leg back, heel down, knee straight.', 40),
      S('Change legs.', 40),
      S('Front of the thigh: stand on one leg and hold the other foot behind you.', 40),
      S('Change legs.', 40),
      S('Hip flexor: kneel on one knee, the other foot in front, hips forward.', 40),
      S('Change sides.', 40),
      S('Back: sit with straight legs, reach for your toes, let the head hang.', 40),
      S('Lie on your back and hug both knees to your chest. Rock gently.', 40),
      S('Done. Eat and drink something soon.', 10),
    ],
  },
  {
    id: 'morgen',
    kind: 'stretch',
    name: 'Mobile in the morning',
    for: 'In the morning, to wake up the body',
    min: 5,
    steps: [
      S('Stand up straight, feet hip-wide. We wake up the body, slowly.', 15),
      S('Circle your shoulders backwards, slowly and big.', 30),
      S('Turn your head slowly to the left and to the right.', 30),
      S('Arms up, stretch long, then lean a little to the left and to the right.', 40),
      S('Circle your hips, like a hula hoop, in both directions.', 40),
      S('Roll down slowly, vertebra by vertebra, let the arms hang. Then roll up.', 40),
      S('Lunge forward with the left leg, arms up. Hold.', 30),
      S('Change legs.', 30),
      S('Stand on your toes and come down again, ten times.', 30),
      S('Good morning. Have a good day.', 10),
    ],
  },
];

/** The words of one breathing phase (English keys for t()). */
export const PHASE_SAY = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out' };

/** The steps of a breathing exercise: the intro, then full rounds of in · hold · out · hold until the minutes are filled, then the end. */
export function breathSteps(ex) {
  const [a, b, c, d] = ex.breath;
  const round = a + b + c + d;
  const n = Math.max(1, Math.floor((ex.min * 60 - 20) / round));
  const out = [{ say: ex.intro, sec: 12 }];
  for (let i = 0; i < n; i++) {
    out.push({ say: PHASE_SAY.in, sec: a, phase: 'in' });
    if (b) out.push({ say: PHASE_SAY.hold, sec: b, phase: 'hold' });
    out.push({ say: PHASE_SAY.out, sec: c, phase: 'out' });
    if (d) out.push({ say: PHASE_SAY.hold, sec: d, phase: 'hold' });
  }
  out.push({ say: 'Breathe normally again. Well done.', sec: 8 });
  return out;
}

/** The steps of an exercise (built for breathing). */
export const stepsOf = (ex) => (ex?.breath ? breathSteps(ex) : (ex?.steps ?? []));
/** Its length in seconds. */
export const secondsOf = (ex) => stepsOf(ex).reduce((a, s) => a + s.sec, 0);
export const exerciseOf = (id) => EXERCISES.find((x) => x.id === id) ?? null;

/**
 * Where the runner is after `elapsed` seconds: { i, left (seconds left in the step), done }.
 */
export function atTime(steps, elapsed) {
  let t = Math.max(0, elapsed);
  for (let i = 0; i < steps.length; i++) {
    if (t < steps[i].sec) return { i, left: Math.ceil(steps[i].sec - t), done: false };
    t -= steps[i].sec;
  }
  return { i: steps.length - 1, left: 0, done: true };
}

/**
 * A breathing step is spoken only in the first rounds; then the circle alone leads (a voice every four seconds for minutes is too much).
 * Other steps are always spoken.
 */
export const speakStep = (steps, i, rounds = 3) => {
  const s = steps[i];
  if (!s?.phase) return true;
  const before = steps.slice(0, i).filter((x) => x.phase === 'in').length;
  return before < rounds || (s.phase === 'in' && before % 5 === 0);
};

/** Can it be entered as a meditation (breathing and meditation, at least a minute)? */
export const countsAsMeditation = (ex, elapsed) => !!ex && ex.kind !== 'stretch' && elapsed >= 60;

/** The address of an exercise on Hören (the meditation thread links here). */
export const hrefOf = (id) => `#/hoeren?tab=uebungen&${PLAY_PARAM}=${encodeURIComponent(id)}`;

/** The list the meditation page reads to choose one (Thread «Meditation merkt, wann Ruhe guttut»). name: English key for t(). */
export const GUIDED = EXERCISES.map((x) => ({ id: x.id, name: x.name, kind: x.kind, min: x.min, href: hrefOf(x.id) }));
