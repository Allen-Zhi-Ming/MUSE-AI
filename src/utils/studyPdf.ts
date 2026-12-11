export const STUDY_PDF_MAX_BYTES = 10 * 1024 * 1024;
export const STUDY_PDF_MAX_PAGES = 30;

export function validateStudyPdf(file: Pick<File, 'name' | 'size'>): void {
  if (!file.name.toLowerCase().endsWith('.pdf') || file.size > STUDY_PDF_MAX_BYTES) {
    throw new Error('請選擇不超過 10 MB 的 PDF 檔案。');
  }
}

export async function extractStudyPdf(file: Pick<File, 'arrayBuffer'>, pdfjs: typeof import('pdfjs-dist')) {
  const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  try {
    if (document.numPages > STUDY_PDF_MAX_PAGES) throw new Error('PDF 超過 30 頁，請分割後再試。');
    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = content.items.map(item => 'str' in item ? item.str : '').join(' ').trim();
      pages.push(`【第 ${pageNumber} 頁】\n${text}`);
    }
    if (!pages.some(page => page.replace(/【第 \d+ 頁】/, '').trim())) {
      throw new Error('這份 PDF 沒有可抽取的文字，請貼上文字內容。');
    }
    return { text: pages.join('\n\n'), pageCount: document.numPages };
  } finally {
    await document.destroy();
  }
}
