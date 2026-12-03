import React, { useEffect } from 'react';

export default function ContentsModal({ open, onClose, entries, currentPages, onSelect }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="toc-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Table of Contents"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="toc-card">
        <div className="toc-card__head">
          <h2 className="toc-card__title">TABLE OF CONTENTS</h2>
          <button
            type="button"
            className="toc-card__close"
            onClick={onClose}
            aria-label="Close table of contents"
          >
            ×
          </button>
        </div>

        <nav className="toc-card__body" aria-label="Catalogue sections">
          {entries.map((entry, idx) => {
            const active = currentPages.includes(entry.page);
            return (
              <button
                key={`${entry.page}-${entry.label}`}
                type="button"
                className={`toc-card__item ${active ? 'is-active' : ''}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => {
                  onSelect(entry);
                  onClose();
                }}
              >
                <span className="toc-card__num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="toc-card__name">{entry.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
