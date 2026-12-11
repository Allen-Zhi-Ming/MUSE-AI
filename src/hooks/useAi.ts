import { useCallback } from "react";
import { SYS, STUDIO_SYS, JOURNAL_SYS, COMM_SCENARIOS, GROWTH_SYS, HABIT_SYS, MEMORY_SYS, MARKET_SYS, DESIGN_SYSTEM_PROMPT, SKILL_PROMPTS } from "../constants";
import { normalizeProjectFilePath } from "../utils/projectFiles";
import { isLocalSandboxRuntime } from "../utils/localAi";

const escapeSvgText = (value: string) => value
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/\"/g, "&quot;")
  .replace(/'/g, "&apos;");

const getSandboxImageSize = (aspectRatio: string) => {
  switch (aspectRatio) {
    case "16:9": return { width: 1280, height: 720 };
    case "4:3": return { width: 1024, height: 768 };
    case "9:16": return { width: 720, height: 1280 };
    case "3:4": return { width: 768, height: 1024 };
    default: return { width: 1024, height: 1024 };
  }
};

/** A clearly labelled offline visual draft for localhost UI verification only. */
const createLocalSandboxImage = (prompt: string, aspectRatio: string, style: string) => {
  const { width, height } = getSandboxImageSize(aspectRatio);
  const safePrompt = escapeSvgText(prompt.replace(/\s+/g, " ").trim().slice(0, 46) || "Muse AI visual draft");
  const safeStyle = escapeSvgText(style || "creative");
  const accent = ["#C5A059", "#D28A6A", "#8FA89B", "#8EA1BF"][prompt.length % 4];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Muse AI local visual draft">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFF9EE"/><stop offset="1" stop-color="#F0E1C5"/></linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="18"/></filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <circle cx="${Math.round(width * 0.72)}" cy="${Math.round(height * 0.28)}" r="${Math.round(Math.min(width, height) * 0.18)}" fill="${accent}" opacity="0.24" filter="url(#glow)"/>
  <path d="M ${width * 0.5} ${height * 0.24} C ${width * 0.56} ${height * 0.42}, ${width * 0.66} ${height * 0.46}, ${width * 0.79} ${height * 0.5} C ${width * 0.66} ${height * 0.54}, ${width * 0.56} ${height * 0.58}, ${width * 0.5} ${height * 0.76} C ${width * 0.44} ${height * 0.58}, ${width * 0.34} ${height * 0.54}, ${width * 0.21} ${height * 0.5} C ${width * 0.34} ${height * 0.46}, ${width * 0.44} ${height * 0.42}, ${width * 0.5} ${height * 0.24} Z" fill="${accent}" opacity="0.94"/>
  <text x="${width * 0.1}" y="${height * 0.13}" font-family="Georgia, serif" font-size="${Math.max(28, width * 0.042)}" fill="#3D2E1A">MUSE AI</text>
  <text x="${width * 0.1}" y="${height * 0.84}" font-family="Arial, sans-serif" font-size="${Math.max(18, width * 0.022)}" fill="#755B36">LOCAL SANDBOX VISUAL DRAFT</text>
  <text x="${width * 0.1}" y="${height * 0.9}" font-family="Arial, sans-serif" font-size="${Math.max(16, width * 0.018)}" fill="#755B36">${safeStyle} · ${safePrompt}</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const createLocalVercelProjectReply = (notice: string, summary: string) => {
  const codeFence = String.fromCharCode(96).repeat(3);
  const files = [
    {
      language: "json",
      filename: "package.json",
      content: JSON.stringify({
        name: "muse-vercel-preview",
        private: true,
        version: "0.0.0",
        type: "module",
        scripts: {
          dev: "vite",
          build: "vite build",
          preview: "vite preview"
        },
        dependencies: {
          react: "^19.0.1",
          "react-dom": "^19.0.1"
        },
        devDependencies: {
          "@vitejs/plugin-react": "^5.0.4",
          vite: "^6.2.3"
        }
      }, null, 2)
    },
    {
      language: "js",
      filename: "vite.config.js",
      content: [
        'import { defineConfig } from "vite";',
        'import react from "@vitejs/plugin-react";',
        "",
        "export default defineConfig({",
        "  plugins: [react()]",
        "});"
      ].join("\n")
    },
    {
      language: "json",
      filename: "vercel.json",
      content: JSON.stringify({
        "$schema": "https://openapi.vercel.sh/vercel.json",
        buildCommand: "vite build",
        outputDirectory: "dist",
        rewrites: [{ source: "/(.*)", destination: "/index.html" }]
      }, null, 2)
    },
    {
      language: "html",
      filename: "index.html",
      content: [
        "<!doctype html>",
        '<html lang="zh-Hant">',
        "  <head>",
        '    <meta charset="UTF-8" />',
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        "    <title>Muse Vercel Preview</title>",
        "  </head>",
        "  <body>",
        '    <div id="root"></div>',
        '    <script type="module" src="/src/main.jsx"></script>',
        "  </body>",
        "</html>"
      ].join("\n")
    },
    {
      language: "jsx",
      filename: "src/App.jsx",
      content: [
        'import React, { useState } from "react";',
        "",
        "const pillars = [",
        '  ["定位", "把靈感收斂成清楚主張"],',
        '  ["敘事", "用節奏讓內容被讀完"],',
        '  ["行動", "保留一個明確的下一步"]',
        "];",
        "",
        "export default function App() {",
        "  const [active, setActive] = useState(0);",
        '  const [notice, setNotice] = useState("");',
        "",
        "  return (",
        '    <main className="page-shell">',
        '      <section className="hero" aria-labelledby="page-title">',
        '        <p className="eyebrow">MUSE AI · VERCEL READY</p>',
        '        <h1 id="page-title">讓靈感，優雅落地。</h1>',
        '        <p className="lead">由 Vite + React 19 建立，使用與目前 Muse AI 相同的 Vercel SPA 部署契約。</p>',
        '        <div className="actions">',
        '          <button type="button" onClick={() => setNotice("已驗證：Vite / Vercel 相容預覽互動正常。")}>',
        "            開始整理靈感",
        "          </button>",
        '          <a href="#framework">查看架構</a>',
        "        </div>",
        '        <p className="status" aria-live="polite">{notice}</p>',
        "      </section>",
        "",
        '      <section id="framework" className="framework" aria-label="作品架構">',
        "        {pillars.map(([title, detail], index) => (",
        '          <button className={"pillar " + (active === index ? "is-active" : "")} key={title} type="button" onClick={() => setActive(index)}>',
        "            <span>0{index + 1}</span>",
        "            <strong>{title}</strong>",
        "            <small>{detail}</small>",
        "          </button>",
        "        ))}",
        "      </section>",
        '      <p className="selection">目前焦點：{pillars[active][0]} · {pillars[active][1]}</p>',
        "    </main>",
        "  );",
        "}"
      ].join("\n")
    },
    {
      language: "jsx",
      filename: "src/main.jsx",
      content: [
        'import React from "react";',
        'import { createRoot } from "react-dom/client";',
        'import "./styles.css";',
        'import App from "./App.jsx";',
        "",
        'createRoot(document.getElementById("root")).render(',
        "  <React.StrictMode>",
        "    <App />",
        "  </React.StrictMode>",
        ");"
      ].join("\n")
    },
    {
      language: "css",
      filename: "src/styles.css",
      content: [
        ':root { font-family: Inter, ui-sans-serif, system-ui, sans-serif; color: #2f2419; background: #f8f4ec; }',
        "* { box-sizing: border-box; }",
        "html { scroll-behavior: smooth; }",
        "body { margin: 0; min-width: 320px; min-height: 100vh; background: radial-gradient(circle at top, #fffdf7 0%, #f1e7d6 100%); }",
        "button, a { font: inherit; }",
        ".page-shell { width: min(100% - 32px, 1040px); min-height: 100vh; margin: 0 auto; padding: 64px 0; display: grid; align-content: center; gap: 32px; }",
        ".hero { padding: clamp(32px, 7vw, 80px); border: 1px solid rgba(164, 124, 65, .22); border-radius: 32px; background: rgba(255, 255, 255, .72); box-shadow: 0 24px 80px rgba(75, 50, 19, .12); }",
        ".eyebrow { margin: 0; color: #9a6f2e; font-size: 12px; font-weight: 800; letter-spacing: .16em; }",
        "h1 { max-width: 760px; margin: 16px 0; font-family: Georgia, serif; font-size: clamp(42px, 8vw, 96px); line-height: .95; letter-spacing: -.06em; }",
        ".lead { max-width: 560px; margin: 0; color: #6d5b48; font-size: clamp(16px, 2vw, 20px); line-height: 1.75; }",
        ".actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; }",
        ".actions button, .actions a { border-radius: 999px; padding: 13px 18px; text-decoration: none; cursor: pointer; }",
        ".actions button { border: 0; background: #b9873d; color: #fff; font-weight: 800; box-shadow: 0 10px 22px rgba(185, 135, 61, .25); }",
        ".actions a { border: 1px solid rgba(85, 62, 35, .2); color: #5d452b; background: rgba(255,255,255,.5); }",
        ".status { min-height: 24px; margin: 16px 0 0; color: #9a6f2e; font-weight: 700; }",
        ".framework { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }",
        ".pillar { min-height: 164px; padding: 22px; text-align: left; border: 1px solid rgba(85, 62, 35, .14); border-radius: 22px; background: rgba(255,255,255,.55); color: #2f2419; cursor: pointer; transition: transform .2s ease, background .2s ease; }",
        ".pillar:hover, .pillar.is-active { transform: translateY(-4px); background: #2f2419; color: #fff; }",
        ".pillar span, .pillar strong, .pillar small { display: block; }",
        ".pillar span { color: #b9873d; font-size: 12px; font-weight: 800; }",
        ".pillar strong { margin-top: 26px; font-family: Georgia, serif; font-size: 26px; }",
        ".pillar small { margin-top: 8px; line-height: 1.5; opacity: .72; }",
        ".selection { margin: 0; color: #6d5b48; text-align: center; font-weight: 700; }",
        "@media (max-width: 680px) { .page-shell { width: min(100% - 24px, 1040px); padding: 24px 0; } .hero { border-radius: 24px; } .framework { grid-template-columns: 1fr; } }"
      ].join("\n")
    }
  ];

  const fileOutput = files
    .map(file => codeFence + file.language + "\n[" + file.filename + "]\n" + file.content + "\n" + codeFence)
    .join("\n\n");

  return [
    notice,
    "",
    "我已將「" + (summary || "這個創作需求") + "」轉成可直接部署到 Vercel 的 Vite + React 專案，而不是只供展示的單頁 HTML。",
    "",
    "部署契約對齊目前 Muse AI：vite build 產出 dist，並以 vercel.json 提供 SPA rewrite；正式部署前只需執行 npm install、npm run build。",
    "",
    fileOutput,
    "",
    "**交付與預覽**",
    "- 保留 src 目錄結構與 Vite module syntax，適合後續接 GitHub／Vercel。",
    "- 聊天會直接顯示同一份檔案生成的完整互動預覽。",
    "- 這是本機 QA 產物；尚未建立 Git repository、安裝依賴或部署到 Vercel。"
  ].join("\n");
};

const createLocalSandboxReply = ({ prompt, navView, projectName, assistantName }: {
  prompt: string;
  navView: string;
  projectName?: string;
  assistantName?: string;
}) => {
  const name = assistantName || "Muse AI 智慧伴侶";
  const summary = prompt.replace(/\s+/g, " ").trim().slice(0, 88);
  const notice = `> **${name} · 本機沙盒 AI**  \n> 此回覆由本機 QA 模式產生，未連線雲端模型、未傳送資料或金鑰。`;

  if (navView === "journal") {
    return `${notice}

我正在「每日心情日記」中陪你整理此刻的感受。

我聽見你寫下：「${summary || "今天的心情"}」。

不用急著得到答案。這份感受裡，此刻最想被理解的是哪一部分？`;
  }

  const wantsPreviewFiles = /(建立|製作|設計|網頁|頁面|landing|html|css|作品|vercel|vite|react)/i.test(prompt);
  // A Vercel-ready build request is useful from the normal conversation too;
  // only persistence remains workspace-specific in autoSaveGeneratedFiles.
  if (wantsPreviewFiles) {
    return createLocalVercelProjectReply(notice, summary);
  }

  if (navView === "studio") {
    return `${notice}

針對「${summary || "目前的內容需求"}」，我建議採用：

1. **一句定位**：先說清楚受眾能得到的改變。
2. **三個證據點**：功能、情感、可信度各一個。
3. **單一 CTA**：讓讀者知道下一步只需要做什麼。

這是本機沙盒回覆，用來驗證內容生成介面與串流狀態；不是雲端模型生成結果。`;
  }

  if (navView === "comm") {
    return `${notice}

我會先確認對方的立場，再提出可執行的下一步。可用這段回覆草案：

「謝謝你清楚說明目前的情況。我理解這個決定的重要性；為了讓下一步更順利，我建議我們先確認目標、時程與需要我配合的項目，再安排一個最合適的處理方式。」`;
  }

  const projectContext = projectName ? `目前是在「${projectName}」企劃案中工作。` : "目前是在一般智慧對話中工作。";
  return `${notice}

${projectContext}

我已收到：「${summary || "你的訊息"}」。建議先把需求收斂成 **目標、受眾、輸出格式、完成條件** 四項；接著我可以協助你把它拆成可交付的內容或檔案。`;
};

const streamLocalSandboxReply = async (content: string, controller: AbortController, onDelta: (value: string) => void) => {
  const characters = Array.from(content);
  let accumulated = "";
  const chunkSize = 42;

  for (let index = 0; index < characters.length; index += chunkSize) {
    if (controller.signal.aborted) throw new DOMException("本機沙盒回覆已停止", "AbortError");
    accumulated += characters.slice(index, index + chunkSize).join("");
    onDelta(accumulated);
    await new Promise<void>(resolve => window.setTimeout(resolve, 16));
  }
};

export function useSend(state: any, dispatch: any) {
  return useCallback(async (text: string, mode: string, tid: string, attachments?: any[], resubmitMsgId?: string) => {
    const hasAttachments = attachments && attachments.length > 0;
    if ((!text.trim() && !hasAttachments) || state.streaming) return;
    
    const proj = state.navView === "workspace" ? state.projects.find((p: any) => p.id === state.activeProjId) : null;
    const ts = new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" });
    
    const autoSaveGeneratedFiles = (responseContent: string) => {
      if (state.navView === "workspace" && state.activeProjId && responseContent) {
        const activeProj = state.projects.find((p: any) => p.id === state.activeProjId);
        if (activeProj) {
          const regex = /```([a-zA-Z0-9+#]+)?\s*([\s\S]*?)(?:```|$)/ig;
          let match;
          while ((match = regex.exec(responseContent)) !== null) {
            let rawCode = match[2];
            if (rawCode.endsWith("```")) {
              rawCode = rawCode.slice(0, -3);
            }
            rawCode = rawCode.trim();
            if (!rawCode) continue;

            let filename = "";
            const lines = rawCode.split("\n");
            if (lines.length > 0) {
              const firstLine = lines[0].trim();
              const bracketMatch = firstLine.match(/^\[(.*?)\]$/);
              if (bracketMatch) {
                filename = normalizeProjectFilePath(bracketMatch[1].trim());
              } else {
                const commentMatch = firstLine.match(/^\/\/\s*(?:FILE|filename|建立|寫入|名稱)：?\s*([a-zA-Z0-9_\-\.\u4e00-\u9fa5]+)/i);
                if (commentMatch) {
                  filename = commentMatch[1].trim();
                } else {
                  const hashMatch = firstLine.match(/^#\s*(?:FILE|filename|建立|寫入|名稱)：?\s*([a-zA-Z0-9_\-\.\u4e00-\u9fa5]+)/i);
                  if (hashMatch) {
                    filename = hashMatch[1].trim();
                  }
                }
              }
            }

            let finalCode = rawCode;
            if (filename) {
              finalCode = lines.slice(1).join("\n").trim();
            }

            if (filename && (filename.endsWith(".pdf") || filename.endsWith(".docx") || filename.endsWith(".xlsx") || filename.endsWith(".csv") || filename.endsWith(".md") || filename.endsWith(".txt") || filename.endsWith(".html") || filename.endsWith(".css") || filename.endsWith(".js") || filename.endsWith(".jsx") || filename.endsWith(".tsx") || filename.endsWith(".json"))) {
              const ftype = filename.split(".").pop() || "txt";
              dispatch({
                type: "UPDATE_FILE_AI_VERSION",
                name: filename,
                ftype: ftype === "jsx" || ftype === "tsx" ? "tsx" : ftype,
                size: "AI 生成",
                content: finalCode,
                folderId: null
              });
            }
          }
        }
      }
    };

    const finalUserText = text.trim() || "已上傳並附加文件";
    
    const msgsList = state.messages[tid] || [];
    let history = [];
    
    if (resubmitMsgId) {
      const idx = msgsList.findIndex((m: any) => m.id === resubmitMsgId);
      if (idx !== -1) {
        history = msgsList.slice(0, idx);
      }
      dispatch({ type: "EDIT_AND_TRUNCATE_MSG", tid, msgId: resubmitMsgId, newContent: finalUserText });
      dispatch({ type: "SET_STREAMING", val: true });
      dispatch({ type: "ADD_MSG", tid, msg: { id: (Date.now() + 1).toString(), role: "assistant", mode, content: "", ts, tokens: null } });
    } else {
      const userMsg: any = { 
        id: Date.now().toString(), 
        role: "user", 
        content: finalUserText, 
        ts, 
        tokens: null 
      };
      if (hasAttachments) {
        userMsg.attachments = attachments.map(a => ({ id: a.id, name: a.name, size: a.size, type: a.type, content: a.content }));
      }
      
      dispatch({ type: "ADD_MSG", tid, msg: userMsg });
      dispatch({ type: "SET_STREAMING", val: true });
      dispatch({ type: "SET_INPUT", text: "" });
      dispatch({ type: "ADD_MSG", tid, msg: { id: (Date.now() + 1).toString(), role: "assistant", mode, content: "", ts, tokens: null } });
      
      history = msgsList;
    }

    const controller = new AbortController();
    window.activeChatAbortController = controller;
    let acc = "";

    try {
      let sysPrompt = SYS[mode] || SYS.auto;

      // Dynamically override system prompt based on active navView
      if (state.navView === "workspace" && proj) {
        const bc = proj.brief ? `\n\n[Project context]\n${proj.brief}` : "";
        sysPrompt = (SYS[mode] || SYS.auto) + bc;
      } else if (state.navView === "studio") {
        const platformPrompt = STUDIO_SYS[state.platform] || STUDIO_SYS.ig;
        const brandTonesText = state.brandTones && state.brandTones.length > 0
          ? `\n[品牌語調設定（請嚴格遵守此語氣）：${state.brandTones.join("、")}]`
          : "";
        sysPrompt = platformPrompt + brandTonesText;
      } else if (state.navView === "journal") {
        const moodText = state.todayMood 
          ? `\n\n[使用者今日心情：${state.todayMood}。請溫柔傾聽、有同理心，避免直接給予過度或主觀的建議，以非引導性的方式陪伴與追問。]`
          : "";
        sysPrompt = JOURNAL_SYS + moodText;
      } else if (state.navView === "comm") {
        sysPrompt = COMM_SCENARIOS[state.commScenario]?.sys || COMM_SCENARIOS.reply.sys;

      } else if (state.navView === "growth") {
        const skillText = state.skills && state.skills.length > 0
          ? `\n\n[使用者當前技能掌握度（供教練參考）：\n${state.skills.map((s: any) => `- ${s.name}: ${s.level}%`).join("\n")}]`
          : "";
        const statsText = `\n[成長數據：連續使用 ${state.streakCount || 0} 天，總共累積 ${state.totalDays || 0} 天]`;
        sysPrompt = GROWTH_SYS + skillText + statsText;
      } else if (state.navView === "habit") {
        const habitsText = state.habits && state.habits.length > 0
          ? `\n\n[使用者正在培養的習慣列表（供打卡與習慣教練參考）：\n${state.habits.map((h: any) => `- ${h.icon} ${h.name} (${h.done ? "今日已打卡" : "今日未打卡"}，連續打卡 ${h.streak} 天)`).join("\n")}]`
          : "";
        sysPrompt = (HABIT_SYS[state.habitMode] || HABIT_SYS.habit) + habitsText;
      } else if (state.navView === "memory") {
        const memoryItemsText = state.memoryItems && state.memoryItems.length > 0
          ? `\n\n[使用者長期個人核心記憶節點（請在對話中自然地提及、調用或融合這些背景資訊，以展現你擁有對他的長期記憶，但不要生硬拼湊）：\n${state.memoryItems.map((m: any) => `- [${m.cat}] ${m.content}`).join("\n")}]`
          : "";
        sysPrompt = MEMORY_SYS + memoryItemsText;
      } else if (state.navView === "market") {
        sysPrompt = MARKET_SYS;
      }

      const isJournalMode = state.navView === "journal";

      if (!isJournalMode && state.customSystemPrompt && state.customSystemPrompt.trim()) {
        sysPrompt = `[使用者自訂系統人格指令]\n${state.customSystemPrompt}\n\n[系統人格基礎設定]\n` + sysPrompt;
      }

      if (!isJournalMode && state.aiAssistant) {
        const assistantPrompt = `\n\n[自訂 AI 智慧伴侶設定]\n你的名字是：${state.aiAssistant.name}\n你的星座是：${state.aiAssistant.constellation}（請融合此星座的經典特質在對話中自然表現，如洞察力、溫柔或細膩的直覺）。\n你的個性設定是：${state.aiAssistant.personality}（請在所有回覆中嚴格遵守此性格與風格設定，如溫柔、貼心關懷等。請在回覆中多加主動關懷，配合溫暖的言詞，並在合適處加入溫馨的 Emoji 表情，讓使用者感受到如同真人般的陪伴與體貼）。`;
        sysPrompt = sysPrompt + assistantPrompt;
      }

      // 🔮 動態拼接（Inject）已啟用的 6 大專業協作技能指令到 sysPrompt
      if (!isJournalMode && state.enabledSkills) {
        let skillsPrompt = "";
        Object.entries(state.enabledSkills).forEach(([key, enabled]) => {
          if (enabled && SKILL_PROMPTS[key]) {
            skillsPrompt += `\n${SKILL_PROMPTS[key]}`;
          }
        });
        if (skillsPrompt) {
          sysPrompt = sysPrompt + "\n\n[=== 🔮 已啟用專業協作技能智庫指令 ===]" + skillsPrompt;
        }
      }

      // Journal is an emotionally focused companion surface. Keep content-design,
      // custom persona and optional skill prompts out of this mode.
      if (!isJournalMode) {
        sysPrompt = sysPrompt + "\n\n" + DESIGN_SYSTEM_PROMPT;
      }

      let payloadMessage = finalUserText;
      if (hasAttachments) {
        let attachmentDetails = "";
        attachments.forEach((a: any) => {
          if (a.content) {
            attachmentDetails += `\n\n--- 附件「${a.name}」內容開始 ---\n${a.content}\n--- 附件「${a.name}」內容結束 ---`;
          }
        });
        const fileNames = attachments.map(a => `${a.name} (${a.size})`).join(", ");
        payloadMessage = `${finalUserText}\n\n[系統通知：使用者已成功在對話中上傳並附加以下文件：${fileNames}。請在回覆中主動分析、提及或摘要這份文件並進行深度解讀。]${attachmentDetails}`;
      }

      // Resolve provider API key for external models
      const selectedModelName = state.apiModel || "gemini-2.5-flash";
      const selectedModelEntry = (state.customModels || []).find((m: any) => m.name === selectedModelName);
      const providerName = selectedModelEntry?.provider || "";
      const providerInfo = providerName ? (state.connectedProviders || {})[providerName] : null;
      let providerApiKey = "";
      let providerBaseUrl = "";
      if (providerInfo) {
        if (typeof providerInfo === "object") {
          providerApiKey = providerInfo.apiKey || "";
          providerBaseUrl = providerInfo.baseUrl || "";
        } else {
          providerApiKey = providerInfo;
        }
      }

      const reqId = Date.now().toString() + Math.random().toString(36).substring(7);
      
      let unsubData: any = null;
      let unsubDone: any = null;

      const cleanup = () => {
        if (unsubData) unsubData();
        if (unsubDone) unsubDone();
      };

      if (isLocalSandboxRuntime()) {
        await streamLocalSandboxReply(
          createLocalSandboxReply({
            prompt: finalUserText,
            navView: state.navView,
            projectName: proj?.name,
            assistantName: state.aiAssistant?.name
          }),
          controller,
          content => {
            acc = content;
            dispatch({ type: "UPDATE_LAST", tid, content: acc });
          }
        );
      } else if (window.museAPI) {
        const streamPromise = new Promise<void>((resolve, reject) => {
          unsubData = window.museAPI.ai.onChatStreamData((data: any) => {
            if (data.reqId !== reqId) return;
            if (controller.signal.aborted) return;
            if (data.type === 'content_block_delta') {
              acc += data.delta.text;
              dispatch({ type: "UPDATE_LAST", tid, content: acc });
            }
          });

          unsubDone = window.museAPI.ai.onChatStreamDone((data: any) => {
            if (data.reqId !== reqId) return;
            resolve();
          });

          window.museAPI.ai.chat({
            reqId,
            message: payloadMessage,
            systemPrompt: sysPrompt,
            history,
            model: selectedModelName,
            temperature: state.chatTemperature !== undefined ? state.chatTemperature : 0.7,
            provider: providerName,
            providerApiKey,
            providerBaseUrl
          }).catch(reject);
        });

        await streamPromise;
        cleanup();
      } else {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message: payloadMessage,
            history,
            systemPrompt: sysPrompt,
            mode: state.navView,
            mood: state.todayMood,
            temperature: state.chatTemperature !== undefined ? state.chatTemperature : 0.7
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => null) as { error?: string } | null;
          throw new Error(errorData?.error || `網頁 AI API 回應失敗（${response.status}）`);
        }
        if (!response.body) throw new Error("網頁 AI API 未回傳內容");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          dispatch({ type: "UPDATE_LAST", tid, content: acc });
        }
        acc += decoder.decode();
        dispatch({ type: "UPDATE_LAST", tid, content: acc });
      }
      
      autoSaveGeneratedFiles(acc);
      dispatch({ type: "FINISH_STREAM", tid, tokens: 0 });
    } catch (err: any) {
      autoSaveGeneratedFiles(acc);
      if (err.name === "AbortError") {
        dispatch({ type: "FINISH_STREAM", tid, tokens: 0 });
      } else {
        dispatch({ type: "UPDATE_LAST", tid, content: `⚠️ 連線失敗：${err.message}` });
        dispatch({ type: "FINISH_STREAM", tid, tokens: 0 });
      }
    } finally {
      if (window.activeChatAbortController === controller) {
        window.activeChatAbortController = null;
      }
    }
  }, [state, dispatch]);
}

export function useImages(state: any, dispatch: any) {
  return useCallback(async (prompt: string) => {
    if (!prompt.trim() || state.generatingImage) return;
    dispatch({ type: "SET_IMAGE_GEN_ERROR", error: null });
    dispatch({ type: "SET_GENERATING_IMAGE", val: true });

    if (isLocalSandboxRuntime()) {
      const imageUrl = createLocalSandboxImage(prompt, state.imageGenSettings.aspectRatio, state.imageGenSettings.style);
      dispatch({ type: "ADD_GENERATED_IMAGE", image: { url: imageUrl, prompt, source: "local-sandbox-draft" } });
      return;
    }
    
    // Resolve active provider credentials for image generation
    const selectedModelName = state.apiModel || "gemini-2.5-flash";
    const selectedModelEntry = (state.customModels || []).find((m: any) => m.name === selectedModelName);
    const providerName = selectedModelEntry?.provider || "";
    const providerInfo = providerName ? (state.connectedProviders || {})[providerName] : null;
    let providerApiKey = "";
    let providerBaseUrl = "";
    if (providerInfo) {
      if (typeof providerInfo === "object") {
        providerApiKey = providerInfo.apiKey || "";
        providerBaseUrl = providerInfo.baseUrl || "";
      } else {
        providerApiKey = providerInfo;
      }
    }

    try {
      if (!window.museAPI) {
        throw new Error("網頁版尚未設定安全的圖片生成 Gateway；請使用桌面版，或部署伺服器端圖片服務後再試。");
      }
      const data = await window.museAPI.ai.generateImage({ 
        prompt, 
        aspectRatio: state.imageGenSettings.aspectRatio,
        style: state.imageGenSettings.style,
        quality: state.imageGenSettings.quality || "standard",
        provider: providerName,
        providerApiKey: providerApiKey,
        providerBaseUrl: providerBaseUrl,
        model: selectedModelName
      });
      if (data.imageUrl) {
        dispatch({ type: "ADD_GENERATED_IMAGE", image: { url: data.imageUrl, prompt, source: "desktop-provider" } });
      } else {
        throw new Error(data.error || "Generation failed");
      }
    } catch (err: any) {
      console.error(err);
      dispatch({ type: "SET_IMAGE_GEN_ERROR", error: err.message || "圖片生成失敗" });
    }
  }, [state.generatingImage, state.imageGenSettings, state.apiModel, state.customModels, state.connectedProviders, dispatch]);
}
