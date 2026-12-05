/**
 * Renders members rich text from its safe tree form. Only whitelisted tags become elements;
 * anything else renders its text only. Links: members routes, https (new tab) or in-page anchors.
 */

import { createElement, Fragment, type ReactNode } from 'react';
import { safeHref } from '../core/url';
import type { Rich as RichT, RichNode } from './types';
import { useGoToAnchor, type GoToAnchor } from './AnchorContext';

const ALLOWED = new Set([
  'p', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'thead', 'tbody', 'tr', 'th', 'td',
  'hr', 'pre', 'b', 'strong', 'i', 'em', 'br', 'code', 'del', 'small', 'sup', 'sub',
]);

function node(n: RichNode, key: number, go: GoToAnchor): ReactNode {
  if (typeof n === 'string') return n;
  const kids = n.c?.map((c, i) => node(c, i, go));
  if (n.t === 'a' && n.h) {
    if (n.h.startsWith('#/members')) return <a key={key} href={n.h}>{kids}</a>;
    if (n.h.startsWith('@')) {
      const id = n.h.slice(1);
      return (
        <button key={key} type="button" className="linkish" onClick={() => go(id)}>
          {kids}
        </button>
      );
    }
    const href = safeHref(n.h);
    return href ? <a key={key} href={href} target="_blank" rel="noopener noreferrer">{kids}</a> : <Fragment key={key}>{kids}</Fragment>;
  }
  if (n.t === 'q') return <q key={key} className="mq">{kids}</q>;
  if (n.t === 'h1') return <h2 key={key} id={n.id ? `n-${n.id}` : undefined}>{kids}</h2>;
  if (n.t === 'table') return <div key={key} className="tw"><table className="m-table">{kids}</table></div>;
  if (ALLOWED.has(n.t)) {
    const props: Record<string, unknown> = { key };
    if (n.id && /^h[2-6]$/.test(n.t)) props.id = `n-${n.id}`;
    if (n.t === 'th' && kids?.length) props.scope = 'col';
    return createElement(n.t, props, kids);
  }
  return <Fragment key={key}>{kids}</Fragment>;
}

/** Rich text. Use `as` to wrap inline text (e.g. as="p"). */
export function Rich({ nodes, as }: { nodes: RichT | undefined; as?: 'p' | 'span' | 'div' | 'li' }) {
  const go = useGoToAnchor();
  const out = (nodes ?? []).map((n, i) => node(n, i, go));
  return as ? createElement(as, null, out) : <>{out}</>;
}

/** Plain text of rich nodes (for labels, keys and search). */
export function plain(nodes: RichT | undefined): string {
  return (nodes ?? []).map((n) => (typeof n === 'string' ? n : plain(n.c))).join('');
}
