import React from 'react';
import Modal from './Modal';

export default function ContentsModal({ open, onClose, entries, currentPages, onSelect }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Table of contents"
      subtitle={`${entries.length} sections`}
      labelId="toc-title"
    >
      <nav className="toc" aria-label="Catalogue sections">
        {entries.map((entry) => {
          const active = currentPages.includes(entry.page);
          return (
            <button
              key={`${entry.page}-${entry.label}`}
              className="toc__item"
              aria-current={active ? 'true' : undefined}
              onClick={() => {
                onSelect(entry);
                onClose();
              }}
            >
              <span className="toc__num">{String(entry.page + 1).padStart(2, '0')}</span>
              <span>
                <span className="toc__name">{entry.label}</span>
                <div className="toc__meta">
                  {entry.note || `Page ${entry.page + 1}`}
                </div>
              </span>
              <span aria-hidden="true" style={{ color: '#9dbdd8', fontSize: 16 }}>→</span>
            </button>
          );
        })}
      </nav>
    </Modal>
  );
}
