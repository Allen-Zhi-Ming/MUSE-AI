export type AppEntry = "public-home" | "workspace" | "omnibar";

type AppLocation = Pick<Location, "protocol" | "pathname" | "hash">;

const isWorkspacePath = (pathname: string) =>
  pathname === "/workspace" || pathname.startsWith("/workspace/");

export const resolveAppEntry = (location: AppLocation): AppEntry => {
  if (location.hash === "#/omnibar") return "omnibar";
  if (location.protocol === "file:") return "workspace";
  if (isWorkspacePath(location.pathname)) return "workspace";
  return "public-home";
};

export const requiresWorkspaceSession = (location: AppLocation) =>
  location.protocol !== "file:" && resolveAppEntry(location) === "workspace";

export const getWorkspaceHref = (location: Pick<Location, "protocol">) =>
  location.protocol === "file:" ? "./index.html" : "/workspace";
