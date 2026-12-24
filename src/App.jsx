import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { catalogue } from './config';
import { useFlipbook } from './lib/useFlipbook';
import { registerInlineSvg, preloadSvgs } from './lib/svgLoader';
import logoImg from './assets/logo.png';
import Flipbook from './components/Flipbook';
import ContentsModal from './components/ContentsModal';
import ThumbnailsModal from './components/ThumbnailsModal';
import ShareModal from './components/ShareModal';
import VideoPopupModal from './components/VideoPopupModal';
import ImagePopupModal from './components/ImagePopupModal';
import {
  IconBook,
  IconMenu,
  IconGrid,
  IconPlay,
  IconPause,
  IconZoomIn,
  IconZoomOut,
  IconShare,
  IconVolumeOn,
  IconVolumeOff,
  IconFullscreen,
  IconExitFullscreen,
} from './components/icons';

const ZOOM_MIN = 0.75;
const ZOOM_MAX = 2.25;
const ZOOM_STEP = 0.25;
const DEFAULT_AUTOPLAY_MS = 3200;
const AUTOPLAY_OPTIONS = [
  { label: '2s', ms: 2000 },
  { label: '3s', ms: 3200 },
  { label: '5s', ms: 5000 },
  { label: '8s', ms: 8000 },
  { label: '10s', ms: 10000 },
];

export default function App() {
  const [pages] = useState(() => catalogue.pages);

  useEffect(() => {
    return preloadSvgs(pages.map((p) => p.src));
  }, [pages]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onPointerDown = (e) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [mobileMenuOpen]);

  const [tocOpen, setTocOpen] = useState(false);
  const [thumbsOpen, setThumbsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [videoPopup, setVideoPopup] = useState(null);
  const [imagePopup, setImagePopup] = useState(null);
  const [popupShareData, setPopupShareData] = useState(null);

  useEffect(() => {
    const onOpenVideo = (e) => setVideoPopup(e.detail || {});
    const onOpenImage = (e) => setImagePopup(e.detail || {});
    window.addEventListener('statex:open-video', onOpenVideo);
    window.addEventListener('statex:open-image', onOpenImage);
    window.openVideoPopup = (detail) => setVideoPopup(detail || {});
    window.openImagePopup = (detail) => setImagePopup(detail || {});
    return () => {
      window.removeEventListener('statex:open-video', onOpenVideo);
      window.removeEventListener('statex:open-image', onOpenImage);
    };
  }, []);
  const [bgmOn, setBgmOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const bgmRef = useRef(null);
  const [autoplay, setAutoplay] = useState(false);
  const [autoplayMs, setAutoplayMs] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('statex_autoplay_ms'));
      return saved >= 1000 ? saved : DEFAULT_AUTOPLAY_MS;
    } catch {
      return DEFAULT_AUTOPLAY_MS;
    }
  });
  const [zoom, setZoom] = useState(1);
  const [focusGroup, setFocusGroup] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [pageInput, setPageInput] = useState(null);
  const toastTimer = useRef(null);

  const flip = useFlipbook(pages.length, { duration: 860 });
  const flipSoundRef = useRef(null);
  const prevPageKeyRef = useRef(null);

  useEffect(() => {
    const sound = new Audio('/pageflip.mp3');
    sound.volume = 0.55;
    flipSoundRef.current = sound;
    return () => {
      flipSoundRef.current = null;
    };
  }, []);

  useEffect(() => {
    const key = flip.currentPages.join(',');
    if (prevPageKeyRef.current !== null && prevPageKeyRef.current !== key) {
      const sound = flipSoundRef.current;
      if (sound) {
        sound.currentTime = 0;
        sound.play().catch(() => {});
      }
    }
    prevPageKeyRef.current = key;
  }, [flip.currentPages]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const handleDownload = useCallback(() => {
    const idx = Math.max(0, (flip.currentPages[0] || 1) - 1);
    const page = pages[idx] || pages[0];
    if (!page) return;
    const a = document.createElement('a');
    a.href = page.src;
    a.download = `${catalogue.issuer}-${page.title || `page-${idx + 1}`}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(`Downloading ${page.title || `Page ${idx + 1}`}`);
  }, [flip.currentPages, pages, showToast]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}bgm.mp3`);
    audio.loop = true;
    audio.volume = 0.35;
    bgmRef.current = audio;

    let unlocked = false;
    const tryPlay = () => {
      audio
        .play()
        .then(() => {
          unlocked = true;
          setBgmOn(true);
        })
        .catch(() => {
          setBgmOn(false);
        });
    };

    tryPlay();

    const onFirstGesture = () => {
      if (!unlocked) tryPlay();
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true });
    window.addEventListener('keydown', onFirstGesture, { once: true });

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      audio.pause();
      bgmRef.current = null;
    };
  }, []);

  const toggleBgm = useCallback(() => {
    const audio = bgmRef.current;
    if (!audio) return;
    if (bgmOn) {
      audio.pause();
      setBgmOn(false);
    } else {
      audio
        .play()
        .then(() => setBgmOn(true))
        .catch(() => {
          setBgmOn(false);
          showToast('Add public/bgm.mp3 for background music');
        });
    }
  }, [bgmOn, showToast]);

  // Mute BGM while video popup is open, restore when closed
  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return;
    audio.muted = Boolean(videoPopup);
  }, [videoPopup]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Build Table of Contents entries from config or pages list
  const tocEntries = useMemo(() => {
    if (Array.isArray(catalogue.contents) && catalogue.contents.length > 0) {
      return catalogue.contents;
    }
    return pages.map((p, i) => ({
      page: i,
      label: p.title || `Page ${i + 1}`,
      note:
        i === 0
          ? 'Front cover · single page'
          : i === pages.length - 1
          ? 'Back cover · single page'
          : `Page ${i + 1} · soft vector SVG`,
    }));
  }, [pages]);

  // Persist autoplay timer to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('statex_autoplay_ms', String(autoplayMs));
    } catch {
      // ignore storage errors
    }
  }, [autoplayMs]);

  const flipRef = useRef(flip);
  flipRef.current = flip;

  // Autoplay interval
  useEffect(() => {
    if (!autoplay) return;
    const step = () => {
      const f = flipRef.current;
      if (f.isAnimating || zoom !== 1) return;
      if (f.canNext) {
        f.next('br');
      } else {
        f.reset();
      }
    };
    const id = setInterval(step, autoplayMs);
    return () => clearInterval(id);
  }, [autoplay, autoplayMs, zoom]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (tocOpen || shareOpen) return;
      if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName)) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        if (zoom !== 1) {
          showToast('Please reset zoom to 100% to flip / turn pages');
          return;
        }
        if (flip.canNext) flip.next('br');
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        if (zoom !== 1) {
          showToast('Please reset zoom to 100% to flip / turn pages');
          return;
        }
        if (flip.canPrev) flip.prev('bl');
      } else if (e.key === 'Home') {
        e.preventDefault();
        if (zoom !== 1) {
          showToast('Please reset zoom to 100% to flip / turn pages');
          return;
        }
        flip.reset();
      } else if (e.key === 'End') {
        e.preventDefault();
        if (zoom !== 1) {
          showToast('Please reset zoom to 100% to flip / turn pages');
          return;
        }
        flip.goTo(flip.maxTurn);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom((z) => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2)));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setZoom((z) => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2)));
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tocOpen, shareOpen, flip, zoom, showToast]);

  // Ctrl/Cmd + mouse wheel adjusts IDC zoom instead of browser zoom
  useEffect(() => {
    const onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      if (e.deltaY < 0) {
        setZoom((z) => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2)));
      } else if (e.deltaY > 0) {
        setZoom((z) => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2)));
      }
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);

  const zoomIn = () =>
    setZoom((z) => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2)));
  const zoomOut = () =>
    setZoom((z) => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2)));
  const resetZoom = () => setZoom(1);

  const handleSelectToc = (entry) => {
    setAutoplay(false);
    flip.goToPage(entry.page);
    if (entry.target) {
      setFocusGroup(entry.target);
    } else {
      setFocusGroup(null);
    }
  };

  // Allow user to upload custom .svg files directly into the flipbook
  const handleUploadFiles = async (e) => {
    const files = [...(e.target.files || [])].filter(
      (f) => f.name.toLowerCase().endsWith('.svg') || f.type === 'image/svg+xml'
    );
    e.target.value = '';
    if (!files.length) {
      showToast('Please select one or more .svg files');
      return;
    }

    try {
      const added = [];
      for (const file of files) {
        const text = await file.text();
        const key = `uploaded://${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}-${file.name}`;
        registerInlineSvg(key, text);
        const cleanTitle = file.name
          .replace(/\.svg$/i, '')
          .replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
        added.push({ src: key, title: cleanTitle });
      }

      const startIdx = pages.length;
      setPages((prev) => [...prev, ...added]);
      showToast(
        added.length === 1
          ? `Added "${added[0].title}" (vector SVG)`
          : `Added ${added.length} SVG pages`
      );
      setTimeout(() => flip.goToPage(startIdx), 80);
    } catch (err) {
      showToast(err.message || 'Could not load SVG file');
    }
  };

  const currentPageNum = (flip.currentPages[0] ?? 0) + 1;
  const totalPagesStr = String(pages.length).padStart(2, '0');

  const commitPageInput = () => {
    if (pageInput == null) return;
    const num = parseInt(pageInput, 10);
    setPageInput(null);
    if (!Number.isNaN(num) && num >= 1 && num <= pages.length) {
      setAutoplay(false);
      flip.goToPage(num - 1);
    }
  };

  const shareUrl = 'https://statexengg.com/DigitalCatalogue/';

  return (
    <div className="app">
      {/* External Top Bar & Controls (matching For_Desc template) */}
      <header className="topbar">
        <div className="brand">
          <img
            src={logoImg}
            alt="Statex"
            className="brand__logo"
          />
        </div>

        <nav className="toolbar toolbar--center" aria-label="Catalogue controls">
          <button
            type="button"
            className="tool tool--icon"
            onClick={() => setTocOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={tocOpen}
            title="Table of contents"
            aria-label="Table of contents"
          >
            <IconMenu />
          </button>

          <button
            type="button"
            className="tool tool--icon"
            onClick={() => {
              setAutoplay(false);
              flip.goToPage(0);
            }}
            title="Home page"
            aria-label="Home page"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="11 17 6 12 11 7" />
              <polyline points="18 17 13 12 18 7" />
            </svg>
          </button>

          <button
            type="button"
            className="tool tool--icon"
            aria-pressed={autoplay}
            onClick={() => {
              setAutoplay((a) => {
                const nextState = !a;
                showToast(nextState ? 'Autoplay enabled' : 'Autoplay paused');
                return nextState;
              });
            }}
            title={autoplay ? 'Pause autoplay' : 'Start autoplay'}
            aria-label={autoplay ? 'Pause autoplay' : 'Start autoplay'}
          >
            {autoplay ? <IconPause /> : <IconPlay />}
          </button>

          <select
            className="tool"
            value={autoplayMs}
            onChange={(e) => {
              if (e.target.value === 'custom') {
                const raw = window.prompt('Enter autoplay interval in seconds (1 - 60):', String(autoplayMs / 1000));
                if (raw === null) return;
                const secs = Number(raw);
                if (!Number.isFinite(secs) || secs < 1 || secs > 60) {
                  showToast('Please enter a number between 1 and 60 seconds');
                  return;
                }
                const nextMs = Math.round(secs * 1000);
                setAutoplayMs(nextMs);
                showToast(`Autoplay timer: ${secs}s`);
                return;
              }
              const nextMs = Number(e.target.value);
              setAutoplayMs(nextMs);
              showToast(`Autoplay timer: ${nextMs / 1000}s`);
            }}
            title="Autoplay timer"
            aria-label="Autoplay timer"
            style={{
              width: '52px',
              padding: '0 4px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {AUTOPLAY_OPTIONS.map((opt) => (
              <option key={opt.ms} value={opt.ms} style={{ color: '#111827' }}>
                {opt.label}
              </option>
            ))}
            {!AUTOPLAY_OPTIONS.some((opt) => opt.ms === autoplayMs) && (
              <option value={autoplayMs} style={{ color: '#111827' }}>
                {autoplayMs / 1000}s
              </option>
            )}
            <option value="custom" style={{ color: '#111827' }}>
              Custom…
            </option>
          </select>

          <button
            type="button"
            className="tool tool--icon"
            onClick={() => {
              setAutoplay(false);
              flip.goToPage(pages.length);
            }}
            title="Last page"
            aria-label="Last page"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="13 17 18 12 13 7" />
              <polyline points="6 17 11 12 6 7" />
            </svg>
          </button>

          <button
            type="button"
            className="tool tool--icon"
            onClick={() => setThumbsOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={thumbsOpen}
            title="Page thumbnails"
            aria-label="Page thumbnails"
          >
            <IconGrid />
          </button>

          <button
            type="button"
            className="tool tool--icon"
            onClick={toggleBgm}
            aria-pressed={bgmOn}
            title={bgmOn ? 'Mute background music' : 'Play background music'}
            aria-label={bgmOn ? 'Mute background music' : 'Play background music'}
          >
            {bgmOn ? <IconVolumeOn /> : <IconVolumeOff />}
          </button>
        </nav>

        <div className="toolbar toolbar--right">
          <button
            type="button"
            className="tool tool--icon"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? <IconExitFullscreen /> : <IconFullscreen />}
          </button>

          <a
            className="tool tool--icon"
            href={`${import.meta.env.BASE_URL}statex-catalogue.pdf`}
            download="Statex-Digital-Catalogue.pdf"
            title="Download catalogue PDF"
            aria-label="Download catalogue PDF"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </a>

          <button
            type="button"
            className="tool tool--icon"
            onClick={() => setShareOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={shareOpen}
            title="Share catalogue"
            aria-label="Share catalogue"
          >
            <IconShare />
          </button>
        </div>

        {/* Mobile & Tablet Topbar (<= 1024px) */}
        <div className="mobile-topbar" ref={mobileMenuRef}>
          <button
            type="button"
            className="mobile-topbar__btn"
            onClick={() => {
              setMobileMenuOpen(false);
              setTocOpen(true);
            }}
            aria-label="Table of contents"
          >
            <IconMenu />
          </button>

          <img
            src={logoImg}
            alt="Statex"
            className="mobile-topbar__logo"
          />

          <div className="mobile-topbar__right">
            <div className="mobile-topbar__pager">
              <input
                type="text"
                inputMode="numeric"
                className="mobile-topbar__input"
                aria-label="Current page number"
                value={pageInput != null ? pageInput : String(currentPageNum)}
                onFocus={(e) => {
                  setPageInput(String(currentPageNum));
                  e.target.select();
                }}
                onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ''))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.currentTarget.blur();
                  } else if (e.key === 'Escape') {
                    setPageInput(null);
                    e.currentTarget.blur();
                  }
                }}
                onBlur={commitPageInput}
              />
              <span>/ {pages.length}</span>
            </div>
            <button
              type="button"
              className={`mobile-topbar__btn mobile-topbar__more ${mobileMenuOpen ? 'is-open' : ''}`}
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={mobileMenuOpen}
              aria-label="More options"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="12" cy="19" r="2" />
              </svg>
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="mobile-menu" role="menu">
              <button
                type="button"
                className="mobile-menu__item"
                role="menuitem"
                onClick={toggleBgm}
              >
                <span className="mobile-menu__icon">
                  {bgmOn ? <IconVolumeOn /> : <IconVolumeOff />}
                </span>
                <span className="mobile-menu__label">Music</span>
                <span className={`mobile-menu__pill ${bgmOn ? 'is-on' : ''}`}>
                  {bgmOn ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                className="mobile-menu__item"
                role="menuitem"
                onClick={() => {
                  setMobileMenuOpen(false);
                  toggleFullscreen();
                }}
              >
                <span className="mobile-menu__icon">
                  {isFullscreen ? <IconExitFullscreen /> : <IconFullscreen />}
                </span>
                <span className="mobile-menu__label">Fullscreen</span>
                <span className={`mobile-menu__pill ${isFullscreen ? 'is-on' : ''}`}>
                  {isFullscreen ? 'ON' : 'OFF'}
                </span>
              </button>

              <a
                className="mobile-menu__item"
                role="menuitem"
                href={`${import.meta.env.BASE_URL}statex-catalogue.pdf`}
                download="Statex-Digital-Catalogue.pdf"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-menu__icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </span>
                <span className="mobile-menu__label">Download PDF</span>
                <span className="mobile-menu__arrow">›</span>
              </a>

              <button
                type="button"
                className="mobile-menu__item"
                role="menuitem"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShareOpen(true);
                }}
              >
                <span className="mobile-menu__icon">
                  <IconShare />
                </span>
                <span className="mobile-menu__label">Share</span>
                <span className="mobile-menu__arrow">›</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Flipbook Stage */}
      <Flipbook
        pages={pages}
        flip={flip}
        zoom={zoom}
        hardcover={false}
        focusGroup={focusGroup}
        onToast={showToast}
      />

      {/* Floating Page Indicator (bottom-left) */}
      <div className="pager-dock">
        <div className="pager">
          <input
            type="text"
            inputMode="numeric"
            className="pager-input"
            aria-label="Current page number"
            value={
              pageInput != null
                ? pageInput
                : String(currentPageNum)
            }
            onFocus={(e) => {
              setPageInput(String(currentPageNum));
              e.target.select();
            }}
            onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              } else if (e.key === 'Escape') {
                setPageInput(null);
                e.currentTarget.blur();
              }
            }}
            onBlur={commitPageInput}
          />
          <span className="pager-total">/ {totalPagesStr}</span>
          <button
            type="button"
            className="pager-go"
            onClick={commitPageInput}
            aria-label="Go to page"
            title="Go to page"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Floating Zoom Controls (bottom-right) */}
      <div className="zoom-dock-wrap">
        <div className="zoom-dock">
          <div className="zoom-pill">
            <button
              type="button"
              className="tool tool--icon"
              onClick={zoomOut}
              disabled={zoom <= ZOOM_MIN}
              aria-label="Zoom out"
              title="Zoom out (-)"
            >
              <IconZoomOut />
            </button>
            <button
              type="button"
              className="zoom-label"
              onClick={resetZoom}
              title="Reset zoom to 100%"
              style={{ background: 'transparent', border: 0, cursor: 'pointer', color: 'inherit' }}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              className="tool tool--icon"
              onClick={zoomIn}
              disabled={zoom >= ZOOM_MAX}
              aria-label="Zoom in"
              title="Zoom in (+)"
            >
              <IconZoomIn />
            </button>
          </div>
        </div>
        <a
          className="powered-by"
          href="https://www.fist-o.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Powered by Fisto Tech Private Limited
        </a>
      </div>

      {/* Table of Contents Popup Modal */}
      <ContentsModal
        open={tocOpen}
        onClose={() => setTocOpen(false)}
        entries={tocEntries}
        currentPages={flip.currentPages}
        onSelect={handleSelectToc}
      />

      {/* Thumbnails Popup Modal */}
      <ThumbnailsModal
        open={thumbsOpen}
        onClose={() => setThumbsOpen(false)}
        pages={pages}
        currentPages={flip.currentPages}
        onSelect={(pageIdx) => {
          setAutoplay(false);
          flip.goToPage(pageIdx);
        }}
      />

      {/* Share Modal */}
      <ShareModal
        open={shareOpen || Boolean(popupShareData)}
        onClose={() => {
          setShareOpen(false);
          setPopupShareData(null);
        }}
        url={popupShareData?.url || shareUrl}
        title={popupShareData?.title || `${catalogue.issuer} — ${catalogue.title}`}
        description={
          popupShareData?.description ||
          `Explore the interactive ${catalogue.title} (${catalogue.subtitle}) digital flipbook catalogue:`
        }
        toast={showToast}
      />

      {/* Video Popup Modal */}
      <VideoPopupModal
        open={Boolean(videoPopup)}
        onClose={() => setVideoPopup(null)}
        videoUrl={videoPopup?.videoUrl}
        title={videoPopup?.title}
        productId={videoPopup?.productId}
      />

      {/* Image (SVG) Popup Modal */}
      <ImagePopupModal
        open={Boolean(imagePopup)}
        onClose={() => setImagePopup(null)}
        svgSrc={imagePopup?.svgSrc}
        pdfSrc={imagePopup?.pdfSrc}
        title={imagePopup?.title}
        onShare={(url) =>
          setPopupShareData({
            title: imagePopup?.title || `${catalogue.issuer} — ${catalogue.title}`,
            url: typeof url === 'string' && url ? url : shareUrl,
            description: `Check out ${imagePopup?.title || 'this Statex instrument'}:`,
          })
        }
      />

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
