/**
 * «Freie Filme» on Hören (Noah 21.12.2026 «c»): old films you can watch right in the app, from the Internet Archive (archive.org, no account,
 * no key; only the search word goes out, and the film plays in the archive's own player after your tap). Pure rules, tested in
 * tests/hoeren-filme.test.js.
 *
 * Why a short list and not «everything»: the archive lets anybody upload anything and tag it as free, and an open search brought up films that
 * do not belong in a calm app (checked 21.12.2026). So the list stays to places the archive looks after itself and to films that were looked at:
 *   - «Classics» and «Cartoons»: films picked by hand (the ids below; titles, years and lengths still come from the archive).
 *   - «Silent films»: the archive's own collection `silent_films` (all of them, as far as «More» goes).
 *   - «Educational films»: the Prelinger collection `prelinger` (school, travel, bike and safety films of the last century).
 *   - «Nature», «Mountains», «Travel», «Documentaries»: more hand-picked lists (Noah 23.12.2026 «D»), each film looked at one by one.
 *   - «All»: everything together. A search word looks at title, maker and keywords of the chosen place.
 * The app stores nothing of the films (only the first page of a place for a few hours, for a calm start and for offline).
 */

export const IA = 'https://archive.org';
export const IA_SEARCH = `${IA}/advancedsearch.php`;
export const FILME_CACHE = 'hoeren.filme.cache';
export const FILME_HOURS = 12;
export const PAGE_ROWS = 12;
export const MAX_PAGES = 20;

/** Hand-picked classics (looked at 21.12.2026; every id answers on archive.org as a film). */
export const KLASSIKER = [
  'Nosferatu_most_complete_version_93_mins.',
  'DasKabinettdesDoktorCaligariTheCabinetofDrCaligari',
  'metropolis-1927-english-titles',
  'destiny-1921-restored-movie-576p-sd',
  'FaustF.W.MurnauSilentFilm',
  'silent-die-nibelungen-siegfried',
  'ChelovekskinoapparatomManWithAMovieCamera',
  'nanookOfTheNorth1922',
  'BattleshipPotemkin',
  'ThePhantomoftheOpera',
  'le-voyage-dans-la-lune-1902-georges-melies',
  'the-gold-rush-film-1925',
  'charlie_chaplin_film_fest',
  'HisNewJobCharlesChaplin-1915',
  'TheGeneral_201312',
  'MyMovie_20190318',
  'SafetyLastHaroldLloyd1923.FullMovieexcellentQuality.',
  'his_girl_friday',
  'charade-1963-cary-grant-audrey-hepburn-comedy-mystery-romance-thriller-full-movie',
  '20000LeaguesUndertheSea',
  'JungleBook',
  'abraham_lincoln',
];
/** Hand-picked cartoons and open films (free licences of the Blender Foundation, old cartoons the archive marks as free). */
export const TRICK = [
  'BigBuckBunny_328',
  'Sintel',
  'Tears-of-Steel',
  'CosmosLaundromatFirstCycle',
  'ElephantsDream',
  'Sita_Sings_the_Blues',
  'Popeye_forPresident',
  'bb_snow_white',
  'FLIP_FROG-FIDDLESTICKS',
  'DaffyDuckAndTheDinosaur1939',
];

/**
 * Hand-picked lists «Nature», «Mountains», «Travel», «Documentaries» (Noah 23.12.2026 «D»). Each id was looked at one by one on 23.12.2026: it is a
 * film on archive.org, free (public domain or the staff collection `silent_films`), plays in the archive's player, and is calm to watch (no
 * nudity, no propaganda, no sales films). Titles, years and lengths still come from the archive.
 */
export const NATUR = [
  'ParkCons1938',
  'BirdsofP1938',
  'Dayatthe1928',
  'PrivateL1947',
  'Animalsi1937',
  'NaturesC1930',
  'Visionin1957',
  'RedwoodS1940',
];
export const BERGE = [
  'silent-the-epic-of-everest',
  '0434_Skiing_in_the_Swiss_Mountains_01_33_41_00',
  'silent-max-fait-du-ski-aka-max-goes-ski-ing',
  '0978SkiRacingOnMtRainier',
];
export const REISEN = [
  'TripDown1905',
  'SeeingLo1920',
  '6113_Seeing_Paris_Part_One_On_the_Boulevards_00_00_59_05',
  'wonderful_world_1',
  'Wherethe1955',
  'DesertEm1948',
  'MidwestH1952',
];
export const DOKUS = [
  'silent-nanook-of-the-north',
  'silent-manhatta',
  'BerlinSymphonyofaGreatCity',
  'ChelovekskinoapparatomManWithAMovieCamera',
  'silent-grass-a-nations-battle-for-life',
  'SteelASy1936',
  'Rainfort1937',
];

/** The places. name: the English text (through t()). ids: a hand-picked list; coll: a collection of the archive; both: «All». */
export const ARTEN = [
  { id: 'klassiker', name: 'Classics', ids: KLASSIKER },
  { id: 'stumm', name: 'Silent films', coll: 'silent_films' },
  { id: 'lehr', name: 'Educational films', coll: 'prelinger' },
  { id: 'trick', name: 'Cartoons', ids: TRICK },
  { id: 'natur', name: 'Nature|films', ids: NATUR },
  { id: 'berge', name: 'Mountains|films', ids: BERGE },
  { id: 'reisen', name: 'Travel|films', ids: REISEN },
  { id: 'doku', name: 'Documentaries', ids: DOKUS },
  { id: 'alle', name: 'All', ids: [...new Set([...KLASSIKER, ...TRICK, ...NATUR, ...BERGE, ...REISEN, ...DOKUS])], coll: ['silent_films', 'prelinger'] },
];
export const artOf = (id) => ARTEN.find((a) => a.id === id) ?? ARTEN[0];

/** An archive id as we let it into an address: letters, digits and . _ - only. */
export const okFilmId = (s) => (typeof s === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{1,120}$/.test(s) ? s : '');

/** A search word for the archive: special signs of its query language become spaces, at most 60 signs; '' when under 2. */
export function wordOf(raw) {
  const w = String(raw ?? '')
    .replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
  return w.length >= 2 ? w : '';
}

const NOT_ADULT = '-collection:nsfw AND -subject:(nudity OR sexploitation OR nudie OR erotic OR exploitation OR stripping OR porn OR fetish)';

/** The question for one place (and a search word): the archive's query language. */
export function queryOf(artId, word = '') {
  const a = artOf(artId);
  const parts = [];
  if (a.ids?.length) parts.push(`identifier:(${a.ids.map((i) => `"${i}"`).join(' OR ')})`);
  const colls = [].concat(a.coll ?? []);
  if (colls.length) parts.push(`collection:(${colls.join(' OR ')})`);
  const w = wordOf(word);
  const where = parts.length > 1 ? `(${parts.join(' OR ')})` : parts[0];
  const search = w ? ` AND (title:(${w.split(' ').join(' AND ')}) OR creator:(${w.split(' ').join(' AND ')}) OR subject:(${w.split(' ').join(' AND ')}))` : '';
  return `${where} AND mediatype:movies AND ${NOT_ADULT}${search}`;
}

/** The address of one page (1, 2, …) of a place. A hand-picked list is one page (all its films, in the order of the list). */
export function filmUrl(artId, { word = '', page = 1 } = {}) {
  const a = artOf(artId);
  const listOnly = !!a.ids?.length && !a.coll && !wordOf(word);
  const p = new URLSearchParams();
  p.set('q', queryOf(artId, word));
  for (const f of ['identifier', 'title', 'creator', 'year', 'runtime', 'downloads']) p.append('fl[]', f);
  p.append('sort[]', 'downloads desc');
  p.set('rows', String(listOnly ? a.ids.length : PAGE_ROWS));
  p.set('page', String(Math.max(1, Math.min(MAX_PAGES, Number(page) || 1))));
  p.set('output', 'json');
  return `${IA_SEARCH}?${p}`;
}

/** Minutes of the archive's free-text length («1:33.13» is 1 h 33, «06:10» is 6 min, «108 min», «42»); 0 when unknown or under one minute. */
export function minOf(raw) {
  const s = String(Array.isArray(raw) ? raw[0] : raw ?? '').trim();
  if (!s) return 0;
  let m = /^(\d{1,3})\s*(?:min|minutes|minuten|m)\b/i.exec(s);
  if (m) return Number(m[1]);
  m = /^(\d{1,2}):(\d{2}):(\d{2})(?:\.\d+)?$/.exec(s);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = /^(\d{1,2}):(\d{2})\.\d+$/.exec(s); // «1:33.13»: hours and minutes with a tail
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = /^(\d{1,3}):(\d{2})$/.exec(s);
  if (m) return Number(m[1]);
  m = /^(\d{1,3})$/.exec(s);
  if (m && Number(m[1]) <= 300) return Number(m[1]);
  return 0;
}
/** «1 h 33 min» / «6 min» as numbers: { h, m } for the line under the title; null when unknown. */
export function lengthParts(min) {
  const n = Math.round(Number(min) || 0);
  return n > 0 ? { h: Math.floor(n / 60), m: n % 60 } : null;
}

const one = (v) => (Array.isArray(v) ? v[0] : v);
/** One film of the archive's answer, small and checked; null when it has no good id or title. */
export function filmOf(d) {
  const id = okFilmId(one(d?.identifier));
  const title = String(one(d?.title) ?? '').replace(/\s+/g, ' ').trim();
  if (!id || !title) return null;
  const year = Number(String(one(d?.year) ?? '').slice(0, 4));
  return {
    id,
    title: title.slice(0, 90),
    maker: String(one(d?.creator) ?? '').replace(/\s+/g, ' ').trim().slice(0, 60),
    year: year >= 1880 && year <= 2100 ? year : 0,
    min: minOf(one(d?.runtime)),
  };
}
/** { films, total } of an answer; a hand-picked list comes back in the order of `order` (the ids), the rest as the archive sorted it. */
export function pageFrom(body, order = null) {
  const docs = Array.isArray(body?.response?.docs) ? body.response.docs : [];
  const out = [];
  for (const d of docs) {
    const f = filmOf(d);
    if (f && !out.some((y) => y.id === f.id)) out.push(f);
  }
  if (order?.length) out.sort((a, b) => (order.indexOf(a.id) + 1 || 999) - (order.indexOf(b.id) + 1 || 999));
  return { films: out, total: Number(body?.response?.numFound) || out.length };
}
/** Add a page to the films shown; a film already there is not added twice. */
export const addFilms = (films, more) => [...films, ...more.filter((f) => !films.some((x) => x.id === f.id))];

/** The picture of a film (the archive makes one for every film). */
export const posterUrl = (id) => `${IA}/services/img/${encodeURIComponent(id)}`;
/** What the stage shows: the archive's own player in the page (loaded only after the tap). */
export const filmStage = (f) => ({
  kind: 'ia',
  id: `f-${f.id}`,
  title: f.title,
  show: [f.year || '', f.maker].filter(Boolean).join(' · '),
  src: `${IA}/embed/${encodeURIComponent(f.id)}`,
  open: `${IA}/details/${encodeURIComponent(f.id)}`,
});

/** Which part of the tab the address asks for: #/hoeren?tab=videos&src=filme|pods; anything else is YouTube. */
export function srcOf(hash) {
  const m = /[?&]src=(filme|pods)(?:&|$)/.exec(String(hash ?? ''));
  return m ? m[1] : 'youtube';
}
export const filmeHref = '#/hoeren?tab=videos&src=filme';
