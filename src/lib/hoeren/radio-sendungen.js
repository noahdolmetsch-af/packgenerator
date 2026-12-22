/**
 * «Radio» › «Sendungen nachhören» (Noah 21.12.2026, Karte Radio «Alle + Sendungen nachhören»): shows of SRF and Deutschlandfunk that Apple's free
 * podcast directory lists, to listen to later (a station's live stream cannot be played back). The list is the one the thread «Hörspiele und
 * neue Hörbuch-Quellen» found with the directory on 22.12.2026 (/mnt/project-files/hoeren-quellen/sendungen-srf-dlf-ard-oe1.json): id = the
 * directory's show number (collectionId), name = the show's own name (not translated). A show opens in the window of Podcasts (SendungSheet) with all
 * its episodes. There are no feeds for a whole station (SRF 1, SRF 3 …), only single shows. Pure rules, tested in tests/hoeren-radio-sendungen.test.js.
 */

/** The broadcasters: id, name (the station's own name, not translated), note: English key for t(). */
export const FROMS = [
  { id: 'srf', name: 'SRF', note: 'Swiss radio and television' },
  { id: 'dlf', name: 'Deutschlandfunk', note: 'News and background from Germany' },
  { id: 'dlfk', name: 'Deutschlandfunk Kultur', note: 'Culture, features and radio plays' },
  { id: 'nova', name: 'Deutschlandfunk Nova', note: 'Science and everyday life, young' },
];
export const START_FROM = 'srf';
/** How many shows stand in the list before «Show all». */
export const FIRST_SHOWS = 8;

export const SENDUNGEN = [
  { id: '282887155', name: '100 Sekunden Wissen', from: 'srf' },
  { id: '305328298', name: 'Diskothek', from: 'srf' },
  { id: '81345425', name: 'Echo der Zeit', from: 'srf' },
  { id: '166411960', name: 'Focus', from: 'srf' },
  { id: '351826010', name: 'Geschichte', from: 'srf' },
  { id: '1536943583', name: 'Grauen', from: 'srf' },
  { id: '991713085', name: 'Hörspiel', from: 'srf' },
  { id: '322534810', name: 'Info 3', from: 'srf' },
  { id: '305328303', name: 'Jazz Collection', from: 'srf' },
  { id: '1449694591', name: 'Krimi', from: 'srf' },
  { id: '588307677', name: 'Kultur kompakt', from: 'srf' },
  { id: '1833913927', name: 'Kulturplatz Talk', from: 'srf' },
  { id: '1525525277', name: 'Lesung', from: 'srf' },
  { id: '667962788', name: 'Medientalk', from: 'srf' },
  { id: '455685615', name: 'Musik für einen Gast', from: 'srf' },
  { id: '1503725266', name: 'News Plus – das Thema des Tages in 15 Minuten', from: 'srf' },
  { id: '497642179', name: 'Passage', from: 'srf' },
  { id: '711326968', name: 'Radiogottesdienst', from: 'srf' },
  { id: '94537009', name: 'Rendez-vous', from: 'srf' },
  { id: '1089580222', name: 'SRF 3 punkt CH', from: 'srf' },
  { id: '1306867605', name: 'SRF Kids Hörspiele - Geschichten für Kinder', from: 'srf' },
  { id: '389205321', name: 'SRF Kids Reporter:in', from: 'srf' },
  { id: '1587886212', name: 'SRF Kids im Radio', from: 'srf' },
  { id: '634870246', name: 'SRF Musikwelle Brunch', from: 'srf' },
  { id: '1491328167', name: 'SRF Wissen', from: 'srf' },
  { id: '1542746654', name: 'Schlummerland - Gutenachtgeschichten für Kinder', from: 'srf' },
  { id: '974654270', name: 'Schreckmümpfeli', from: 'srf' },
  { id: '304614197', name: 'Sounds!', from: 'srf' },
  { id: '1532744254', name: 'Sternstunde Philosophie', from: 'srf' },
  { id: '1448235519', name: 'Tageschronik', from: 'srf' },
  { id: '1727551326', name: 'Crashkurs - Wirtschaft trifft Geschichte', from: 'dlf' },
  { id: '1718726590', name: 'Dark Agent - Im Netz der Geheimdienste', from: 'dlf' },
  { id: '1584627555', name: 'Deep Science', from: 'dlf' },
  { id: '1273088485', name: 'Der Politikpodcast', from: 'dlf' },
  { id: '1673952611', name: 'Der Rest ist Geschichte', from: 'dlf' },
  { id: '1288506235', name: 'Der Tag', from: 'dlf' },
  { id: '474475469', name: 'Deutschlandfunk aktuell', from: 'dlf' },
  { id: '1647753426', name: 'Dlf Doku Serien', from: 'dlf' },
  { id: '88277837', name: 'Hintergrund Politik', from: 'dlf' },
  { id: '1697851853', name: 'KI verstehen', from: 'dlf' },
  { id: '468424577', name: 'Kultur aktuell', from: 'dlf' },
  { id: '1148603667', name: 'Köpfe', from: 'dlf' },
  { id: '458663892', name: 'Systemfragen', from: 'dlf' },
  { id: '792634882', name: 'Breitband', from: 'dlfk' },
  { id: '1529851201', name: 'Das Literarische Quartett', from: 'dlfk' },
  { id: '477114064', name: 'Die Reportage', from: 'dlfk' },
  { id: '80846276', name: 'Fazit', from: 'dlfk' },
  { id: '477112317', name: 'Im Gespräch', from: 'dlfk' },
  { id: '78605061', name: 'Interview', from: 'dlfk' },
  { id: '1297184654', name: 'Kakadu – Das Kinderhörspiel', from: 'dlfk' },
  { id: '332468097', name: 'Kulturnachrichten', from: 'dlfk' },
  { id: '1733653353', name: 'Lange Nacht', from: 'dlfk' },
  { id: '352266311', name: 'Lesart', from: 'dlfk' },
  { id: '79943813', name: 'Politisches Feuilleton', from: 'dlfk' },
  { id: '1181333586', name: 'Sein und Streit', from: 'dlfk' },
  { id: '893067804', name: 'Studio 9', from: 'dlfk' },
  { id: '1242783089', name: 'Studio 9 - Der Tag mit ...', from: 'dlfk' },
  { id: '1242779627', name: 'Zeitfragen', from: 'dlfk' },
  { id: '1528936478', name: 'Achtsam', from: 'nova' },
  { id: '1188290514', name: 'Das Perfekte Buch für den Moment', from: 'nova' },
  { id: '1076398666', name: 'Deep Talk', from: 'nova' },
  { id: '824684532', name: 'Eine Stunde Film', from: 'nova' },
  { id: '1111594074', name: 'Eine Stunde History', from: 'nova' },
  { id: '828259243', name: 'Eine Stunde Liebe', from: 'nova' },
  { id: '825454902', name: 'Einhundert', from: 'nova' },
  { id: '1361577986', name: 'Facts & Feelings', from: 'nova' },
  { id: '828868503', name: 'Hörsaal', from: 'nova' },
  { id: '1188274398', name: 'Kurz und Heute', from: 'nova' },
  { id: '824658882', name: 'Unboxing News', from: 'nova' },
  { id: '1690121360', name: 'Update Erde', from: 'nova' },
  { id: '1723846393', name: 'What the Wirtschaft?!', from: 'nova' },
  { id: '1191331849', name: 'Wissensnachrichten', from: 'nova' },
  { id: '1688353235', name: 'Über Schlafen', from: 'nova' },
];

export const fromOf = (id) => FROMS.find((f) => f.id === id) ?? FROMS[0];
/** The shows of one broadcaster; n: at most n (all when left out). */
export const showsOf = (from, n = Infinity) => SENDUNGEN.filter((s) => s.from === from).slice(0, n);
