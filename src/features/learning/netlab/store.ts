/**
 * Lab projects, kept only in this browser (localStorage), per signed-in account.
 * shortcut: device-local only; move to a callable-backed store when server saving is approved.
 */
import type { Lab } from "./model.ts";

export type Project = { id: string; name: string; updated: number; taskId?: string; lab: Lab };

const key = (uid: string | undefined) => "peerswap:netlab:v1:" + (uid ?? "guest");

export function loadProjects(uid: string | undefined): Project[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key(uid)) ?? "[]");
    return Array.isArray(parsed) ? (parsed as Project[]) : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser refused to store (private mode, full storage). */
export function saveProject(uid: string | undefined, project: Project): boolean {
  const list = loadProjects(uid).filter(({ id }) => id !== project.id);
  try {
    localStorage.setItem(key(uid), JSON.stringify([project, ...list]));
    return true;
  } catch {
    return false;
  }
}

export function deleteProject(uid: string | undefined, id: string) {
  try {
    localStorage.setItem(key(uid), JSON.stringify(loadProjects(uid).filter((p) => p.id !== id)));
  } catch {
    // Nothing to undo: the list stays as it was.
  }
}
