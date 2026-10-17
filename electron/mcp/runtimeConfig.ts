import path from 'node:path';

export function resolveMcpRoot(rawValue = process.env.MUSE_MCP_ROOT): string | null {
  const value = rawValue?.trim();
  if (!value) return null;

  if (!path.isAbsolute(value)) {
    throw new Error('MUSE_MCP_ROOT must be an absolute path.');
  }

  const normalized = path.normalize(value);
  const filesystemRoot = path.parse(normalized).root;
  if (normalized.toLowerCase() === filesystemRoot.toLowerCase()) {
    throw new Error('MUSE_MCP_ROOT cannot expose a filesystem root.');
  }

  return normalized;
}
