export const isLocalSandboxRuntime = () => {
  if (typeof window === "undefined" || window.museAPI) return false;
  return ["127.0.0.1", "localhost", "::1"].includes(window.location.hostname);
};

/**
 * Deterministic, explicitly labelled offline summary used only for local UI QA.
 * It never claims to be a cloud-model result and never sends user content away.
 */
export function createLocalSandboxSummary(content: string) {
  const chunks = content
    .replace(/\s+/g, " ")
    .split(/[。！？.!?\n]+/)
    .map(value => value.trim())
    .filter(Boolean);
  const highlights = chunks.slice(0, 3);
  const fallback = content.replace(/\s+/g, " ").trim().slice(0, 160);
  const takeaways = highlights.length > 0 ? highlights : [fallback || "尚未提供可整理的內容。"];

  return {
    source: "local-sandbox",
    summary: `${takeaways.slice(0, 2).join("；")}。這是本機離線摘要草稿，未連線雲端模型。`,
    takeaways,
    actionItems: takeaways.slice(0, 3).map((item, index) => `確認第 ${index + 1} 點：「${item.slice(0, 48)}」的下一步與負責人。`)
  };
}
