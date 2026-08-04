export type ProjectFileMap = Record<string, string>;

/**
 * Keeps generated project paths portable for ZIP export while rejecting paths
 * that could escape an archive root.
 */
export function normalizeProjectFilePath(value: string): string {
  return String(value || "")
    .replace(/\\/g, "/")
    .split("/")
    .filter(part => part && part !== "." && part !== ".." && !part.includes(":"))
    .join("/");
}

export function normalizeProjectFileMap(value: unknown): ProjectFileMap {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  return Object.entries(value as Record<string, unknown>).reduce<ProjectFileMap>((files, [rawPath, rawContent]) => {
    const path = normalizeProjectFilePath(rawPath);
    if (path && typeof rawContent === "string") files[path] = rawContent;
    return files;
  }, {});
}

export function isSvgMarkup(value: unknown): value is string {
  return typeof value === "string" && /^\s*<svg[\s>]/i.test(value);
}

/**
 * Uses the exact generated project map whenever it exists. Older single-asset
 * records keep a small, truthful fallback archive instead of fabricated files.
 */
export function getAssetProjectFiles(asset: any): ProjectFileMap {
  const storedFiles = normalizeProjectFileMap(asset?.files);
  if (Object.keys(storedFiles).length > 0) return storedFiles;

  if (isSvgMarkup(asset?.content)) {
    return {
      "muse-vector.svg": asset.content,
      "README.md": `# ${asset?.name || "Muse artwork"}\n\nMuse AI single SVG artwork.`
    };
  }

  const name = String(asset?.name || "Muse asset");
  const content = typeof asset?.content === "string" ? asset.content.trim() : "";
  return {
    "README.md": content
      ? `# ${name}\n\n${content}`
      : `# ${name}\n\nThis asset does not contain exportable project files.`
  };
}
