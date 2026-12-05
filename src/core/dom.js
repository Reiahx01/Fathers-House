/**
 * Safe DOM building. This is the ONLY place the app creates elements.
 *
 * Rules (enforced here and by scripts/check-safety.mjs):
 * - Text is always set with textContent, never parsed as HTML.
 * - Event handlers come only through the `on` object, never as strings.
 * - URLs on href/src must be https: or same-origin relative.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const BLOCKED_PROPS = new Set(['innerHTML', 'outerHTML', 'srcdoc']);
const URL_ATTRS = new Set(['href', 'src', 'action', 'formaction', 'xlink:href']);

/** Returns true for https: URLs and same-origin relative paths. */
export function isSafeUrl(value) {
  const s = String(value).trim();
  if (s.startsWith('#') || s.startsWith('./') || s.startsWith('../')) return true;
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  try {
    return new URL(s).protocol === 'https:';
  } catch {
    return false;
  }
}

function applyAttrs(node, attrs) {
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (BLOCKED_PROPS.has(key)) throw new Error(`dom: "${key}" is not allowed`);
    if (key === 'on') {
      for (const [evt, fn] of Object.entries(value)) {
        if (typeof fn !== 'function') throw new Error(`dom: handler for "${evt}" must be a function`);
        node.addEventListener(evt, fn);
      }
    } else if (key === 'text') {
      node.textContent = String(value);
    } else if (key === 'dataset') {
      for (const [k, v] of Object.entries(value)) node.dataset[k] = String(v);
    } else if (key === 'style') {
      // Object form only, applied through CSSOM (allowed by the CSP).
      for (const [k, v] of Object.entries(value)) node.style.setProperty(k, String(v));
    } else if (/^on/i.test(key)) {
      throw new Error(`dom: inline handler "${key}" is not allowed; use { on: { ... } }`);
    } else {
      if (URL_ATTRS.has(key) && !isSafeUrl(value)) throw new Error(`dom: unsafe URL in "${key}"`);
      node.setAttribute(key, value === true ? '' : String(value));
    }
  }
}

function appendChildren(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/** Create an HTML element: h('p', { class: 'lead' }, 'Hello'). */
export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  applyAttrs(node, attrs);
  appendChildren(node, children);
  return node;
}

/** Create an SVG element. */
export function s(tag, attrs = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  applyAttrs(node, attrs);
  appendChildren(node, children);
  return node;
}

/** Remove every child of a node. */
export function clear(node) {
  while (node.firstChild) node.firstChild.remove();
  return node;
}

/** Replace a node's children. */
export function replace(node, ...children) {
  clear(node);
  appendChildren(node, children);
  return node;
}

/** Find a required element or fail loudly. */
export function mount(selector, root = document) {
  const node = root.querySelector(selector);
  if (!node) throw new Error(`dom: missing mount point ${selector}`);
  return node;
}

/** Re-run a CSS entrance animation on a node. */
export function refade(node) {
  node.classList.remove('fade');
  void node.offsetWidth; // force reflow so the animation restarts
  node.classList.add('fade');
}
