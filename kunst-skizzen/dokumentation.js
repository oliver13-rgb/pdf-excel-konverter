// Erzeugt die Portfolio-Dokumentation "Ersetzt" als Word-Datei.
// Bilder mit Gesicht liegen nur lokal (entwurf/), deshalb bleibt die .docx ausserhalb von git.
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, HeadingLevel,
  Footer, PageNumber, PageBreak, TableOfContents, LevelFormat, Table, TableRow,
  TableCell, WidthType, BorderStyle, ShadingType, LineRuleType, TabStopType, TabStopPosition,
} = require('docx');

const D = __dirname;
const IMG = process.argv[2] || path.join(D, 'doku-bilder');
const TOC = fs.existsSync(path.join(IMG, 'toc.json')) ? JSON.parse(fs.readFileSync(path.join(IMG, 'toc.json'))) : {};
const HEADS = [];
const OUT = process.argv[3] || path.join(D, 'Dokumentation_Medienprojekt_Ersetzt.docx');

const FONT = 'Times New Roman';
const LINE = 360;            // 1,5-zeilig
const CM = 567;              // 1 cm in DXA
const TEXTW = 21 * CM - 2 * 2.5 * CM - 1 * CM; // A4 minus Rand links 3 / rechts 2,5 (siehe unten)

// ---------- Bausteine ----------
const runs = (t) => {
  // **fett** und *kursiv* im Fliesstext
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(new TextRun(t.slice(last, m.index)));
    const s = m[0];
    if (s.startsWith('**')) out.push(new TextRun({ text: s.slice(2, -2), bold: true }));
    else out.push(new TextRun({ text: s.slice(1, -1), italics: true }));
    last = m.index + s.length;
  }
  if (last < t.length) out.push(new TextRun(t.slice(last)));
  return out;
};
const p = (t, o = {}) => new Paragraph({ children: runs(t), alignment: AlignmentType.JUSTIFIED, ...o });
const h1 = (t) => (HEADS.push([1, t]), new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] }));
const h2 = (t) => (HEADS.push([2, t]), new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] }));
const li = (t) => new Paragraph({ children: runs(t), numbering: { reference: 'bullets', level: 0 }, alignment: AlignmentType.JUSTIFIED });
const br = () => new Paragraph({ children: [new PageBreak()] });

const NUR_TEXT = process.env.NUR_TEXT === '1';
function img(file, widthCm, caption) {
  if (NUR_TEXT) return [];
  const f = path.join(IMG, file);
  if (!fs.existsSync(f)) return [p(`[Bild fehlt: ${file}]`)];
  const { w, h } = JSON.parse(fs.readFileSync(f + '.json'));
  const wpx = widthCm * 37.8;
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60, line: 240, lineRule: LineRuleType.AUTO },
      children: [new ImageRun({ type: 'jpg', data: fs.readFileSync(f), transformation: { width: wpx, height: wpx * h / w } })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: 240, line: 240 },
      children: [new TextRun({ text: caption, italics: true, size: 20 })],
    }),
  ];
}

// zwei Bilder nebeneinander (randlose Tabelle)
function imgPair(a, b, wCm, capA, capB) {
  if (NUR_TEXT) return [];
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const borders = { top: none, bottom: none, left: none, right: none };
  const half = Math.floor(TEXTW / 2);
  const cell = (file, cap) => new TableCell({ borders, width: { size: half, type: WidthType.DXA }, children: img(file, wCm, cap) });
  return [new Table({
    width: { size: half * 2, type: WidthType.DXA }, columnWidths: [half, half],
    rows: [new TableRow({ children: [cell(a, capA), cell(b, capB)] })],
  })];
}

function table(rows, widths) {
  const b = { style: BorderStyle.SINGLE, size: 4, color: '999999' };
  const borders = { top: b, bottom: b, left: b, right: b };
  return new Table({
    width: { size: widths.reduce((s, x) => s + x, 0), type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, i) => new TableRow({
      tableHeader: i === 0,
      children: r.map((c, j) => new TableCell({
        borders, width: { size: widths[j], type: WidthType.DXA },
        margins: { top: 60, bottom: 60, left: 100, right: 100 },
        shading: i === 0 ? { fill: 'E7E6E6', type: ShadingType.CLEAR, color: 'auto' } : undefined,
        children: [new Paragraph({ spacing: { line: 276, after: 0 }, children: i === 0 ? [new TextRun({ text: c, bold: true })] : runs(c) })],
      })),
    })),
  });
}

// ---------- Deckblatt ----------
const center = (t, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: t, ...o })] });
const cover = [
  center('Sophie-Barat-Schule', { size: 26 }),
  center('Kunst – Kurs Schott – S1 (Abitur 2028)', { size: 24 }),
  new Paragraph({ spacing: { before: 1800 } }),
  center('Medienprojekt „Porträt – Inszenierte Fotografie“', { size: 28 }),
  center('Portfolio / Dokumentation', { size: 24 }),
  new Paragraph({ spacing: { before: 600 } }),
  center('ERSETZT', { size: 56, bold: true }),
  center('Eine vierteilige Fotoserie über das Leben in einer nicht realen Welt', { size: 26, italics: true }),
  new Paragraph({ spacing: { before: 2400 } }),
  ...['Name: ______________________________', 'Lehrerin: Frau Schott', 'Abgabe: Freitag, 11.12.2026', 'Schuljahr 2026/27'].map(
    (t) => new Paragraph({ indent: { left: 4 * CM }, spacing: { after: 120 }, children: [new TextRun({ text: t, size: 24 })] }),
  ),
];

// ---------- Inhalt ----------
const body = [
  h1('1 Aufgabenstellung und Strategie'),
  p('Im Medienprojekt sollten wir ein inszeniertes fotografisches Porträt entwickeln. Inszenierte Fotografie bedeutet, dass das Bild nicht zufällig entsteht, sondern dass Person, Raum, Licht, Kleidung, Requisiten und Bildausschnitt bewusst geplant und gestellt werden. Ziel ist ein Bild, das mehr zeigt als nur das Aussehen einer Person und beim Betrachter eine Spannung oder Frage erzeugt.'),
  p('Aus den vorgegebenen Strategien habe ich mich vor allem für **e) Identität** entschieden und diese mit **a) einer Alltagssituation** verbunden. Die Alltagssituation ist eine, die fast jeder kennt: Man sitzt abends im dunklen Zimmer, nur das Handy leuchtet, und man scrollt. Die Frage nach der Identität lautet: Wie viel von mir ist eigentlich noch ich, wenn ich die Welt fast nur noch durch den Bildschirm sehe, höre und darüber spreche?'),
  p('Mein Thema lautet deshalb: **„Leben in einer nicht realen Welt“**. Der Titel der fertigen Arbeit ist **„Ersetzt“**.'),

  h1('2 Künstlerische Bezüge'),
  p('Für die Ideenfindung haben wir eine Übersicht mit Künstlerinnen und Künstlern der inszenierten Fotografie bekommen. Für meine Arbeit waren vor allem diese wichtig:'),
  li('**Annegret Soltau** – Sie zerreißt Fotografien von sich selbst und ihrer Familie und näht die Teile mit Faden wieder zusammen. Die Nähte bleiben sichtbar. Von ihr habe ich die Technik übernommen: Fotos zerschneiden bzw. zerreißen und mit rotem Faden vernähen. Bei ihr geht es um Identität und Verletzung, das passt zu meinem Thema.'),
  li('**Cindy Sherman** – Sie inszeniert sich selbst in verschiedenen Rollen. Daran hat mich interessiert, dass ein Selbstporträt nicht „ich so wie ich bin“ zeigen muss, sondern eine Rolle oder einen Zustand.'),
  li('**Gregory Crewdson** – Seine Bilder sind wie Filmszenen aufgebaut, mit sehr gezieltem, oft künstlichem Licht in alltäglichen Räumen. Das hat mich bei der Lichtführung beeinflusst: eine einzige, gezielte Lichtquelle in einem dunklen Alltagsraum.'),
  li('**Martin Liebscher** – Er inszeniert sich selbst oft mehrfach im selben Bild. Das hat mich auf den Gedanken gebracht, mich in mehreren Stufen zu zeigen, was später zur Serie wurde.'),
  p('Außerdem gibt es einen Bezug zu dem bekannten Motiv der **drei Affen** („nichts sehen, nichts hören, nichts sagen“). In meiner Arbeit sind Augen, Ohr und Mund nicht zugehalten, sondern durch das Handy ersetzt: Ich sehe, höre und spreche zwar noch, aber nur noch das, was der Bildschirm mir vorgibt.'),

  h1('3 Ideenfindung'),
  p('Am Anfang hatte ich zwei Grundideen, zu denen ich jeweils zwei Lösungsvorschläge skizziert habe.'),
  h2('3.1 Idee 1: Der eintönige Alltag'),
  p('**Skizze 1A:** Ein Porträt, das aus mehreren gleichen Bildstreifen zusammengenäht ist, die immer wieder dieselbe Situation zeigen. Ursprünglich standen Wochentage unter den Streifen. Bei der Besprechung habe ich gemerkt, dass diese Beschriftungen zu viel erklären und den Betrachter eher ablenken. Es war auch nicht klar, warum gerade ein bestimmter Tag hervorgehoben sein sollte.'),
  p('**Skizze 1B:** Eine Variante, bei der die Wiederholung nicht durch Beschriftung, sondern nur durch gleiche Posen gezeigt wird.'),
  h2('3.2 Idee 2: Das Handy und die nicht reale Welt'),
  p('**Skizze 2A „Zusammengenähtes Ich“:** Ein Selbstporträt im dunklen Raum, nur vom Handy beleuchtet. Augen, Ohr und Mund werden durch Ausschnitte aus Handy-Screenshots ersetzt und mit rotem Faden eingenäht.'),
  p('**Skizze 2B:** Eine Variante, bei der das Gesicht vom Bildschirmlicht „aufgelöst“ wird.'),
  ...imgPair('skizze-1A.jpg', 'skizze-2A.jpg', 6.5, 'Abb. 1: Skizze 1A', 'Abb. 2: Skizze 2A'),
  h2('3.3 Entscheidung'),
  p('Ich habe mich für **Idee 2A** entschieden. Der Grund ist, dass sie am direktesten zeigt, worum es mir geht, und gleichzeitig die Technik von Annegret Soltau sinnvoll einsetzt: Die Naht zeigt, dass hier etwas Fremdes in mein Gesicht eingesetzt wurde. Außerdem ist das Thema Handy für meine Generation sehr nah am eigenen Alltag. Idee 1A war mir am Ende zu erklärend, weil die Bedeutung vor allem über Text funktioniert hätte.'),

  h1('4 Planung und Realisation'),
  h2('4.1 Material und Vorbereitung'),
  li('dunkles Zimmer (Licht aus, Rollladen unten)'),
  li('dunkler Hoodie mit Kapuze'),
  li('Smartphone als einzige Lichtquelle (Display hell eingestellt)'),
  li('zweites Handy bzw. Kamera mit Selbstauslöser, abgelegt oder auf Stativ'),
  li('Screenshots bzw. Bildschirmausschnitte von Social-Media-Oberflächen'),
  li('Ausdrucke: ein Abzug in DIN A3, drei Abzüge in 10 × 15 cm'),
  li('roter Faden, Nadel, Schere, Cutter'),
  li('schwarzer Fotokarton zum Aufziehen'),
  h2('4.2 Fotografieren'),
  p('Ich habe mehrere Fotos von mir im dunklen Zimmer mit Kapuze gemacht. Das Handy hielt ich in der Hand, sodass das Display mein Gesicht von unten beleuchtet. Ich habe mehrere Durchgänge gemacht, weil das Licht vom Display sehr schwach ist und die Bilder schnell verrauscht oder unscharf wurden. Für die Serie brauchte ich mehrere Fotos mit möglichst gleicher Haltung und gleichem Ausschnitt, damit man die Bilder gut vergleichen kann.'),
  h2('4.3 Die Ausschnitte (Screenshots)'),
  p('Die Ausschnitte, die in das Gesicht eingesetzt werden, sollten realistisch aussehen, also wie echte Bildschirmfotos. Ich habe dafür Oberflächen verwendet, die man aus sozialen Netzwerken kennt. Am Ende habe ich mich für folgende Teile entschieden:'),
  ...[table([
    ['Körperteil', 'Ausschnitt', 'Bedeutung'],
    ['Linkes Auge', 'Social-Media-Symbole: Herz mit 1,2 Mio. Likes, Kommentare, Reposts, Teilen, Speichern, rote Benachrichtigung „99+“', 'So sehen mich die anderen: Ich werde nur noch als Zahl, als Likes und Reaktionen wahrgenommen.'],
    ['Rechtes Auge', 'Beauty-Filter-Oberfläche mit gefiltertem Selfie („Glow – Haut glätten 100 %“)', 'So sehe ich mich selbst: nicht mehr echt, sondern geglättet und gefiltert.'],
    ['Ohr', 'Lautstärke-Anzeige mit Kopfhörer und der Warnung „Hohe Lautstärke über längere Zeit kann dein Gehör schädigen“', 'Ich höre nur noch, was aus dem Handy kommt, und das immer lauter. Die echte Umgebung wird ausgeblendet.'],
    ['Mund', 'Sprachaufnahme: Mikrofon-Knopf, Tonspur, „0:27“, „Zum Abbrechen wischen“', 'Ich spreche nicht mehr direkt mit Menschen, sondern über Sprachnachrichten in das Handy.'],
  ], [1800, 3300, 3405])],
  new Paragraph({ spacing: { after: 120 } }),
  ...img('ausschnitte.jpg', 13, 'Abb. 3: Übersicht über erste Ausschnitt-Ideen (u. a. Feed, Chat, Sprachnachrichten)'),
  h2('4.4 Bearbeitung und Zusammensetzen'),
  p('Bevor ich die Bilder ausgedruckt habe, habe ich sie digital bearbeitet und am Computer Entwürfe erstellt. So konnte ich ausprobieren, wo die Ausschnitte genau sitzen sollen, bevor ich in das echte Foto schneide. Folgende Schritte habe ich gemacht:'),
  li('**Spiegeln:** Das Selfie war seitenverkehrt, deshalb wurde es gespiegelt.'),
  li('**Aufhellen und Entrauschen:** Durch das schwache Handylicht war das Foto sehr dunkel und verrauscht. Ich habe es aufgehellt und das Rauschen etwas verringert. Beim Gesicht habe ich darauf geachtet, nicht zu stark zu glätten, weil es sonst wachsartig und unecht aussah.'),
  li('**Kühle Farbstimmung:** Das Bild bekam einen leicht bläulichen Farbton, weil Bildschirmlicht kalt wirkt. So stehen die bunten Ausschnitte stärker im Kontrast dazu.'),
  li('**Gerissene Ränder:** Die Ausschnitte haben unregelmäßige, eingerissene Kanten, damit sie wie eingesetzt und nicht wie aufgeklebt wirken.'),
  li('**Risse und Nähte:** Ausgehend von den ersetzten Stellen laufen Risse durch das Gesicht. Die roten Fäden halten die Teile zusammen.'),
  p('Die roten Fäden habe ich am Ende teilweise selbst von Hand gezeichnet bzw. genäht, damit die Arbeit nicht zu glatt und digital wirkt, sondern man die Handarbeit sieht.'),

  h1('5 Gestaltungsmittel'),
  table([
    ['Gestaltungsmittel', 'Umsetzung in meiner Arbeit'],
    ['Bildausschnitt', 'Halbnah bis nah: Kopf mit Kapuze und Schultern, Handy unten im Bild. Das Gesicht steht im Mittelpunkt.'],
    ['Perspektive', 'Ungefähr auf Augenhöhe, leicht von unten durch das Handylicht. Der Betrachter ist sehr nah an der Person.'],
    ['Komposition', 'Das Gesicht liegt zentral, die Kapuze rahmt es. Die Ausschnitte bilden ein Dreieck (Augen, Ohr, Mund), das den Blick durch das Gesicht führt.'],
    ['Bildraum', 'Der Raum ist komplett dunkel und nicht erkennbar. Dadurch gibt es keine Ablenkung und die Person wirkt isoliert.'],
    ['Licht', 'Eine einzige Lichtquelle: das Display. Starker Hell-Dunkel-Kontrast. Nur das Gesicht wird beleuchtet, alles andere verschwindet im Schwarz.'],
    ['Farbe', 'Kühles Blau-Grau im Foto gegen bunte, grelle Farben der Screenshots. Der rote Faden ist die einzige warme Signalfarbe.'],
    ['Schärfe', 'Das Gesicht ist scharf, der Hintergrund geht ins Schwarze über.'],
    ['Inszenierung', 'Kapuze, Dunkelheit und Handy sind bewusst gewählt. Die Person wirkt zurückgezogen und abgeschirmt.'],
    ['Brüche', 'Gerissene Ränder, Risse durch das Gesicht und sichtbare Nähte zeigen, dass hier etwas nicht stimmt.'],
  ], [2200, 6305]),

  h1('6 Entscheidungen und Veränderungen im Arbeitsprozess'),
  p('Während der Arbeit habe ich einige Dinge verändert, weil sie entweder keinen klaren Sinn hatten oder das Bild schwerer verständlich gemacht haben.'),
  li('**Loch am Wangenknochen entfernt:** In einem frühen Entwurf gab es eine zusätzliche aufgerissene Stelle auf der Wange. Ich habe mich gefragt, welchen Sinn sie hat, und konnte es nicht begründen. Deshalb habe ich sie entfernt.'),
  li('**Naturbild ersetzt:** Zuerst sollte im rechten Auge ein Naturbild sein, wie es auf der „For You“-Seite vorkommt. Das war aber nicht eindeutig, weil Natur eher positiv wirkt. Ich habe es durch den Beauty-Filter ersetzt. Jetzt zeigen die beiden Augen zwei Seiten: links, wie andere mich sehen (als Zahlen), rechts, wie ich mich selbst sehe (gefiltert).'),
  li('**Fäden zum Handy entfernt:** In einem Entwurf liefen Fäden vom Gesicht bis zum Handy, wie bei einer Marionette. Das wirkte zu überladen, deshalb habe ich sie herausgenommen und mich auf die Nähte im Gesicht konzentriert.'),
  li('**Risse mit Bedeutung:** Die Risse sind nicht zufällig, sondern werden mit jedem ersetzten Teil größer.'),
  ...imgPair('einzelbild-entwurf.jpg', 'einzelbild-hand.jpg', 6.5, 'Abb. 4: Digitaler Entwurf des Einzelbildes', 'Abb. 5: Einzelbild mit von Hand gezogenen Fäden'),

  h2('6.1 Vom Einzelbild zur Serie'),
  p('Ursprünglich war mein Projekt ein **einzelnes Bild**, auf dem Augen, Ohr und Mund bereits alle ersetzt sind. Dieses Bild hatte ich schon in DIN A3 ausgedruckt. Bei der Zwischenbesprechung meinte Frau Schott, dass das **zu wenig** sei und man das Bild **nicht ganz verstehe**. Sie hat vorgeschlagen, daraus **eine Serie** zu machen.'),
  p('Ich habe darüber nachgedacht, warum das Einzelbild nicht verständlich genug war: Man sieht nur das Endergebnis, aber nicht den Prozess. Man weiß nicht, wie die Person vorher aussah und dass das Handy nach und nach immer mehr übernimmt. Genau das ist aber meine Aussage. Eine Serie kann diesen **Verlauf** zeigen.'),
  p('Deshalb habe ich die Arbeit zu einer **vierteiligen Serie** erweitert:'),
  table([
    ['Stufe', 'Inhalt', 'Format'],
    ['1', 'Unverändertes Foto: Ich im Dunkeln mit Kapuze und Handy, noch ganz „ich“.', '10 × 15 cm'],
    ['2', 'Die Augen sind ersetzt (Social-Media-Symbole und Beauty-Filter). Ein erster Riss entsteht.', '10 × 15 cm'],
    ['3', 'Augen und Ohr sind ersetzt (Lautstärke-Anzeige). Ein zweiter Riss kommt dazu.', '10 × 15 cm'],
    ['4', 'Augen, Ohr und Mund sind ersetzt (Sprachaufnahme). Das Gesicht ist am stärksten zerrissen und vernäht.', 'DIN A3'],
  ], [1000, 5505, 2000]),
  new Paragraph({ spacing: { after: 120 } }),
  p('Die Reihenfolge Auge – Ohr – Mund ist bewusst gewählt: Zuerst verändert sich, was ich sehe, dann was ich höre und zuletzt, wie ich spreche. Am Ende bleibt kaum noch etwas Eigenes übrig.'),
  p('Ein praktisches Problem war, dass das A3-Bild schon gedruckt war und ich nur noch kleine Fotos drucken konnte. Ich habe daraus eine gestalterische Entscheidung gemacht: Die ersten drei Stufen sind klein, die letzte Stufe ist groß. So wird das Endergebnis betont, und der Größensprung wirkt wie ein Höhepunkt.'),
  p('Bei der ersten Stufe gab es noch ein Problem: Sie sah nach der Bearbeitung sehr unecht und überbelichtet aus, die Haut wirkte wachsartig. Ich habe sie deshalb deutlich vorsichtiger bearbeitet (weniger aufgehellt, weniger geglättet, natürlichere Farben). Das ist wichtig, weil Stufe 1 der „echte“ Mensch ist und am natürlichsten wirken muss.'),
  ...img('serie.jpg', 15, 'Abb. 6: Die vierteilige Serie „Ersetzt“ (Stufe 1 bis 4)'),

  h1('7 Präsentation und Ausstellung'),
  p('Für die Ausstellung werden die vier Bilder **nebeneinander in einer Reihe** gehängt: klein – klein – klein – groß. Alle Bilder werden auf **schwarzen Fotokarton** aufgezogen, mit etwa 2 cm Rand. Das Schwarz passt zum dunklen Raum auf den Fotos und lässt die Bilder wie aus der Dunkelheit auftauchen.'),
  p('Neben der Serie hängt ein kleines Schild mit dem Titel **„Ersetzt“**. Über bzw. unter der Reihe kann ein dünner roter Pfeil mit dem Satz *„je mehr das Handy übernimmt, desto weniger bleibt vom Menschen“* angebracht werden. Der rote Pfeil greift die Farbe des Fadens auf und führt das Auge von Stufe 1 zu Stufe 4.'),
  ...img('ausstellung.jpg', 15, 'Abb. 7: Planung der Präsentation an der Wand (maßstabsgetreues Modell)'),

  h1('8 Intention'),
  p('Mit meiner Arbeit möchte ich zeigen, wie das Handy langsam unsere Sinne übernimmt. Man merkt es selbst kaum, weil es schrittweise passiert: Zuerst schaut man nur kurz auf den Bildschirm, später sieht man sich selbst nur noch gefiltert und wird von anderen in Likes gemessen. Dann hört man nur noch über Kopfhörer und spricht über Sprachnachrichten statt direkt miteinander.'),
  p('Die roten Nähte zeigen, dass diese Teile nicht natürlich zu mir gehören, sondern eingesetzt wurden. Gleichzeitig halten die Nähte das Gesicht noch zusammen. Die Person ist also noch da, aber verletzt und zusammengeflickt. Der dunkle Raum und die Kapuze zeigen, dass man sich dabei von der echten Welt zurückzieht. Das einzige Licht, das noch ankommt, ist das Licht vom Bildschirm.'),
  p('Der Betrachter soll beim Anschauen der Serie merken, dass es um ihn selbst gehen könnte. Die Situation ist bewusst alltäglich gewählt, damit man sich darin wiedererkennt.'),

  h1('9 Reflexion'),
  p('Am Anfang hatte ich viele Ideen und habe gemerkt, dass weniger oft mehr ist. Mehrere Elemente, die ich zuerst gut fand (Wochentage bei Idee 1A, das Loch am Wangenknochen, das Naturbild, die Fäden zum Handy), habe ich wieder entfernt, weil ich ihren Sinn nicht klar begründen konnte. Ich habe gelernt, bei jedem Detail zu fragen: Warum ist das da, und was soll der Betrachter dabei denken?'),
  p('Die wichtigste Veränderung war der Schritt vom Einzelbild zur Serie. Zuerst war ich unsicher, weil das A3-Bild schon fertig gedruckt war. Im Nachhinein finde ich die Serie aber deutlich stärker, weil man jetzt den Prozess sieht und die Aussage ohne Erklärung verständlicher wird. Das Feedback von Frau Schott hat mir also sehr geholfen.'),
  p('Schwierig war die Technik: Das Handylicht ist sehr schwach, die Fotos waren dunkel und verrauscht, und bei der Bearbeitung kann das Gesicht schnell unecht aussehen. Hier musste ich mehrmals nachbessern. Gut gelungen finde ich die Wirkung von Licht und Farbe: Der kalte Bildschirmschein, das Schwarz und das Rot der Fäden passen gut zusammen.'),
  p('Wenn ich die Arbeit noch einmal machen würde, würde ich die Fotos für die Serie direkt in einer Sitzung mit Stativ aufnehmen, damit Haltung und Ausschnitt in allen vier Bildern genau gleich sind. Außerdem würde ich früher entscheiden, in welchen Formaten ich drucke.'),

  h1('10 Quellen und Hilfsmittel'),
  li('Arbeitsblätter „Medienprojekt – Thema: Porträt – Inszenierte Fotografie“ (Aufgabenstellung, Planung, Checkliste), Kurs Schott'),
  li('Übersicht über Künstlerinnen und Künstler der inszenierten Fotografie aus dem Unterricht (u. a. Annegret Soltau, Cindy Sherman, Gregory Crewdson, Martin Liebscher)'),
  li('Eigene Fotografien; Bildschirmausschnitte nachgestellt nach typischen Social-Media-Oberflächen'),
  li('Digitale Bildbearbeitung und Entwürfe am Computer (mit Unterstützung eines KI-Assistenten bei der Erstellung der digitalen Entwürfe und der Gliederung dieser Dokumentation)'),
];

const doc = new Document({
  background: { color: 'FFFFFF' }, // feste weisse Seitenfarbe, damit der Dunkelmodus sie nicht umfaerbt
  styles: {
    default: { document: { run: { font: FONT, size: 24, color: '000000' }, paragraph: { spacing: { line: LINE, after: 120 } } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 28, bold: true, color: '000000' }, paragraph: { spacing: { before: 360, after: 120, line: LINE }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 24, bold: true, color: '000000' }, paragraph: { spacing: { before: 240, after: 80, line: LINE }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 567, hanging: 340 } } } }] }] },
  sections: [
    { properties: { page: { margin: { top: 2.5 * CM, bottom: 2 * CM, left: 2.5 * CM, right: 2.5 * CM } } }, children: cover },
    {
      properties: { page: { margin: { top: 2.5 * CM, bottom: 2 * CM, left: 2.5 * CM, right: 3.5 * CM, footer: 1 * CM }, pageNumbers: { start: 1 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 22 })] })] }) },
      children: [
        new Paragraph({ children: [new TextRun({ text: 'Inhaltsverzeichnis', bold: true, size: 28 })], spacing: { after: 240 } }),
        ...HEADS.map(([l, t]) => new Paragraph({
          indent: { left: l === 2 ? 567 : 0 }, spacing: { after: l === 1 ? 60 : 0, before: l === 1 ? 120 : 0 },
          tabStops: [{ type: TabStopType.RIGHT, position: 8505, leader: 'dot' }],
          children: [new TextRun({ text: t, bold: l === 1 }), new TextRun({ text: '\t' + (TOC[t] || '') })],
        })),
        br(),
        ...body,
      ],
    },
  ],
});

Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT, b); console.log('geschrieben:', OUT); });
