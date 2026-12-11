// Synthetic local-only PDF fixtures; outputs are never source or user documents.
const fs = require('node:fs');
const path = require('node:path');
const PDFDocument = require('pdfkit');
const output = process.argv[2];
if (!output || !path.isAbsolute(output)) throw new Error('Pass an absolute fixture directory');
fs.mkdirSync(output, { recursive: true });
async function pdf(name, pages, text) {
  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ autoFirstPage: false });
    const stream = fs.createWriteStream(path.join(output, name), { flags: 'wx' });
    stream.on('finish', resolve).on('error', reject);
    doc.pipe(stream);
    for (let i = 0; i < pages; i++) { doc.addPage(); if (text) doc.text(text); }
    doc.end();
  });
}
(async () => {
  await pdf('blank.pdf', 1, '');
  await pdf('too-many-pages.pdf', 31, 'synthetic fixture');
  await pdf('single-page.pdf', 1, 'Synthetic study fixture text');
  const fd = fs.openSync(path.join(output, 'too-large.pdf'), 'wx');
  fs.ftruncateSync(fd, 10 * 1024 * 1024 + 1);
  fs.closeSync(fd);
  console.log('SYNTHETIC_PDFS_CREATED');
})().catch(error => { console.error(error); process.exitCode = 1; });
