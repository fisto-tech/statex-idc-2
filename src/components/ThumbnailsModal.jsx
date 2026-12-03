import React from 'react';
import Modal from './Modal';

export default function ThumbnailsModal({
  open,
  onClose,
  pages,
  currentPages,
  onSelect,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Page thumbnails"
      subtitle={`${pages.length} pages`}
      labelId="thumbs-title"
    >
      <div className="thumbs" role="list" aria-label="Page thumbnails">
        {pages.map((p, idx) => {
          const active = currentPages.includes(idx);
          return (
            <button
              key={p.src + idx}
              type="button"
              className="thumb"
              aria-current={active ? 'true' : undefined}
              onClick={() => {
                onSelect(idx);
                onClose();
              }}
            >
              <div className="thumb__preview">
                <img src={p.src} alt={`Page ${idx + 1}`} loading="lazy" />
              </div>
              <div className="thumb__label">
                <span>{String(idx + 1).padStart(2, '0')}</span>
                <span>{p.title || `Page ${idx + 1}`}</span>
              </div>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

