import React, { useEffect, useRef, useState } from 'react';
import { loadSvg } from '../lib/svgLoader';

/**
 * Renders one catalogue page as an inline, live SVG (never rasterised).
 * When `reveal` is true (on active spread pages), triggers separate staggered
 * reveal animations for <g> groups, standalone <text>, and buttons/accents.
 */
export default function SvgPage({
  src,
  label,
  className = '',
  onReady,
  onNavigatePage,
  onOpenPopup,
  style,
  reveal = false,
  pendingReveal = false,
  revealTrigger = 0,
}) {
  const hostRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    if (!host) return;

    host.innerHTML = '';
    loadSvg(src)
      .then((svg) => {
        if (cancelled || !hostRef.current) return;
        hostRef.current.innerHTML = '';
        hostRef.current.appendChild(svg);
        onReady?.();
      })
      .catch((err) => {
        if (cancelled || !hostRef.current) return;
        const box = document.createElement('div');
        box.className = 'svg-error';
        const strong = document.createElement('strong');
        strong.textContent = 'Page unavailable';
        const span = document.createElement('span');
        span.textContent = err.message;
        box.append(strong, span);
        hostRef.current.replaceChildren(box);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const handleClick = (e) => {
    const popupTarget = e.target.closest('[data-popup]');
    if (popupTarget) {
      e.stopPropagation();
      onOpenPopup?.(popupTarget.dataset.popup);
      return;
    }

    const target = e.target.closest('[data-go-to-page]');
    if (!target) return;
    const pageIndex = parseInt(target.dataset.goToPage, 10);
    if (Number.isNaN(pageIndex)) return;
    e.stopPropagation();
    onNavigatePage?.(pageIndex);
  };

  return (
    <div
      ref={hostRef}
      className={`page-svg ${className}`}
      style={style}
      onClick={handleClick}
      role="img"
      aria-label={label || 'Catalogue page'}
    />
  );
}
