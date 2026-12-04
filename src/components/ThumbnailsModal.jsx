import React, { useEffect, useMemo } from 'react';

export default function ThumbnailsModal({
  open,
  onClose,
  pages,
  currentPages,
  onSelect,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const spreads = useMemo(() => {
    const list = [];
    if (!pages.length) return list;
    list.push([0]);
    for (let i = 1; i < pages.length; i += 2) {
      if (i + 1 < pages.length - 1) {
        list.push([i, i + 1]);
      } else if (i + 1 === pages.length - 1) {
        list.push([i, i + 1]);
      } else {
        list.push([i]);
      }
    }
    return list;
  }, [pages.length]);

  if (!open) return null;

  return (
    <div
      className="thumbs-dock-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="thumbs-dock"
        role="dialog"
        aria-modal="true"
        aria-label="Page thumbnails"
      >
        <div className="thumbs-dock__header">
          <span className="thumbs-dock__title">PAGE THUMBNAILS</span>
          <button
            type="button"
            className="thumbs-dock__close"
            onClick={onClose}
            aria-label="Close thumbnails"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="thumbs-dock__strip" role="list">
          {spreads.map((pair) => {
            const active = pair.some((idx) => currentPages.includes(idx));
            const label =
              pair.length === 1
                ? `PAGE ${pair[0] + 1}`
                : `PAGE ${pair[0] + 1}-${pair[1] + 1}`;
            return (
              <button
                key={pair.join('-')}
                type="button"
                className={`thumbs-dock__card ${active ? 'is-active' : ''}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => {
                  onSelect(pair[0]);
                  onClose();
                }}
              >
                <div className="thumbs-dock__pages">
                  {pair.map((idx) => {
                    const page = pages[idx];
                    const isDataUri = page?.src?.startsWith('data:');
                    const fileName = !isDataUri && page?.src ? page.src.split('/').pop()?.split('?')[0] : '';
                    const baseName = fileName ? fileName.replace(/-[A-Za-z0-9_-]{8}\.svg$/i, '').replace(/\.svg$/i, '') : '';
                    const thumbSrc = page?.thumbSrc || (baseName ? `${import.meta.env.BASE_URL}thumbnails/${baseName}.webp` : page?.src);
                    return (
                      <img
                        key={idx}
                        src={thumbSrc}
                        alt={`Page ${idx + 1}`}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          if (page?.src && e.currentTarget.src !== page.src) {
                            e.currentTarget.src = page.src;
                          }
                        }}
                      />
                    );
                  })}
                </div>
                <span className="thumbs-dock__label">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
