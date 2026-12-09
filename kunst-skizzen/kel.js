// Klausurersatzleistung zum Fotoprojekt "Ersetzt" (max. 1,5 Seiten Text, 12 pt, 1,5-zeilig)
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, HeadingLevel, Footer, PageNumber,
  Table, TableRow, TableCell, WidthType, BorderStyle, LineRuleType,
} = require('docx');

const OUT = process.argv[2] || path.join(__dirname, 'Klausurersatzleistung_Ersetzt.docx');
const SKIZZE = process.argv[3] || path.join(__dirname, 'kompositionsskizze_crop.png');
const FONT = 'Times New Roman';
const CM = 567;
const TEXTW = 16 * CM; // A4 21 cm - 2 x 2,5 cm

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

// Kopfzeile wie auf dem Aufgabenblatt
const b = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const cell = (t, w, al) => new TableCell({
  borders: { top: b, bottom: b, left: b, right: b }, width: { size: w, type: WidthType.DXA },
  margins: { top: 40, bottom: 40, left: 100, right: 100 },
  children: [new Paragraph({ alignment: al, spacing: { line: 240, after: 0 }, children: [new TextRun({ text: t, size: 22 })] })],
});
const kopf = new Table({
  width: { size: TEXTW, type: WidthType.DXA }, columnWidths: [2900, 3972, 2200],
  rows: [new TableRow({ children: [
    cell('Name: ________________', 2900, AlignmentType.LEFT),
    cell('Klausurersatzleistung Kunst – Fotoprojekt „Ersetzt“', 3972, AlignmentType.CENTER),
    cell('Schott > S1 Abi 28', 2200, AlignmentType.RIGHT),
  ] })],
});

const body = [
  kopf,
  new Paragraph({ spacing: { after: 0 } }),

  h1('1. Ideenfindung'),
  p('Im Unterricht ist mir vor allem **Annegret Soltau** im Kopf geblieben. Sie zerreißt Selbstporträts und näht sie mit Faden wieder zusammen, sodass Brüche in ihrer Identität sichtbar werden. Deshalb wollte ich mich auch mit meiner eigenen Identität beschäftigen. Zuerst dachte ich an meinen eintönigen Alltag und skizzierte ein Porträt aus gleichen Bildstreifen. Ich merkte aber, dass man das nur mit zusätzlichem Text, z. B. Wochentagen, versteht.'),
  p('Als ich weiter über meinen Alltag nachdachte, fiel mir auf, dass eigentlich das Handy jeden Tag gleich bleibt. Abends sitze ich oft im dunklen Zimmer, und das einzige Licht kommt vom Bildschirm. Das Handy übernimmt dabei genau das, wofür Augen, Ohren und Mund da sind: Ich sehe Feeds, höre Musik und spreche über Sprachnachrichten. Dabei musste ich an die drei Affen denken („nichts sehen, nichts hören, nichts sagen“). So kam ich auf die Idee, diese Stellen in meinem Gesicht durch Screenshots zu ersetzen und sie wie Soltau mit rotem Faden einzunähen. Wie **Cindy Sherman** inszeniere ich mich dabei selbst in einer Rolle, und zwar als jemand, der sich in der digitalen Welt verliert. Bei der Lichtführung hat mich **Gregory Crewdson** inspiriert, der Alltagsräume mit gezieltem Licht wie Filmszenen wirken lässt.'),

  h1('2. Kompositionsskizze'),
  p('Siehe Abbildung 1 (Kompositionsskizze zu Stufe 4 der Serie).'),

  h1('3. Begründung der gestalterischen Entscheidungen'),
  p('**Bildaufbau:** Mein Gesicht liegt leicht rechts von der Bildmitte und wird von der Kapuze gerahmt, sodass der Blick sofort dorthin gelenkt wird. Das Handy liegt im Vordergrund unten links. So entsteht eine Diagonale vom Handy zum Gesicht, die die roten Fäden noch verstärken. Sie zeigen, dass das Handy mit meinen Sinnen verbunden ist und mich wie eine Marionette steuert. Die Risse verlaufen waagerecht in Augenhöhe durch das Bild und wirken wie eine Bruchlinie. Durch die Einstellungsgröße Nah und die Perspektive auf Augenhöhe ist der Betrachter sehr nah an der Person und kann sich selbst darin wiedererkennen.'),
  p('**Gestaltungskriterien:** Das Display ist die einzige Lichtquelle. Dadurch entsteht eine Low-Key-Aufnahme mit starkem Hell-Dunkel-Kontrast. Der Hintergrund verschwindet im Schwarz, es gibt keinen erkennbaren Bildraum, und die Person wirkt isoliert. Die Farbigkeit ist kühl und gedeckt, damit die bunten Screenshots als Fremdkörper auffallen. Der rote Faden ist die einzige warme Akzentfarbe.'),
  p('**Mittel der Inszenierung:** Kapuze, gesenkter Blick und ausdrucksloses Gesicht zeigen, dass sich die Person von der echten Welt abschirmt. Eine perfekte Inszenierung war mir nicht wichtig: Gerissene Ränder, Risse und sichtbare Nähte sind bewusste Brüche. Das linke Auge zeigt Likes, so sehen mich andere. Das rechte zeigt einen Beauty-Filter, so sehe ich mich selbst. Am Ohr ist eine Lautstärkewarnung, am Mund eine Sprachaufnahme.'),
  p('**Präsentationsform:** Zuerst hatte ich nur ein Einzelbild, auf dem alles schon ersetzt war. Dabei sah man aber nur das Ergebnis und nicht den Prozess. Deshalb habe ich eine **Serie aus vier Fotos** gemacht: Stufe 1 zeigt mich unverändert, danach werden nacheinander Augen, Ohr und Mund ersetzt, und die Risse werden größer. Die ersten drei Fotos sind 10 × 15 cm groß, das letzte DIN A3. Sie hängen in einer Reihe auf schwarzem Karton, und der Größensprung macht das letzte Bild zum Höhepunkt. Meine Intention ist zu zeigen, dass das Handy unsere Sinne schleichend übernimmt: Je mehr es übernimmt, desto weniger bleibt vom Menschen übrig. Deshalb heißt die Serie **„Ersetzt“**.'),
];

// Abbildung
const anhang = [];
if (fs.existsSync(SKIZZE)) {
  const { w, h } = JSON.parse(fs.readFileSync(SKIZZE + '.json'));
  const wpx = 16 * 37.8;
  anhang.push(
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 240, after: 60, line: 240, lineRule: LineRuleType.AUTO },
      children: [new ImageRun({ type: SKIZZE.endsWith('.jpg') ? 'jpg' : 'png', data: fs.readFileSync(SKIZZE), transformation: { width: wpx, height: wpx * h / w } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 240, after: 0 },
      children: [new TextRun({ text: 'Abb. 1: Kompositionsskizze zu Stufe 4 der Serie „Ersetzt“', italics: true, size: 20 })] }),
  );
}

const doc = new Document({
  background: { color: 'FFFFFF' },
  styles: {
    default: { document: { run: { font: FONT, size: 24, color: '000000' }, paragraph: { spacing: { line: 360, after: 80 } } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { font: FONT, size: 24, bold: true, color: '000000' }, paragraph: { spacing: { before: 160, after: 40, line: 360 }, keepNext: true, outlineLevel: 0 } },
    ],
  },
  sections: [{
    properties: { page: { margin: { top: 2 * CM, bottom: 2 * CM, left: 2.5 * CM, right: 2.5 * CM, footer: 1 * CM } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 22 })] })] }) },
    children: [...body, ...anhang],
  }],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log('geschrieben:', OUT); });
