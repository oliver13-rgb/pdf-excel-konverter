// Portfolio "Ersetzt" – nur die Antworten zu den Punkten der Arbeitsblaetter, einfache Sprache.
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Footer, PageNumber, LevelFormat,
} = require('docx');

const OUT = process.argv[2] || path.join(__dirname, 'Dokumentation_Ersetzt.docx');
const FONT = 'Times New Roman';
const LINE = 360; // 1,5-zeilig
const CM = 567;

const runs = (t) => {
  const out = []; const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g; let last = 0, m;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(new TextRun(t.slice(last, m.index)));
    const s = m[0];
    out.push(s.startsWith('**') ? new TextRun({ text: s.slice(2, -2), bold: true }) : new TextRun({ text: s.slice(1, -1), italics: true }));
    last = m.index + s.length;
  }
  if (last < t.length) out.push(new TextRun(t.slice(last)));
  return out;
};
const p = (t) => new Paragraph({ children: runs(t), alignment: AlignmentType.JUSTIFIED });
const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const li = (t) => new Paragraph({ children: runs(t), numbering: { reference: 'bullets', level: 0 }, alignment: AlignmentType.JUSTIFIED });
// "Stichwort: Antwort" als eigener Absatz
const kv = (k, v) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, children: [new TextRun({ text: k + ': ', bold: true }), ...runs(v)] });

const body = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: 'Ersetzt', bold: true, size: 36 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 360 }, children: [new TextRun({ text: 'Portfolio Medienprojekt – Name: ____________________', size: 22 })] }),

  h1('Vorgehensweise'),
  p('Ich habe mich für **e) Identität** entschieden, ähnlich wie bei Annegret Soltau, und das mit **a) einer Szene aus dem Alltag** gemischt. Die Szene kennt fast jeder: Man sitzt abends im dunklen Zimmer und schaut nur noch aufs Handy. Mich interessiert die Frage, wie viel von mir selbst noch übrig bleibt, wenn das Handy immer mehr übernimmt.'),

  h1('1. Ideenfindung'),
  p('Als wir uns die Künstler angeschaut haben, ist mir vor allem Annegret Soltau im Kopf geblieben. Sie zerreißt Fotos von sich selbst und näht sie mit Faden wieder zusammen. Ich fand das am Anfang komisch, aber auch stark, weil man sofort merkt, dass mit der Person etwas nicht stimmt. Deshalb wollte ich auf jeden Fall etwas mit dem Thema Identität machen.'),
  p('Dann habe ich mich gefragt, was mich selbst gerade am meisten beschäftigt oder verändert. Zuerst dachte ich an meinen Alltag, weil viele Tage bei mir fast gleich ablaufen: Schule, nach Hause, Hausaufgaben, schlafen. Ich hatte die Idee, ein Porträt aus mehreren gleichen Streifen zu machen, so als würde sich derselbe Tag immer wiederholen. Als ich das skizziert habe, habe ich aber gemerkt, dass man das nur versteht, wenn man es dazuschreibt, zum Beispiel mit Wochentagen. Das war mir zu viel Erklärung.'),
  p('Als ich weiter über meinen Alltag nachgedacht habe, ist mir aufgefallen, dass das, was fast jeden Tag gleich bleibt, eigentlich das Handy ist. Morgens schaue ich als Erstes darauf und abends als Letztes. Oft liege ich im dunklen Zimmer, und das einzige Licht kommt vom Bildschirm. Da habe ich gemerkt, dass das eigentlich das Spannendere ist: nicht, dass die Tage gleich sind, sondern dass ich viel Zeit in einer Welt verbringe, die gar nicht echt ist.'),
  p('Dann habe ich überlegt, wie man das in einem Gesicht zeigen kann. Mit dem Handy sehe ich Bilder und Videos, ich höre Musik und Sprachnachrichten, und ich rede über Sprachnachrichten mit anderen. Das Handy übernimmt also genau das, wofür eigentlich die Augen, die Ohren und der Mund da sind. Dabei musste ich an die drei Affen denken, die nichts sehen, nichts hören und nichts sagen. So kam ich auf die Idee, diese drei Stellen in meinem Gesicht durch Screenshots vom Handy zu ersetzen.'),
  p('Hier passte dann auch die Technik von Annegret Soltau: Wenn ich die Screenshots mit rotem Faden einnähe, sieht man, dass sie nicht zu mir gehören, sondern eingesetzt wurden. Weil das Handylicht in meinem Alltag so wichtig ist, wollte ich mich auch im Dunkeln fotografieren, nur vom Bildschirm beleuchtet und mit Kapuze, so wie ich abends oft wirklich dasitze.'),
  p('Bei der Inszenierung kommt es bei mir vor allem auf das **Licht** (nur das Handy), den **Ort** (dunkles Zimmer), die **Kleidung** (Kapuze) und den **Ausschnitt** (Gesicht nah) an.'),

  h1('2. Realisation'),
  h2('Was brauche ich?'),
  li('ein dunkles Zimmer'),
  li('einen dunklen Hoodie mit Kapuze'),
  li('mein Handy als einzige Lichtquelle'),
  li('ein zweites Handy oder eine Kamera mit Selbstauslöser'),
  li('Screenshots von Social Media (Likes, Beauty-Filter, Lautstärke-Anzeige, Sprachnachricht)'),
  li('Ausdrucke: einmal DIN A3 und dreimal 10 × 15 cm'),
  li('roten Faden, Nadel, Schere'),
  li('schwarzen Fotokarton für die Ausstellung'),
  h2('Lässt das Bild Interpretationsfreiheit?'),
  p('Ja. Man sieht nicht genau, wer die Person ist, weil die Kapuze viel verdeckt. Dadurch kann sich jeder selbst darin wiederfinden. Was die einzelnen Screenshots genau bedeuten, kann jeder ein bisschen anders deuten.'),
  h2('Ist die Bildgestaltung spannend?'),
  p('Ja, weil das dunkle, ruhige Foto einen starken Gegensatz zu den bunten, grellen Screenshots bildet. Außerdem fallen die roten Nähte sofort auf und man fragt sich, was mit dem Gesicht passiert ist.'),
  h2('Ist die Idee umsetzbar?'),
  p('Ja. Ich brauche keinen besonderen Ort und keine teuren Sachen. Schwierig war nur, dass das Handylicht sehr schwach ist und die Fotos deshalb schnell dunkel und unscharf wurden. Ich musste mehrere Fotos machen, bis es geklappt hat.'),

  h1('3. Spannung erhöhen'),
  p('Die Spannung entsteht durch den starken Hell-Dunkel-Kontrast und durch die gerissenen Ränder der Screenshots. Dazu kommen Risse, die durch das Gesicht laufen. Mit jedem ersetzten Körperteil werden die Risse größer.'),
  p('Am meisten Spannung bringt aber die **Serie**: Man sieht Schritt für Schritt, wie das Handy immer mehr von mir übernimmt.'),

  h1('4. Planung'),
  p('Ich fotografiere bei mir zu Hause in meinem Zimmer, abends mit ausgeschaltetem Licht. Ich setze die Kapuze auf, halte das Handy in der Hand und lasse mich nur vom Bildschirm anleuchten.'),
  p('Danach suche ich die besten Fotos aus und bearbeite sie am Computer. Ich setze die Screenshots in die Augen, das Ohr und den Mund ein und drucke die Bilder aus. Zum Schluss ziehe ich die roten Fäden von Hand nach, an den Nähten und vom Gesicht bis zum Handy.'),

  h1('5. und 6. Erste Ergebnisse und Ideenaustausch'),
  p('Mein erstes Ergebnis war **ein einzelnes Bild**, auf dem Augen, Ohr und Mund schon alle ersetzt sind. Dieses Bild habe ich in DIN A3 ausgedruckt.'),
  p('Beim Ideenaustausch und in der Zwischenbesprechung hat Frau Schott gesagt, dass ihr das **zu wenig** ist und man das Bild **nicht ganz versteht**. Sie hat mir vorgeschlagen, **eine Serie** daraus zu machen.'),
  p('Ich habe gemerkt, dass man beim Einzelbild nur das Ende sieht, aber nicht, wie es dazu kommt. Deshalb habe ich eine Serie aus **vier Bildern** gemacht:'),
  li('**Stufe 1:** Ich im Dunkeln mit Handy, noch ganz normal.'),
  li('**Stufe 2:** Die Augen sind ersetzt.'),
  li('**Stufe 3:** Augen und Ohr sind ersetzt.'),
  li('**Stufe 4:** Augen, Ohr und Mund sind ersetzt. Das ist das A3-Bild.'),
  p('Zuerst verändert sich, was ich sehe, dann, was ich höre, und zum Schluss, wie ich spreche.'),
  p('Weil das A3-Bild schon gedruckt war, sind die ersten drei Stufen klein (10 × 15 cm) und nur die letzte ist groß. Das passt gut, weil das letzte Bild so wie ein Höhepunkt wirkt.'),
  p('Außerdem habe ich im Laufe der Arbeit ein paar Sachen geändert:'),
  li('**Loch auf der Wange:** Ein Loch auf der Wange habe ich weggemacht, weil es keinen Sinn hatte.'),
  li('**Rechtes Auge:** Statt einem Naturbild ist dort jetzt ein Beauty-Filter, weil das besser zum Thema passt.'),
  li('**Fäden zum Handy:** Zuerst hatte ich dicke, digitale Fäden zum Handy. Die wirkten zu technisch und haben das Bild überladen. Deshalb habe ich sie entfernt und stattdessen dünne rote Fäden von Hand gezogen, die von Augen, Ohr und Mund zum Handy führen. So sieht man, dass das Handy mit meinen Sinnen verbunden ist und mich wie eine Marionette steuert.'),

  h1('Präsentation'),
  p('Die vier Bilder hängen **nebeneinander in einer Reihe**: klein, klein, klein, groß. Alle sind auf **schwarzen Karton** aufgeklebt, weil das zum dunklen Zimmer auf den Fotos passt.'),
  p('Daneben hängt ein kleines Schild mit dem Titel **„Ersetzt“**. Ein roter Pfeil unter der Reihe zeigt von Stufe 1 bis Stufe 4, mit dem Satz: *„je mehr das Handy übernimmt, desto weniger bleibt vom Menschen“*.'),

  h1('Was wird dargestellt?'),
  kv('Thema', 'Leben in einer nicht realen Welt. Ich möchte zeigen, wie das Handy langsam meine Sinne ersetzt.'),
  kv('Stimmung', 'Die Stimmung soll dunkel, einsam und ein bisschen unheimlich sein. Eine perfekte Inszenierung war mir nicht wichtig. Im Gegenteil, die Brüche sollen sichtbar sein: die gerissenen Ränder, die Risse im Gesicht und die roten Nähte. Sie zeigen, dass etwas nicht stimmt und dass die Teile nicht zu mir gehören.'),
  kv('Mimik und Gestik', 'Mein Gesicht ist ruhig und ohne Ausdruck. Ich schaue nur auf das Handy und nicht zum Betrachter. Ich wirke abwesend.'),
  kv('Kleidung', 'Ein dunkler Hoodie mit Kapuze. Die Kapuze schirmt mich von der Umgebung ab.'),
  kv('Requisiten', 'Das Handy ist das wichtigste Requisit, weil es gleichzeitig die einzige Lichtquelle ist. Die roten Fäden verbinden es mit meinen Sinnen.'),
  kv('Ort', 'Ein dunkles Zimmer, von dem man fast nichts sieht. So gibt es keine Ablenkung.'),
  kv('Aussage', 'Je mehr Zeit man am Handy verbringt, desto weniger bleibt vom echten Menschen übrig. Die Nähte halten mich zwar noch zusammen, aber ich bin schon kaputt und geflickt.'),
  kv('Bezüge', 'Social Media, Annegret Soltau (zerrissene und genähte Fotos) und die drei Affen (nichts sehen, nichts hören, nichts sagen). Bei mir sind Augen, Ohr und Mund aber nicht zugehalten, sondern durch das Handy ersetzt.'),

  h1('Gestaltungskriterien'),
  kv('Bildkomposition', 'Mein Gesicht ist leicht rechts von der Mitte, die Kapuze rahmt es ein. Das Handy ist unten links. Dadurch entsteht eine Diagonale vom Handy zum Gesicht, die durch die roten Fäden verstärkt wird. Die Risse bilden eine Horizontale in Augenhöhe. Augen und Mund bilden ein Dreieck, das den Blick im Gesicht hält.'),
  kv('Bildraum', 'Im Vordergrund ist die Hand mit dem Handy, im Mittelgrund bin ich mit der Kapuze. Der Hintergrund ist komplett schwarz, man erkennt keinen Raum.'),
  kv('Bildausschnitt', 'Kopf, Schultern und Handy sind zu sehen. Der Rest vom Körper ist abgeschnitten, damit das Gesicht im Mittelpunkt steht.'),
  kv('Kameraperspektive', 'Ungefähr auf Augenhöhe, dadurch ist man sehr nah an der Person dran.'),
  kv('Einstellungsgröße', 'Halbnah bis nah.'),
  kv('Belichtung', 'Low-Key mit starkem Hell-Dunkel-Kontrast. Das Licht kommt von unten links vom Handy. Nur mein Gesicht wird vom Handy angeleuchtet, alles andere ist dunkel und im Schatten.'),
  kv('Farbigkeit', 'Das Foto ist kühl und eher bläulich, wie Bildschirmlicht. Die Screenshots sind dagegen bunt und grell. Der rote Faden ist die einzige warme Farbe und fällt deshalb sofort auf.'),
  kv('Schärfe', 'Das Gesicht ist scharf, der Hintergrund verschwindet im Dunkeln.'),

  h1('Möglichkeiten der Inszenierung'),
  kv('Inszenierte Person', 'Ich sitze ruhig und leicht nach vorne gebeugt. Ich schaue nach unten aufs Handy, ohne Gesichtsausdruck, mit Kapuze.'),
  kv('Inszenierung der Umgebung', 'Ein dunkles Zimmer, das Handy und die Kapuze.'),
  kv('Art der Inszenierung', 'Nicht perfekt. Die Brüche sind gewollt, nämlich bei den gerissenen Rändern, den Rissen im Gesicht und den Nähten.'),
  kv('Inhaltliche Bezüge', 'Social Media, die heutige Zeit und Annegret Soltau.'),

  h1('Technische Möglichkeiten'),
  kv('Bildbearbeitung', 'Ja. Ich habe das Foto gespiegelt, weil Selfies seitenverkehrt sind. Außerdem habe ich es aufgehellt, weil es durch das schwache Handylicht sehr dunkel war, und es etwas kühler gemacht, damit es nach Bildschirmlicht aussieht. Die Screenshots habe ich am Computer eingesetzt, um vorher auszuprobieren, wo sie am besten passen. Beim ersten Bild der Serie habe ich nur wenig bearbeitet, weil es sonst unecht aussah. Das erste Bild soll ja der echte Mensch sein.'),
  kv('Besonderheiten der Kamera', 'Ich habe mit dem Handy fotografiert. Im Dunkeln werden die Fotos schnell verrauscht und unscharf, deshalb musste ich viele Fotos machen.'),
  kv('Position des Fotografen', 'Fester Standpunkt: Das Handy war hingestellt und ich habe mit Selbstauslöser fotografiert, damit die Bilder der Serie möglichst gleich aussehen.'),
];

const doc = new Document({
  background: { color: 'FFFFFF' },
  styles: {
    default: { document: { run: { font: FONT, size: 24, color: '000000' }, paragraph: { spacing: { line: LINE, after: 120 } } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 28, bold: true, color: '000000' }, paragraph: { spacing: { before: 360, after: 120, line: LINE }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 24, bold: true, color: '000000' }, paragraph: { spacing: { before: 200, after: 60, line: LINE }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 567, hanging: 340 } } } }] }] },
  sections: [{
    properties: { page: { margin: { top: 2.5 * CM, bottom: 2 * CM, left: 2.5 * CM, right: 3.5 * CM, footer: 1 * CM } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 22 })] })] }) },
    children: body,
  }],
});

Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT, b); console.log('geschrieben:', OUT); });
