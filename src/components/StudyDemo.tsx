import React, { useState } from 'react';
import { T } from '../constants';

const example = '光合作用是植物利用光能，將水和二氧化碳轉化為葡萄糖，並釋放氧氣的過程。葉綠素能吸收光能。';

export function StudyDemo({ dispatch }: { dispatch: (action: any) => void }) {
  const [showResult, setShowResult] = useState(false);
  const [task, setTask] = useState('複習光合作用的原料與產物');
  const [added, setAdded] = useState(false);
  const [draft, setDraft] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [importError, setImportError] = useState('');
  const [importing, setImporting] = useState(false);

  async function importPdf(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || importing) return;
    setImportError('');
    if (draft.trim()) {
      setImportError('請先複製並清空現有草稿，再匯入 PDF。');
      return;
    }
    if (!file.name.toLowerCase().endsWith('.pdf') || file.size > 10 * 1024 * 1024) {
      setImportError('請選擇不超過 10 MB 的 PDF 檔案。');
      return;
    }
    setImporting(true);
    try {
      const pdfjs = await import('pdfjs-dist');
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      try {
        if (document.numPages > 30) throw new Error('PDF 超過 30 頁，請分割後再試。');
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
        setDraft(pages.join('\n\n'));
        setSourceName(`${file.name}・${document.numPages} 頁`);
      } finally {
        await document.destroy();
      }
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'PDF 匯入失敗，請重試。');
    } finally {
      setImporting(false);
    }
  }

  function addTask() {
    if (!task.trim() || added) return;
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dispatch({ type: 'ADD_TASK', task: { title: task.trim(), desc: '來自講義整理示範', dueDate: localDate, projectId: null, priority: 'medium', status: 'todo', reminder: false } });
    setAdded(true);
  }

  return (
    <section aria-labelledby="study-demo-title" style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: 16, padding: 20 }}>
      <h2 id="study-demo-title" style={{ margin: '0 0 8px', fontSize: 16, color: T.text }}>講義整理示範</h2>
      <p style={{ color: T.textMid, fontSize: 13, lineHeight: 1.6 }}>匯入或貼上講義，先整理成可編輯的草稿。下方範例展示重點、練習題與日曆，正式 AI 整理尚未開放。</p>
      <label htmlFor="study-pdf" style={{ display: 'block', color: T.textMid, fontSize: 13, marginBottom: 6 }}>匯入 PDF（最多 10 MB、30 頁）</label>
      <input id="study-pdf" type="file" accept=".pdf,application/pdf" disabled={importing} onChange={importPdf} />
      <p role="status" style={{ color: T.textMid, fontSize: 12 }}>{importing ? '正在讀取 PDF…' : sourceName}</p>
      {importError && <p role="alert" style={{ color: '#991B1B', fontSize: 12 }}>{importError}</p>}
      <label htmlFor="study-draft" style={{ display: 'block', color: T.textMid, fontSize: 13, marginBottom: 6 }}>你的講義草稿</label>
      <textarea id="study-draft" value={draft} onChange={event => { setDraft(event.target.value); if (!event.target.value) setSourceName(''); }} disabled={importing} rows={6} placeholder="在這裡貼上並編輯講義文字" style={{ width: '100%', boxSizing: 'border-box', padding: 12, border: `1px solid ${T.border}`, borderRadius: 10, background: T.bgInput, color: T.text, resize: 'vertical' }} />
      <p style={{ color: T.textMid, fontSize: 12 }}>草稿目前只保留在此頁面，離開或重新整理會清除。正式整理服務尚未開放。</p>
      <label htmlFor="study-demo-source" style={{ display: 'block', color: T.textMid, fontSize: 13, marginBottom: 6 }}>範例講義</label>
      <textarea id="study-demo-source" value={example} readOnly rows={4} style={{ width: '100%', boxSizing: 'border-box', padding: 12, border: `1px solid ${T.border}`, borderRadius: 10, background: T.bgInput, color: T.text, resize: 'vertical' }} />
      <button type="button" onClick={() => setShowResult(true)} style={{ marginTop: 12, padding: '10px 18px', border: 0, borderRadius: 10, background: T.gold, color: '#fff', cursor: 'pointer' }}>查看示範結果</button>
      {showResult && <div style={{ display: 'grid', gap: 16, marginTop: 20, color: T.textMid, fontSize: 13, lineHeight: 1.6 }}>
        <div><h3 style={{ color: T.text, fontSize: 14 }}>重點</h3><p>植物利用光能，將水和二氧化碳轉化為葡萄糖，並釋放氧氣。</p><details><summary>查看來源</summary><p>{example}</p></details></div>
        <div><h3 style={{ color: T.text, fontSize: 14 }}>練習題</h3><p>光合作用需要哪些原料？會產生什麼？</p><details><summary>顯示答案</summary><p>需要水和二氧化碳，產生葡萄糖與氧氣。</p></details></div>
        <div><h3 style={{ color: T.text, fontSize: 14 }}>今日任務</h3><label htmlFor="study-demo-task">編輯任務</label><input id="study-demo-task" value={task} onChange={event => setTask(event.target.value)} disabled={added} style={{ display: 'block', boxSizing: 'border-box', width: '100%', marginTop: 6, padding: 10, border: `1px solid ${T.border}`, borderRadius: 8 }} /><button type="button" onClick={addTask} disabled={added || !task.trim()} style={{ marginTop: 10, padding: '8px 14px', border: `1px solid ${T.goldBorder}`, borderRadius: 8, background: T.goldLight, color: T.goldDark, cursor: 'pointer' }}>{added ? '已加入日曆' : '確認加入日曆'}</button><span role="status">{added ? ' 任務已建立。' : ''}</span></div>
      </div>}
    </section>
  );
}
