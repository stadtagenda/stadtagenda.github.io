// Gemeinsames für Antwerpen: Themen aus niederländischen und englischen Titeln, niederländische Datumsangaben
'use strict';
const KATEGORIEN = {
  Gesellschaft: /samenleving|maatschappij|society|social|gesellschaft|community|buurt|neighbou?rhood|wijk\b|solidariteit|solidarity|armoede|poverty|dakloos|homeless|bedelen|migratie|migration|vluchteling|refugee|racisme|racism|discriminat|diversiteit|diversity|inclusi|feminis|gender|lgbt|queer|pride|gelijkheid|equality|mensenrechten|human rights|klimaat|climate|duurzaam|sustainab|vrijwillig|volunteer|herdenking|gedenk|memorial|levensbeschouw|interreligi|dialoog|dialogue|zorg\b|mentale gezondheid|mental health|mannelijkheid|masculin|vrede|peace/i,
  Politik: /politiek|politics|political|politik|partij|verkiezing|election|democratie|democracy|parlement|parliament|regering|government|beleid|policy|geopoliti|europe(es|an union)|\beu\b|nato|oorlog|\bwar\b|conflict|oekra[iï]ne|ukrain|gaza|palestin|isra[eë]l|fascis|extreemrechts|far.right|vakbond|trade union|staking|strike|betoging|protest|manifestatie|demonstrat|activis|kapitalis|capitalis|socialis|marx|burgerschap|citizenship|stemrecht|vote\b/i,
  Kultur: /theater|theatre|toneel|voorstelling|opera|ballet|\bdans\b|dance|expo|tentoonstelling|exhibition|ausstellung|museum|galerie|gallery|film|cinema|kino|festival|literatuur|literature|lesung|poëzie|poetry|comedy|cabaret|stand-?up|musical|kunst|\bart\b|arts\b|rondleiding|open mic|\bboek|\bbook\b|fotografie|photograph|design|mode\b|fashion/i,
  Musik: /concert|konzert|muziek|music|musik|jazz|klassiek|classical|orkest|orchestra|symfon|sympho|\bdj\b|live music|\bband\b|\brap\b|hip.?hop|techno|\bhouse\b|r&b|singer|songwriter|piano|koor|choir|opera|recital|album|release party|tour\b|gig\b/i,
  Wissenschaft: /wetenschap|science|scientific|wissenschaft|onderzoek|research|universiteit|university|uantwerpen|lezing|lecture|vortrag|colloquium|symposium|congres|astronom|sterrenkunde|natuurkunde|physics|biologie|biology|chemie|chemistry|wiskunde|math|filosofie|philosoph|\bgeschiedenis|\bhistory|historisch|archeolog|\bai\b|artificial intelligence|kunstmatige intelligentie|neuro|psycholog|programmer|coding|coderdojo|robot|\biot\b|technolog|engineering/i,
  Workshops: /workshop|werkwinkel|atelier|cursus|course|\bclass\b|masterclass|bootcamp|\bdiy\b|doe-?het-?zelf|leer\b|leren|learn|hands-on|maak je|make your|knutsel|haken|breien|knit|crochet|naai|sewing|keramiek|ceramic|pottery|schilder|painting class|zine making|initiatie/i,
  Essen: /food|foodie|\beten\b|diner|dinner|brunch|lunch|ontbijt|breakfast|wijn(?!egem)|wine|bier|beer|brouwerij|brewery|proeverij|tasting|degustatie|cocktail|\bkook|cooking|\bchef\b|culinair|culinary|street ?food|foodtruck|markt\b|market|koffie|coffee|barista|\bthee\b|\btea\b|chocola|chocolate|kerstmarkt|apéro|aperitivo|borrel|bbq|barbecue|restaurant|supper|keuken/i,
  Sport: /sport|voetbal|football|soccer|basketbal|basketball|hockey|volleybal|tennis|padel|badminton|\brun\b|running|\bloop\b|hardloop|marathon|jogging|fiets|cycling|\bbike|wielren|zwem|swim|yoga|pilates|fitness|workout|crossfit|\bklim|climb|boulder|wedstrijd|match\b|squash|roeien|rowing|triathlon|skate|schaats|bowling|\bgolf\b|\bboks|boxing|vechtsport|martial/i,
};
const ZU_THEMA = { Gesellschaft: 'Politik & Gesellschaft', Politik: 'Politik & Gesellschaft', Kultur: 'Kultur & Literatur', Musik: 'Konzerte & Musik', Wissenschaft: 'Wissenschaft', Workshops: 'Kurse & Workshops', Essen: 'Essen & Trinken', Sport: 'Sport & Bewegung' };
// feinere Themen der Agenda, die es in den Kategorien nicht gibt
const FEIN = {
  Philosophie: /filosof|philosoph|\bethiek|\bethics|levensbeschouw/i,
  'Technik & Gesellschaft': /technolog|\bai\b|artificial intelligence|kunstmatige intelligentie|digita|cyber|software|coding|coderdojo|robot|hacker|open.?source|privacy/i,
  'Vorträge & Diskussionen': /\blezing|\blecture|\btalks?\b|debat|panelgesprek|\bpanel\b|voordracht|boekvoorstelling|in gesprek/i,
  Schauspiel: /toneel|theatervoorstelling/i,
  Spiele: /board ?game|bordspel|gezelschapsspel|game night|spelletjes|pub ?quiz|dungeons/i,
  'Comedy & Kabarett': /comedy|cabaret|stand-?up|\bimprov/i,
  'Tanz & Party': /\bparty\b|\bfuif|\brave\b|techno|\bdjs?\b|clubbing|salsa|bachata|kizomba|dansfeest|\w*punkfeest|silent disco/i,
  'Märkte & Feste': /markt\b|market\b|festival|braderie|\bbeurs\b|kermis/i,
  'Führungen & Ausflüge': /rondleiding|wandeling|guided (tour|walk)|walking tour|stadswandel/i,
  'Familie & Kinder': /kinder|\bkids\b|family|gezin|familie|peuter|kleuter/i,
};
const MONATE = { jan: 1, feb: 2, maa: 3, mrt: 3, apr: 4, mei: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, nov: 11, dec: 12 };
// Geschäftstermine, Schulungen, Verkäufe: bekommen kein Thema und stehen damit nur unter „Alle“
const GESCHAEFTLICH = /networking|netwerk|b2b|webinar|lunch ?& ?learn|industry day|recruit|job ?fair|jobbeurs|vacature|investor|startup|start-up|business|leadership|summit|sample sale|stock sale|opleiding|certificat|\btraining\b|infosessie|info ?session|seminarie|congres|beurs voor|sales|marketing|vastgoed|real estate|crypto|forex|trading|mlm|mindset coach/i;

module.exports = ({ DAY, berlinParts, berlinToUtc, tagMusic }) => {
  // rubrik: Unterkategorien der Quelle, zählen nur für die feineren Themen
  // fest: Kategorien der Quelle · erlaubt: was per Stichwort dazukommen darf (null = alles) · sonst: wenn nichts passt
  function themen(ev, { fest = [], erlaubt = null, sonst = [], text = '', rubrik = '' } = {}) {
    const hay = `${ev.title} ${text}`;
    const kat = new Set(fest);
    for (const [k, re] of Object.entries(KATEGORIEN)) if ((!erlaubt || erlaubt.includes(k)) && re.test(hay)) kat.add(k);
    if (!kat.size) sonst.forEach((k) => kat.add(k));
    ev.topics = [...new Set([...kat].map((k) => ZU_THEMA[k]).filter((t) => t !== ZU_THEMA.Musik))];
    for (const [t, re] of Object.entries(FEIN)) if (re.test(`${ev.title} ${rubrik}`) && !ev.topics.includes(t)) ev.topics.push(t);
    if (kat.has('Musik')) tagMusic(ev);
    return ev;
  }
  // Datum ohne Jahr: Termine liegen in der Zukunft
  function jahr(mo, d) {
    const n = berlinParts(Date.now());
    return Date.UTC(n.y, mo - 1, d) < Date.UTC(n.y, n.mo - 1, n.d) - 60 * DAY ? n.y + 1 : n.y;
  }
  // "wo 25 nov", "vr 20 nov - za 21 nov", "29 dec 2026 - 2 jan 2027"
  function zeitraum(s) {
    const t = [...s.matchAll(/(\d{1,2})\s+([a-z]{3})[a-z]*\.?(?:\s+(20\d\d))?/gi)].map((m) => ({ d: +m[1], mo: MONATE[m[2].toLowerCase()], y: +m[3] || null })).filter((x) => x.mo);
    if (!t.length) return null;
    const a = t[0], b = t[t.length - 1], ay = a.y || (b.y ? b.y - (b.mo < a.mo ? 1 : 0) : jahr(a.mo, a.d));
    return { start: berlinToUtc(ay, a.mo, a.d), end: t.length > 1 ? berlinToUtc(b.y || (b.mo < a.mo ? ay + 1 : ay), b.mo, b.d, 23, 59) : null };
  }
  const ortszeit = (tag, zeit) => { const [y, mo, d] = tag.split('-').map(Number), [h, mi] = (zeit || '0:0').split(':').map(Number); return berlinToUtc(y, mo, d, h || 0, mi || 0); };
  const ymd = (ts) => { const p = berlinParts(ts); return `${p.y}-${String(p.mo).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`; };
  const draussen = (ev, win) => (ev.end || ev.start + (ev.allDay ? DAY - 1 : 3 * 3600000)) < win.start || ev.start > win.end;
  return { themen, jahr, zeitraum, ortszeit, ymd, draussen };
};
module.exports.MONATE = MONATE;
module.exports.GESCHAEFTLICH = GESCHAEFTLICH;
