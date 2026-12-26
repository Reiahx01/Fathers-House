/** Members sub-routes: "#/members/<path>". Pure: unit tested. */

export type MembersRoute =
  | { page: 'home' }
  | { page: 'pag' }
  | { page: 'topic'; id: 'presence' | 'glory' }
  | { page: 'anointing' }
  | { page: 'tongues'; book?: true }
  | { page: 'temple' }
  | { page: 'faces' }
  | { page: 'face'; id: string }
  | { page: 'note'; id: string; n: number }
  | { page: 'wing'; id: string; n: number }
  | { page: 'family'; id?: string }
  | { page: 'divinity' }
  | { page: 'heaven' }
  | { page: 'nine' }
  | { page: 'energy' }
  | { page: 'christhood' }
  | { page: 'flight' }
  | { page: 'light' }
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
    if (a === 'divinity') return { page: 'divinity' };
    if (a === 'heaven') return { page: 'heaven' };
    if (a === 'nine') return { page: 'nine' };
    if (a === 'energy') return { page: 'energy' };
    if (a === 'christhood') return { page: 'christhood' };
    if (a === 'flight') return { page: 'flight' };
    if (a === 'light') return { page: 'light' };
  }
  if (a === 'tongues' && b === 'book' && parts.length === 2) return { page: 'tongues', book: true };
  const slug = (x: string | undefined) => Boolean(x && /^[a-z0-9-]+$/.test(x));
  if (a === 'family' && parts.length === 1) return { page: 'family' };
  if (a === 'family' && parts.length === 2 && slug(b)) return { page: 'family', id: b! };
  const num = (x: string | undefined) => (x && /^[1-9][0-9]{0,2}$/.test(x) ? Number(x) : 0);
  if (parts.length === 2 && slug(b)) {
    if (a === 'faces') return { page: 'face', id: b! };
    if (a === 'notes') return { page: 'note', id: b!, n: 1 };
  }
  if (a === 'notes' && parts.length === 3 && slug(b) && num(parts[2])) return { page: 'note', id: b!, n: num(parts[2]) };
  if (slug(a) && !['faces', 'notes', 'family'].includes(a) && (parts.length === 1 || (parts.length === 2 && num(b)))) return { page: 'wing', id: a, n: num(b) || 1 };
  return { page: 'missing' };
}

export const membersHref = (path = ''): string => (path ? `#/members/${path}` : '#/members');
