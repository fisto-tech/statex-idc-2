import React, { useEffect, useRef, useState } from 'react';
import $ from '../vendor/turn.js';
import SvgPage from './SvgPage';
import { IconArrowLeft, IconArrowRight } from './icons';

const PAGE_RATIO = 449 / 558; // width / height

export default function Flipbook({
  pages,
  flip,
  zoom = 1,
  hardcover = false,
  focusGroup,
  onToast,
}) {
  const stageRef = useRef(null);
  const turnContainerRef = useRef(null);
  const [pageSize, setPageSize] = useState({ w: 420, h: 593 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [turningPage, setTurningPage] = useState(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const dragRef = useRef(null);
  const cornerClickRef = useRef(null);
  const isTurnInitRef = useRef(false);

  const {
    isWide,
    canPrev,
    canNext,
    syncPage,
    currentPages,
    spreadMode,
    revealCount,
    turned,
  } = flip;
  const syncPageRef = useRef(syncPage);
  syncPageRef.current = syncPage;
  const initialPageRef = useRef(1);
  initialPageRef.current = (currentPages[0] ?? 0) + 1;

  // 1. Measure and compute aspect ratio responsive sizing
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const padX = isWide ? 88 : 16;
      const padY = isWide ? 8 : 64;
      const availW = Math.max(240, rect.width - padX);
      const availH = Math.max(300, rect.height - padY);

      const cols = isWide ? 2 : 1;
      const maxPageW = availW / cols;
      const maxPageH = availH;

      let h = maxPageH;
      let w = h * PAGE_RATIO;
      if (w > maxPageW) {
        w = maxPageW;
        h = w / PAGE_RATIO;
      }

      const nw = Math.round(w);
      const nh = Math.round(h);
      setPageSize({ w: nw, h: nh });

      // Resize turn.js instance if initialized
      const $el = $(turnContainerRef.current);
      if (isTurnInitRef.current && $el.length && $el.turn('is')) {
        const totalW = isWide ? nw * 2 : nw;
        $el.turn('size', totalW, nh);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    const onBookPointerDown = (e) => {
    cornerClickRef.current = { x: e.clientX, y: e.clientY };
  };

  const onBookPointerUp = (e) => {
    const start = cornerClickRef.current;
    cornerClickRef.current = null;
    if (!start || !turnContainerRef.current) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) return;

    const rect = turnContainerRef.current.getBoundingClientRect();
    const cornerSize = 100 * zoom;
    const inTopOrBottom =
      e.clientY <= rect.top + cornerSize || e.clientY >= rect.bottom - cornerSize;
    if (!inTopOrBottom) return;

    if (e.clientX >= rect.right - cornerSize && canNext) {
      handleNext();
    } else if (e.clientX <= rect.left + cornerSize && canPrev) {
      handlePrev();
    }
  };

  const visibleHalfW =
    (isWide && effectiveSpreadMode === 'spread' ? pageSize.w : pageSize.w / 2) * zoom;
  const navOffset = visibleHalfW + 66;

  return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isWide]);

  // 2. Initialize real turn.js on the book container
  useEffect(() => {
    const $el = $(turnContainerRef.current);
    if (!$el.length) return;

    const totalW = isWide ? pageSize.w * 2 : pageSize.w;
    const totalH = pageSize.h;

    if (!isTurnInitRef.current) {
      $el.turn({
        width: totalW,
        height: totalH,
        page: initialPageRef.current,
        elevation: 60,
        gradients: true,
        duration: 800,
        acceleration: false,
        display: isWide ? 'double' : 'single',
        when: {
          turning: function (e, page) {
            setTurningPage(page);
          },
          turned: function (e, page) {
            setTurningPage(null);
            syncPageRef.current?.(page - 1);
          },
        },
      });
      isTurnInitRef.current = true;
    } else if ($el.turn('is')) {
      $el.turn('display', isWide ? 'double' : 'single');
      $el.turn('size', totalW, totalH);
    }

    const onBookPointerDown = (e) => {
    cornerClickRef.current = { x: e.clientX, y: e.clientY };
  };

  const onBookPointerUp = (e) => {
    const start = cornerClickRef.current;
    cornerClickRef.current = null;
    if (!start || !turnContainerRef.current) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) return;

    const rect = turnContainerRef.current.getBoundingClientRect();
    const cornerSize = 100 * zoom;
    const inTopOrBottom =
      e.clientY <= rect.top + cornerSize || e.clientY >= rect.bottom - cornerSize;
    if (!inTopOrBottom) return;

    if (e.clientX >= rect.right - cornerSize && canNext) {
      handleNext();
    } else if (e.clientX <= rect.left + cornerSize && canPrev) {
      handlePrev();
    }
  };

  const visibleHalfW =
    (isWide && effectiveSpreadMode === 'spread' ? pageSize.w : pageSize.w / 2) * zoom;
  const navOffset = visibleHalfW + 66;

  return () => {
      // destroy on unmount
      if (isTurnInitRef.current && $el.length && $el.turn('is')) {
        try {
          $el.turn('destroy');
        } catch (e) {}
        isTurnInitRef.current = false;
      }
    };
  }, [isWide, pages.length]);

  // 3. Keep turn.js page synchronized when triggered externally (toolbar/toc/autoplay)
  useEffect(() => {
    const $el = $(turnContainerRef.current);
    if (isTurnInitRef.current && $el.length && $el.turn('is')) {
      const targetPage = (currentPages[0] ?? 0) + 1;
      const view = $el.turn('view') || [];
      if (!view.includes(targetPage)) {
        $el.turn('page', targetPage);
      }
    }
  }, [turned, currentPages]);

  // 4. Navigation handlers
  const flipSoundRef = useRef(null);
  const playFlipSound = () => {
    if (!flipSoundRef.current) {
      const audio = new Audio('/pageflip.mp3');
      audio.volume = 0.6;
      flipSoundRef.current = audio;
    }
    flipSoundRef.current.currentTime = 0;
    flipSoundRef.current.play().catch(() => {});
  };

  const handlePrev = () => {
    playFlipSound();
    const $el = $(turnContainerRef.current);
    if ($el.length && $el.turn('is')) {
      $el.turn('previous');
    } else {
      flip.prev();
    }
  };

  const handleNext = () => {
    playFlipSound();
    const $el = $(turnContainerRef.current);
    if ($el.length && $el.turn('is')) {
      $el.turn('next');
    } else {
      flip.next();
    }
  };

  // 5. Highlight targeted SVG group when navigated from TOC
  useEffect(() => {
    if (!focusGroup || !stageRef.current) return;
    const id = focusGroup.replace(/^#/, '');
    const t = setTimeout(() => {
      const node = stageRef.current?.querySelector(`[data-group-id="${id}"]`);
      if (node) {
        node.classList.add('hotspot--focus');
        setTimeout(() => node.classList.remove('hotspot--focus'), 1500);
      }
    }, 120);
    const onBookPointerDown = (e) => {
    cornerClickRef.current = { x: e.clientX, y: e.clientY };
  };

  const onBookPointerUp = (e) => {
    const start = cornerClickRef.current;
    cornerClickRef.current = null;
    if (!start || !turnContainerRef.current) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) return;

    const rect = turnContainerRef.current.getBoundingClientRect();
    const cornerSize = 100 * zoom;
    const inTopOrBottom =
      e.clientY <= rect.top + cornerSize || e.clientY >= rect.bottom - cornerSize;
    if (!inTopOrBottom) return;

    if (e.clientX >= rect.right - cornerSize && canNext) {
      handleNext();
    } else if (e.clientX <= rect.left + cornerSize && canPrev) {
      handlePrev();
    }
  };

  const visibleHalfW =
    (isWide && effectiveSpreadMode === 'spread' ? pageSize.w : pageSize.w / 2) * zoom;
  const navOffset = visibleHalfW + 66;

  return () => clearTimeout(t);
  }, [focusGroup]);

  // Reset pan when zoom returns to 1
  useEffect(() => {
    if (zoom <= 1) {
      setPan({ x: 0, y: 0 });
    }
  }, [zoom]);

  const effectiveSpreadMode = (() => {
    if (!isWide) return 'single';
    if (turningPage != null) {
      if (turningPage === 1) return 'cover';
      if (turningPage === pages.length && pages.length % 2 === 0) return 'back';
      return 'spread';
    }
    return spreadMode;
  })();

  const centerOffset =
    isWide && effectiveSpreadMode === 'cover'
      ? -pageSize.w / 2
      : isWide && effectiveSpreadMode === 'back'
      ? pageSize.w / 2
      : 0;

  // Zoom pan handlers
  const onPointerDown = (e) => {
    if (zoom > 1) {
      dragRef.current = {
        startX: e.clientX - pan.x,
        startY: e.clientY - pan.y,
      };
    }
  };

  const onPointerMove = (e) => {
    if (!dragRef.current || zoom <= 1) return;
    const limitX = pageSize.w * (zoom - 1);
    const limitY = pageSize.h * (zoom - 1) * 0.65;
    const nx = Math.max(-limitX, Math.min(limitX, e.clientX - dragRef.current.startX));
    const ny = Math.max(-limitY, Math.min(limitY, e.clientY - dragRef.current.startY));
    setPan({ x: nx, y: ny });
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const onBookPointerDown = (e) => {
    cornerClickRef.current = { x: e.clientX, y: e.clientY };
  };

  const onBookPointerUp = (e) => {
    const start = cornerClickRef.current;
    cornerClickRef.current = null;
    if (!start || !turnContainerRef.current) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) return;

    const rect = turnContainerRef.current.getBoundingClientRect();
    const cornerSize = 100 * zoom;
    const inTopOrBottom =
      e.clientY <= rect.top + cornerSize || e.clientY >= rect.bottom - cornerSize;
    if (!inTopOrBottom) return;

    if (e.clientX >= rect.right - cornerSize && canNext) {
      handleNext();
    } else if (e.clientX <= rect.left + cornerSize && canPrev) {
      handlePrev();
    }
  };

  const visibleHalfW =
    (isWide && effectiveSpreadMode === 'spread' ? pageSize.w : pageSize.w / 2) * zoom;
  const navOffset = visibleHalfW + 66;

  return (
    <main
      className="stage"
      ref={stageRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ cursor: zoom > 1 ? 'grab' : 'default' }}
    >
      <div className="book-wrap">
        <button
          type="button"
          className="navbtn navbtn--prev"
          onClick={handlePrev}
          disabled={!canPrev}
          aria-label="Previous page"
          title="Previous page (←)"
          style={isWide ? { left: `max(12px, calc(50% - ${navOffset}px))` } : undefined}
        >
          <IconArrowLeft width={22} height={22} />
        </button>

        <div
          className="book-frame"
          style={{
            transform:
              pan.x === 0 && pan.y === 0 && centerOffset === 0 && zoom === 1
                ? 'none'
                : `translate3d(${pan.x + centerOffset}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
        >
          {/* Turn.js Container */}
          <div
            key={`${isWide ? 'double' : 'single'}-${pages.length}`}
            id="turn-book"
            ref={turnContainerRef}
            onPointerDown={onBookPointerDown}
            onPointerUp={onBookPointerUp}
            className={`turn-book ${
              effectiveSpreadMode === 'cover'
                ? 'turn-book--cover'
                : effectiveSpreadMode === 'back'
                ? 'turn-book--back'
                : ''
            } ${hardcover ? 'book--hardcover-enabled' : ''}`}
            style={{
              width: isWide ? pageSize.w * 2 : pageSize.w,
              height: pageSize.h,
            }}
          >
            {pages.map((p, idx) => (
              <div
                key={p.src + idx}
                className={`turn-page-item ${
                  idx % 2 === 1 ? 'turn-page--left' : 'turn-page--right'
                } ${idx === 0 ? 'turn-page--cover' : ''} ${
                  idx === pages.length - 1 ? 'turn-page--back' : ''
                } ${
                  hardcover && (idx === 0 || idx === pages.length - 1)
                    ? 'turn-hardcover'
                    : ''
                }`}
                style={{
                  width: pageSize.w,
                  height: pageSize.h,
                  background: '#f7fafd',
                  overflow: 'hidden',
                  position: 'relative',
                }}  
              >
                <SvgPage
                  src={p.src}
                  label={`Page ${idx + 1} — ${p.title}`}
                  reveal={currentPages.includes(idx)}
                  pendingReveal={!currentPages.includes(idx)}
                  revealTrigger={revealCount}
                  onNavigatePage={(pageIndex) => flip.goToPage(pageIndex)}
                  onOpenPopup={() => setPopupOpen(true)}
                  style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="navbtn navbtn--next"
          onClick={handleNext}
          disabled={!canNext}
          aria-label="Next page"
          title="Next page (→)"
          style={isWide ? { right: `max(12px, calc(50% - ${navOffset}px))` } : undefined}
        >
          <IconArrowRight width={22} height={22} />
        </button>
      </div>

      {popupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="3D Model Coming Soon"
          onClick={() => setPopupOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(8, 33, 58, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 14,
              padding: '28px 32px',
              maxWidth: 380,
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(8, 33, 58, 0.28)',
            }}
          >
            <h3 style={{ margin: '0 0 10px', fontSize: 20, color: '#08213a' }}>
              3D Model Coming Soon
            </h3>
            <p style={{ margin: '0 0 22px', fontSize: 14, color: '#475569', lineHeight: 1.5 }}>
              Interactive 3D view for Lube Containers is currently under development and will be available soon.
            </p>
            <button
              type="button"
              onClick={() => setPopupOpen(false)}
              style={{
                background: '#1565c0',
                color: '#ffffff',
                border: 'none',
                borderRadius: 8,
                padding: '9px 22px',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
