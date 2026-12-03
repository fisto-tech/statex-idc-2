import React, { useEffect, useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');

export default function VideoPopupModal({ open, onClose, videoUrl, title, productId }) {
  const [fetchedUrl, setFetchedUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setFetchedUrl(null);
      setLoading(false);
      return;
    }
    if (videoUrl || (!productId && !title)) {
      setFetchedUrl(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setFetchedUrl(null);

    const query = productId
      ? `product_id=${encodeURIComponent(productId)}`
      : `name=${encodeURIComponent(title)}`;

    fetch(`http://statexengg.com/DigitalCatalogue/backend/api/public-product-media.php?${query}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const filePath = data?.success ? data?.product?.video?.file_path : null;
        if (filePath) {
          const resolved = /^https?:\/\//i.test(filePath)
            ? filePath
            : `http://statexengg.com/DigitalCatalogue/backend/${filePath.replace(/^\/+/, '')}`;
          setFetchedUrl(resolved);
        } else {
          setFetchedUrl(null);
        }
      })
      .catch(() => {
        if (!cancelled) setFetchedUrl(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, title, productId, videoUrl]);

  if (!open) return null;

  const activeVideoUrl = videoUrl || fetchedUrl;

  return (
    <div
      className="media-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Product Video'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        className="media-modal__close"
        onClick={onClose}
        aria-label="Close video modal"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div className="video-modal__frame">
        {loading ? (
          <div className="video-modal__empty">
            <h3>Loading Video...</h3>
          </div>
        ) : activeVideoUrl ? (
          <video
            src={activeVideoUrl}
            controls
            autoPlay
            playsInline
            className="video-modal__player"
          />
        ) : (
          <div className="video-modal__empty">
            <div className="video-modal__empty-icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            </div>
            <h3>Video Coming Soon</h3>
            <p>
              No video has been uploaded for this instrument yet. Please contact Statex for direct video demonstration.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

