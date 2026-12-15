// Klausurersatzleistung "Ersetzt" als bearbeitbare Word-Datei (gleicher Inhalt wie kel_layout.py)
// Aufruf: node kel_word.js BILDORDNER TEXT.json OUT.docx
const fs = require('fs'), path = require('path');
const d = require('docx');
const { Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, Footer, PageNumber, Table, TableRow, TableCell,
  WidthType, BorderStyle, TabStopType, LineRuleType, HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType } = d;
const [IMG, TXT, OUT] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(TXT, 'utf8'));
const img = n => fs.readFileSync(path.join(IMG, n));
const mm = x => Math.round(x * 56.7);            // mm -> twip
const px = x => Math.round(x * 96 / 25.4);       // mm -> px (96 dpi)
const SERIF = 'Times New Roman', SANS = 'Inter';

const runs = (t, extra = {}) => t.split(/(\*\*.+?\*\*)/).filter(Boolean).map(s =>
  s.startsWith('**') ? new TextRun({ text: s.slice(2, -2), bold: true, ...extra }) : new TextRun({ text: s, ...extra }));
const body = t => new Paragraph({ children: runs(t), alignment: AlignmentType.JUSTIFIED,
  spacing: { line: 360, after: 170 } });
const h2 = (t, pb = false) => new Paragraph({ children: [new TextRun({ text: t, bold: true, size: 26 })],
  spacing: { after: 170 }, keepNext: true, pageBreakBefore: pb });
const pic = (n, wmm, hmm) => new ImageRun({ type: 'jpg', data: img(n), transformation: { width: px(wmm), height: px(hmm) } });

// ---------- Deckblatt ----------
const C = { light: 'A3A6AD', white: 'F4F4F4', sub: 'B9BBC1', line: '3A3D45' };
const cover = [
  new Paragraph({ children: [
      new ImageRun({ type: 'png', data: img('cover_bg.png'), transformation: { width: px(210), height: px(297) },
        floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
          verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 },
          behindDocument: true, wrap: { type: TextWrappingType.NONE } } }),
      new TextRun({ text: 'Sophie-Barat-Schule', font: SANS, size: 20, color: C.light }),
      new TextRun({ text: '\tKunst · S1 · Abitur 2028', font: SANS, size: 20, color: C.light })],
    tabStops: [{ type: TabStopType.RIGHT, position: mm(210 - 44) }],
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 8 } } }),
  new Paragraph({ children: [new TextRun({ text: 'Ersetzt', font: 'Inter Display', bold: true, size: 144, color: C.white })],
    spacing: { before: mm(68), after: 120, line: 240 } }),
  new Paragraph({ children: [new TextRun({ text: 'Klausurersatzleistung · Inszenierte Porträtfotografie', font: SANS, size: 26, color: C.sub })] }),
  new Paragraph({ children: [new TextRun({ text: 'Oliver Kasprowicz', font: SANS, bold: true, size: 28, color: C.white })],
    spacing: { before: mm(100), after: 60 },
    border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 14 } } }),
  new Paragraph({ children: [new TextRun({ text: 'Lehrkraft: Frau Schott', font: SANS, size: 21, color: C.light })], spacing: { line: 360 } }),
  new Paragraph({ children: [new TextRun({ text: 'Abgabe: 11.12.2026', font: SANS, size: 21, color: C.light })], spacing: { line: 360 } }),
];

// ---------- Inhalt ----------
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const nb = { top: none, bottom: none, left: none, right: none };
const FOTOS = [['1', 'noch ich'], ['2', 'Augen ersetzt'], ['3', 'Augen und Ohr ersetzt'], ['4', 'Augen, Ohr und Mund ersetzt']];
const cell = ([n, t]) => new TableCell({ width: { size: mm(76), type: WidthType.DXA }, borders: nb, children: [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 240, lineRule: LineRuleType.AUTO }, children: [pic(`foto${n}.jpg`, 70, 93.3)] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 240 },
    children: [new TextRun({ text: `Stufe ${n}: ${t}`, size: 21 })] })] });
const grid = new Table({ width: { size: mm(152), type: WidthType.DXA }, columnWidths: [mm(76), mm(76)],
  alignment: AlignmentType.CENTER, borders: { ...nb, insideHorizontal: none, insideVertical: none },
  rows: [new TableRow({ children: [cell(FOTOS[0]), cell(FOTOS[1])] }), new TableRow({ children: [cell(FOTOS[2]), cell(FOTOS[3])] })] });

const inhalt = [
  h2('1. Ideenfindung'), ...T.T1.map(body),
  h2('2. Kompositionsskizze zu Foto 1', true),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 240, lineRule: LineRuleType.AUTO }, children: [pic('skizze.jpg', 155, 155 * 2356 / 1667)] }),
  h2('3. Begründung der gestalterischen Entscheidungen', true), ...T.T3.map(body),
  new Paragraph({ pageBreakBefore: true, spacing: { after: 120 }, children: [] }), grid,
];

const A4 = { width: mm(210), height: mm(297) };
const doc = new Document({
  creator: 'Oliver Kasprowicz', title: 'Ersetzt – Klausurersatzleistung',
  styles: { default: { document: { run: { font: SERIF, size: 24 } } } },
  sections: [
    { properties: { page: { size: A4, margin: { top: mm(18), bottom: mm(18), left: mm(22), right: mm(22) } } }, children: cover },
    { properties: { page: { size: A4, margin: { top: mm(20), bottom: mm(25), left: mm(25), right: mm(25), footer: mm(10) }, pageNumbers: { start: 1 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
        children: [new TextRun({ children: [PageNumber.CURRENT], size: 22 })] })] }) },
      children: inhalt },
  ],
});
Packer.toBuffer(doc).then(b => fs.writeFileSync(OUT, b));
