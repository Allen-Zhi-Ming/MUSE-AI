import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { extractStudyPdf, validateStudyPdf } from '../src/utils/studyPdf';

async function run() {
  const dir = process.argv[2];
  if (!dir || !path.isAbsolute(dir)) throw new Error('Provide the synthetic fixture directory');
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const file = async (name: string) => {
    const full = path.join(dir, name);
    const size = (await stat(full)).size;
    return { name, size, arrayBuffer: async () => { const b = await readFile(full); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } };
  };
  const blank = await file('blank.pdf');
  validateStudyPdf(blank);
  await assert.rejects(() => extractStudyPdf(blank, pdfjs as any), /沒有可抽取/);
  const tooMany = await file('too-many-pages.pdf');
  await assert.rejects(() => extractStudyPdf(tooMany, pdfjs as any), /超過 30 頁/);
  assert.throws(() => validateStudyPdf({ name: 'too-large.pdf', size: 10 * 1024 * 1024 + 1 }), /10 MB/);
  const result = await extractStudyPdf(await file('single-page.pdf'), pdfjs as any);
  assert.equal(result.pageCount, 1);
  assert.match(result.text, /Synthetic study fixture text/);
  console.log('STUDY_PDF_VERIFY=PASS');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
