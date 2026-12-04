import React, { useEffect, useRef, useState } from 'react';
import { IconShare, IconZoomIn, IconZoomOut } from './icons';

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2.5;
const ZOOM_STEP = 0.25;

export default function ImagePopupModal({
  open,
  onClose,
  svgSrc,
  pdfSrc,
  title,
  onShare,
}) {
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef(null);
  const dragState = useRef({ active: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });

  useEffect(() => {
    if (open) {
      setZoom(1);
      setLoading(true);
    }
  }, [open, svgSrc]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP));
      else if (e.key === '-') setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP));
      else if (e.key === '0') setZoom(1);
    };
    window.addEventListener('keydown', onKey);
    const onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.deltaY < 0) {
        setZoom((z) => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2)));
      } else if (e.deltaY > 0) {
        setZoom((z) => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2)));
      }
    };
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onWheel, { capture: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  const getShareUrl = () => {
    if (pdfSrc) {
      const catMatch = pdfSrc.match(/\/pdfs\/([^/]+)\/([^/]+)\.pdf$/i);
      if (catMatch) {
        return `https://www.statexengg.com/DigitalCatalogue/?category=${encodeURIComponent(catMatch[1])}&product=${encodeURIComponent(catMatch[2])}`;
      }
      const match = pdfSrc.match(/\/([^/]+)\.pdf$/i);
      if (match) {
        return `https://www.statexengg.com/DigitalCatalogue/?product=${encodeURIComponent(match[1])}`;
      }
    }
    return window.location.href;
  };

  const handleWhatsApp = () => {
    const productName = title || 'this Statex instrument';
    const shareText = `Hello Statex Team,\n\nI would like to enquire about *${productName}*.\nPlease share the specifications, pricing, and availability.\n\nProduct Link: ${getShareUrl()}`;
    window.open(`https://wa.me/919943022722?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadPdf = () => {
    if (!pdfSrc) return;
    const a = document.createElement('a');
    a.href = pdfSrc;
    const fileName = pdfSrc.split('/').pop() || `${title || 'brochure'}.pdf`;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const images = Array.isArray(svgSrc) ? svgSrc.filter(Boolean) : svgSrc ? [svgSrc] : [];
  const isMultiImage = images.length > 1;

  return (
    <div
      className="media-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Product Details'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        className="media-modal__close"
        onClick={onClose}
        aria-label="Close image modal"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div
        ref={stageRef}
        className="image-modal__stage"
        style={{
          overflow: zoom > 1 || isMultiImage ? 'auto' : 'hidden',
          alignItems: zoom > 1 || isMultiImage ? 'flex-start' : 'center',
          justifyContent: zoom > 1 ? 'flex-start' : 'center',
          ...(isMultiImage ? { overflowY: 'auto', paddingTop: '24px', paddingBottom: '96px' } : {}),
          ...(zoom > 1 ? { cursor: dragging ? 'grabbing' : 'grab' } : {}),
        }}
        onMouseDown={(e) => {
          if (zoom <= 1 || !stageRef.current) return;
          dragState.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            scrollLeft: stageRef.current.scrollLeft,
            scrollTop: stageRef.current.scrollTop,
          };
          setDragging(true);
        }}
        onMouseMove={(e) => {
          if (!dragState.current.active || !stageRef.current) return;
          e.preventDefault();
          stageRef.current.scrollLeft = dragState.current.scrollLeft - (e.clientX - dragState.current.startX);
          stageRef.current.scrollTop = dragState.current.scrollTop - (e.clientY - dragState.current.startY);
        }}
        onMouseUp={() => {
          dragState.current.active = false;
          setDragging(false);
        }}
        onMouseLeave={() => {
          dragState.current.active = false;
          setDragging(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          className="image-modal__canvas"
          style={{
            zoom: zoom,
            margin: 'auto',
            ...(isMultiImage ? { display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' } : {}),
          }}
        >
          {loading && (
            <div className="image-modal__spinner" aria-label="Loading image">
              <div className="image-modal__spinner-ring" />
            </div>
          )}
          {images.map((src, idx) => (
            <img
              key={src + idx}
              src={src}
              alt={`${title || 'Product specification'}${isMultiImage ? ` (${idx + 1}/${images.length})` : ''}`}
              className={`image-modal__img ${loading ? 'is-loading' : ''}`}
              onLoad={() => {
                if (idx === 0) setLoading(false);
              }}
              onError={() => {
                if (idx === 0) setLoading(false);
              }}
              draggable={false}
            />
          ))}
        </div>
      </div>

      {/* Bottom-left Zoom Controls */}
      <div className="image-modal__dock image-modal__dock--left">
        <button
          type="button"
          className="image-modal__btn image-modal__btn--teal"
          onClick={() => setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP))}
          disabled={zoom <= ZOOM_MIN}
          aria-label="Zoom out"
          title="Zoom out (-)"
        >
          <IconZoomOut />
        </button>

        <button
          type="button"
          className="image-modal__zoom-readout"
          onClick={() => setZoom(1)}
          title="Reset zoom (0)"
        >
          {Math.round(zoom * 100)}%
        </button>

        <button
          type="button"
          className="image-modal__btn image-modal__btn--teal"
          onClick={() => setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP))}
          disabled={zoom >= ZOOM_MAX}
          aria-label="Zoom in"
          title="Zoom in (+)"
        >
          <IconZoomIn />
        </button>
      </div>

      {/* Bottom-right Action Controls */}
      <div className="image-modal__dock image-modal__dock--right">
        <button
          type="button"
          className="image-modal__btn image-modal__btn--whatsapp"
          onClick={handleWhatsApp}
          aria-label="Share on WhatsApp"
          title="Share on WhatsApp"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
            <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
          </svg>
        </button>

        <button
          type="button"
          className="image-modal__btn image-modal__btn--teal"
          onClick={() => onShare?.(getShareUrl())}
          aria-label="Share"
          title="Share"
        >
          <IconShare />
        </button>

        {pdfSrc && (
          <button
            type="button"
            className="image-modal__btn image-modal__btn--teal"
            onClick={handleDownloadPdf}
            aria-label="Download PDF"
            title="Download PDF"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

