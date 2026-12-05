/** Members sub-routes: "#/members/<path>". Pure: unit tested. */

export type MembersRoute =
  | { page: 'home' }
  | { page: 'pag' }
  | { page: 'topic'; id: 'presence' | 'glory' }
  | { page: 'anointing' }
  | { page: 'tongues' }
  | { page: 'temple' }
  | { page: 'faces' }
  | { page: 'face'; id: string }
  | { page: 'note'; id: string }
  | { page: 'missing' };

export function parseMembersPath(path: string): MembersRoute {
  const parts = path.split('/').filter(Boolean);
  const [a, b] = parts;
  if (!a) return { page: 'home' };
  if (parts.length === 1) {
    if (a === 'pag') return { page: 'pag' };
    if (a === 'presence' || a === 'glory') return { page: 'topic', id: a };
    if (a === 'anointing') return { page: 'anointing' };
    if (a === 'tongues') return { page: 'tongues' };
    if (a === 'temple') return { page: 'temple' };
    if (a === 'faces') return { page: 'faces' };
  }
  if (parts.length === 2 && b && /^[a-z0-9-]+$/.test(b)) {
    if (a === 'faces') return { page: 'face', id: b };
    if (a === 'notes') return { page: 'note', id: b };
  }
  return { page: 'missing' };
}

export const membersHref = (path = ''): string => (path ? `#/members/${path}` : '#/members');
