/**
 * SVG loading + sanitising + image hover scaling & group/text/button reveal tagging.
 *
 * Pages are fetched as *text* and injected as live <svg> nodes, so the
 * artwork is never rasterised, images scale on hover, and separate entrance
 * reveal animations work for <g> groups, <text>, and buttons.
 */

const cache = new Map();

/** Give every id in the document a page-unique prefix so two pages that both
 *  use id="clip0" or gradient "a" can live in the DOM side-by-side. */
function uniquifyIds(svgEl) {
  const prefix = `p${Math.random().toString(36).slice(2, 8)}-`;
  const map = new Map();

  svgEl.querySelectorAll('[id]').forEach((el) => {
    const old = el.id;
    if (!el.getAttribute('data-group-id')) {
      el.setAttribute('data-group-id', old);
    }
    const next = prefix + old;
    map.set(old, next);
    el.id = next;
  });

  if (!map.size) return;

  const attrRefs = [
    'href',
    'xlink:href',
    'fill',
    'stroke',
    'filter',
    'clip-path',
    'mask',
    'style',
    'marker-start',
    'marker-end',
    'marker-mid',
  ];

  svgEl.querySelectorAll('*').forEach((el) => {
    attrRefs.forEach((a) => {
      const v = el.getAttribute(a);
      if (!v || !v.includes('#')) return;
      let next = v;
      map.forEach((newId, oldId) => {
        next = next
          .split(`#${oldId})`).join(`#${newId})`)
          .split(`#${oldId}"`).join(`#${newId}"`)
          .split(`#${oldId} `).join(`#${newId} `)
          .split(`url(#${oldId})`).join(`url(#${newId})`)
          .split(`#${oldId};`).join(`#${newId};`);
        if (next === `#${oldId}`) next = `#${newId}`;
      });
      if (next !== v) el.setAttribute(a, next);
    });

    if (el.tagName.toLowerCase() === 'style' && el.textContent) {
      let css = el.textContent;
      map.forEach((newId, oldId) => {
        css = css.split(`#${oldId}`).join(`#${newId}`);
      });
      el.textContent = css;
    }
  });
}

/** Remove scripts and inline event handlers from third-party SVG. */
function sanitize(svgEl) {
  svgEl.querySelectorAll('script, foreignObject').forEach((n) => n.remove());
  svgEl.querySelectorAll('*').forEach((el) => {
    [...el.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(attr.name);
      if (
        (name === 'href' || name === 'xlink:href') &&
        /^\s*javascript:/i.test(attr.value)
      ) {
        el.removeAttribute(attr.name);
      }
    });
  });
}

/**
 * Classify elements inside the SVG for:
 *  1. Image hover scaling (`.svg-image-hover` on <image> elements — NO hover scale on <g> groups)
 *  2. Three distinct entrance reveal animations when a page opens:
 *     - `.reveal-group`  for <g> content groups / cards / sections
 *     - `.reveal-text`   for standalone <text> headings / paragraphs / labels
 *     - `.reveal-button` for buttons / CTA pills / badges / standalone accents
 */
const PAGE_LINK_MAP = {
  'page-1': 0, // page 1
  'page-2': 3, // page 4
  'page-3': 5, // page 6
  'automation-icon': 3,
  'automation-text': 3,
  'cotton-icon': 4,
  'cotton-text': 4,
  'yarn-icon': 7,
  'yarn-text': 7,
  'biotech-icon': 12,
  'biotech-text': 12,
};

function tagInteractiveAndReveal(svgEl) {
  // 0. Tag page navigation links (page-1 -> 1, page-2 -> 4, page-3 -> 6)
  //    and popup trigger (page-4 -> 3D model coming soon).
  //    General IDs like image123, group, path, stroke, etc. are ignored.
  svgEl.querySelectorAll('[data-group-id]').forEach((el) => {
    const key = (el.dataset.groupId || '').toLowerCase();
    if (key in PAGE_LINK_MAP) {
      el.classList.add('svg-page-link');
      el.dataset.goToPage = String(PAGE_LINK_MAP[key]);
    } else if (key === 'page-4') {
      el.classList.add('svg-page-link');
      el.dataset.popup = '3d-coming-soon';
    }
  });

  // 1. Tag all <image> elements (and any element with data-role="image" / data-image="true")
  //    plus <rect>/<path>/etc. filled with a <pattern> containing an <image>
  const imageTargets = new Set(
    svgEl.querySelectorAll('image, [data-role="image"], [data-image="true"]')
  );

  svgEl.querySelectorAll('rect, path, circle, ellipse, polygon').forEach((shape) => {
    if (shape.closest('defs, clipPath, mask, pattern, symbol, marker')) return;
    const fill = shape.getAttribute('fill') || '';
    const match = fill.match(/url\(#([^)]+)\)/);
    if (!match) return;
    const ref = svgEl.getElementById(match[1]);
    if (ref && ref.tagName.toLowerCase() === 'pattern' && ref.querySelector('image')) {
      imageTargets.add(shape);
    }
  });

  imageTargets.forEach((img) => {
    if (img.closest('defs, clipPath, mask, pattern, symbol, marker')) return;
    img.classList.add('svg-image-hover');
    if (!img.closest('.reveal-group, .reveal-button')) {
      img.classList.add('reveal-group');
    }
  });

  // 2. Tag <g> groups for entrance reveal ONLY (no group hover animation)
  const allGroups = [...svgEl.querySelectorAll('g')];

  allGroups.forEach((g) => {
    if (g.closest('defs, clipPath, mask, pattern, symbol, marker')) return;
    if (g.dataset.hotspot === 'false') return;
    if (g.children.length === 0) return;

    const rawId = g.dataset.groupId || g.id || '';
    const isButton =
      g.dataset.role === 'button' ||
      /\b(btn|button|cta|badge|pill)\b/i.test(rawId);

    if (isButton) {
      g.classList.add('reveal-button');
      return;
    }

    const childGroups = g.querySelectorAll(':scope > g');
    if (childGroups.length > 0) {
      const hasDirectCardBg = g.querySelector(
        ':scope > rect, :scope > circle, :scope > ellipse, :scope > path, :scope > polygon'
      );
      if (!hasDirectCardBg) {
        return;
      }
    }

    g.classList.add('reveal-group');
  });

  // 3. Tag standalone <text> elements (outside .reveal-group / .reveal-button)
  svgEl.querySelectorAll('text').forEach((txt) => {
    if (txt.closest('defs, clipPath, mask, pattern, symbol, marker')) return;
    if (txt.closest('.reveal-group, .reveal-button')) return;
    txt.classList.add('reveal-text');
  });

  // 4. Tag standalone divider lines / small accent shapes outside groups
  svgEl.querySelectorAll('line').forEach((ln) => {
    if (ln.closest('defs, clipPath, mask, pattern, symbol, marker')) return;
    if (ln.closest('.reveal-group, .reveal-button')) return;
    ln.classList.add('reveal-button');
  });

  // Assign staggered reveal delays per category
  svgEl.querySelectorAll('.reveal-text').forEach((el, idx) => {
    el.style.setProperty('--rev-delay', `${Math.min(260, 20 + idx * 35)}ms`);
  });

  svgEl.querySelectorAll('.reveal-group').forEach((el, idx) => {
    el.style.setProperty('--rev-delay', `${Math.min(340, 60 + idx * 55)}ms`);
  });

  svgEl.querySelectorAll('.reveal-button').forEach((el, idx) => {
    el.style.setProperty('--rev-delay', `${Math.min(380, 120 + idx * 60)}ms`);
  });
}

function prepare(svgEl) {
  sanitize(svgEl);

  if (!svgEl.getAttribute('viewBox')) {
    const w = parseFloat(svgEl.getAttribute('width')) || 800;
    const h = parseFloat(svgEl.getAttribute('height')) || 1130;
    svgEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }

  uniquifyIds(svgEl);
  tagInteractiveAndReveal(svgEl);

  svgEl.removeAttribute('width');
  svgEl.removeAttribute('height');
  svgEl.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svgEl.setAttribute('focusable', 'false');
  svgEl.classList.add('svg-page');

  return svgEl;
}

export async function loadSvg(src) {
  if (cache.has(src)) {
    return prepare(cache.get(src).cloneNode(true));
  }

  const res = await fetch(src);
  if (!res.ok) throw new Error(`Could not load ${src} (${res.status})`);
  const text = await res.text();

  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const parseError = doc.querySelector('parsererror');
  const svg = doc.documentElement;
  if (parseError || !svg || svg.nodeName.toLowerCase() !== 'svg') {
    throw new Error(`${src} is not a valid SVG file`);
  }

  cache.set(src, svg.cloneNode(true));
  return prepare(svg);
}

export function registerInlineSvg(key, svgText) {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  const parseError = doc.querySelector('parsererror');
  const svg = doc.documentElement;
  if (parseError || !svg || svg.nodeName.toLowerCase() !== 'svg') {
    throw new Error('Uploaded file is not a valid SVG document');
  }
  cache.set(key, svg.cloneNode(true));
  return key;
}

export function clearSvgCache() {
  cache.clear();
}

/** Preload and cache SVG pages during browser idle time so flips never stall. */
export function preloadSvgs(urls) {
  if (typeof window === 'undefined' || !Array.isArray(urls)) return () => {};
  let cancelled = false;
  let index = 0;

  const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 120));
  const cancel = window.cancelIdleCallback || clearTimeout;
  let handle = null;

  const step = () => {
    if (cancelled || index >= urls.length) return;
    const src = urls[index++];
    if (src && !cache.has(src)) {
      loadSvg(src).catch(() => {});
    }
    if (index < urls.length) {
      handle = schedule(step);
    }
  };

  handle = schedule(step);
  return () => {
    cancelled = true;
    if (handle !== null) cancel(handle);
  };
}
