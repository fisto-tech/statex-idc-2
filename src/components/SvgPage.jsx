import React, { useEffect, useRef, useState } from 'react';
import { loadSvg } from '../lib/svgLoader';
import { PRODUCT_ID_MAP } from '../config';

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

  const SLUG_ALIASES = {
    'statex-ultra-unipack-234': 'statex-robatic-unipack-909',
    'dna-rna-extractor-ht-900': 'dna-rna-extractor-ht-900-fully-automatic-compact',
    'dna-rna-extractor-ht-400': 'dna-rna-extractor-ht-400-semi-automatic-compact',
    'tissuelyser-model-600': 'statex-tissuelyser-model-600-bead-beater-instrument',
    'auto-trash-separator-enhanced': 'statex-auto-trash-separator',
    'supreme-trash-separator': 'statex-supreme-trash-separator',
    'trash-separator-600': 'statex-trash-separator-600',
    'trash-separator-400': 'statex-trash-separator-400',
    'carry-mic-model-400': 'statex-carry-mic-model-400',
    'digital-fiber-fineness-tester-500-model': 'statex-digital-fiber-fineness-tester-500-model',
    'fiber-fineness-tester-model-900-all-inbuilt': 'statex-fiber-fineness-tester-model-900-all-inbuilt',
    'digital-cellular-moisture-meter': 'statex-digital-cellular-moisture-meter',
    'mini-ginning-machine': 'statex-mini-ginning-machine',
    'fiber-bundle-strength-tester': 'statex-fiber-bundle-strength-tester',
    'vegum-fully-automatic-high-volume-instrument': 'statex-vegum-fully-automatic-high-volume-instrument',
    'compact-high-volume-instrument': 'statex-compact-high-volume-instrument',
    'yarn-hairiness-tester': 'statex-yarn-hairiness-tester',
    'mechanical-wrap-block-with-electronic-counter': 'statex-mechanical-wrap-block',
    'weetwo-evenness-tester': 'statex-weetwo-evenness-tester',
    'csp-table-top': 'statex-csp-table-top',
    'evenness-tester-600': 'statex-evenness-tester-600',
    'precision-csp-777': 'statex-precision-csp-777',
    'universal-csp-2000': 'statex-universal-csp-2000',
    'electronic-lea-strength-tester-505': 'statex-electronic-lea-strength-tester-505',
    'mechanical-lea-strengthtester-504': 'statex-mechanical-lea-strength-tester-504',
    'combined-csp-789': 'statex-combined-csp-789',
    'tensostate-junior': 'statex-tensostate-junior',
    'tensostate-fully-automatic-single-yarn-strength-tester': 'statex-tensostate-fully-automatic-single-yarn-strength-tester',
    'auto-twist-tester-609': 'statex-auto-twist-tester-609',
    'next-gen-twist-tester': 'statex-next-gen-twist-tester',
    'multiple-yarn-twist-tester': 'statex-multiple-yarn-twist-tester',
    'elegant-wrap-reel': 'statex-elegant-wrap-reel',
    'electro-mechanical-wrap-reel-with-counter': 'statex-electro-mechanical-wrap-reel',
    'synchronised-yarn-appearance-board-winder': 'statex-synchronised-yarn-appearance-board-winder',
    'motorised-yarn-appearance-board-winder': 'statex-motorised-yarn-appearance-board-winder',
    'fabric-strength-tester': 'statex-fabric-strength-tester',
    'robotic-hank-analyzer-with-ai-software': 'statex-robotic-hank-analyzer-with-ai-software',
    'micromatic-wrap-block': 'statex-micromatic-wrap-block',
    'transit-hank-analyzer': 'lab-data-software-csp',
  };

  const resolveAssetSlug = (slug) => {
    if (SLUG_ALIASES[slug]) return SLUG_ALIASES[slug];
    const cleaned = slug.replace(/(?:_\d+|\s+\d+)$/, '');
    if (SLUG_ALIASES[cleaned]) return SLUG_ALIASES[cleaned];
    const prefixMatch = Object.keys(SLUG_ALIASES).find((k) => slug.startsWith(k));
    return prefixMatch ? SLUG_ALIASES[prefixMatch] : cleaned;
  };

  const getCategoryFromSrc = (pageSrc) => {
    const lower = (pageSrc || '').toLowerCase();
    if (lower.includes('automation')) return 'automation';
    if (lower.includes('cotton')) return 'cotton';
    if (lower.includes('yarn')) return 'yarn';
    if (lower.includes('bio-tech') || lower.includes('biotech')) return 'bio-tech';
    return 'cotton';
  };

  const slugToTitle = (slug) =>
    slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  const handleClick = (e) => {
    const videoBtn = e.target.closest?.('[data-group-id^="button-"], g[id^="button-"]');
    if (videoBtn) {
      e.stopPropagation();
      const rawId = videoBtn.getAttribute('data-group-id') || videoBtn.id || '';
      const category = getCategoryFromSrc(src);
      const slug = rawId.replace(/^button-/, '');
      const resolvedSlug =
        category === 'automation' && slug === 'vegum-fully-automatic-high-volume-instrument'
          ? 'statex-robatic-unipack-909'
          : resolveAssetSlug(slug);
      const productId = PRODUCT_ID_MAP[resolvedSlug] || PRODUCT_ID_MAP[slug] || null;
      window.openVideoPopup?.({
        productId,
        title: slugToTitle(resolvedSlug),
      });
      return;
    }

    const detailsBtn = e.target.closest?.('[data-group-id^="view-details-"], g[id^="view-details-"]');
    if (detailsBtn) {
      e.stopPropagation();
      const rawId = detailsBtn.getAttribute('data-group-id') || detailsBtn.id || '';
      const category = getCategoryFromSrc(src);
      const rawSlug = rawId.replace(/^view-details-/, '');
      const slug =
        category === 'automation' && rawSlug === 'vegum-fully-automatic-high-volume-instrument'
          ? 'statex-robatic-unipack-909'
          : resolveAssetSlug(rawSlug);
      const base = import.meta.env.BASE_URL || '/';
      const svgSrc =
        category === 'automation' && slug === 'statex-robatic-unipack-909'
          ? [`${base}popup-images/${category}/${slug}.svg`, `${base}popup-images/${category}/${slug}-2.svg`]
          : `${base}popup-images/${category}/${slug}.svg`;
      window.openImagePopup?.({
        title: slugToTitle(rawSlug),
        svgSrc,
        pdfSrc: `${base}pdfs/${category}/${slug}.pdf`,
      });
      return;
    }

    const popupTarget = e.target.closest('[data-popup]');
    if (popupTarget) {
      e.stopPropagation();
      onOpenPopup?.(popupTarget.dataset.popup);
      return;
    }

    const addressEl = e.target.closest?.('[data-group-id="address-group"], #address-group');
    if (addressEl) {
      e.stopPropagation();
      window.open(
        'https://www.google.com/maps/search/?api=1&query=Statex+Electronics+E-49+SIDCO+Industrial+Estate+Kurichi+Coimbatore+641021+India',
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }

    const phoneEl = e.target.closest?.('[data-group-id^="phone-"], [id^="phone-"]');
    if (phoneEl) {
      e.stopPropagation();
      const rawPhoneId = phoneEl.getAttribute('data-group-id') || phoneEl.id || '';
      const num = rawPhoneId.replace(/^phone-/, '').replace(/\s+/g, '');
      window.location.href = `tel:${num}`;
      return;
    }

    const emailEl = e.target.closest?.(
      '[data-group-id="sales.statex@statexengg.com"], [id="sales.statex@statexengg.com"]'
    );
    if (emailEl) {
      e.stopPropagation();
      window.location.href = 'mailto:sales.statex@statexengg.com';
      return;
    }

    const websiteEl = e.target.closest?.(
      '[data-group-id="www.statexengg.com"], [id="www.statexengg.com"]'
    );
    if (websiteEl) {
      e.stopPropagation();
      window.open('https://www.statexengg.com', '_blank', 'noopener,noreferrer');
      return;
    }

    const target = e.target.closest('[data-go-to-page]');
    if (!target) return;
    const pageIndex = parseInt(target.dataset.goToPage, 10);
    if (Number.isNaN(pageIndex)) return;
    e.stopPropagation();
    onNavigatePage?.(pageIndex);
  };

  const handlePointerDown = (e) => {
    if (
      e.target.closest?.(
        '[data-group-id^="button-"], [data-group-id^="view-details-"], g[id^="button-"], g[id^="view-details-"], [data-group-id="address-group"], #address-group, [data-group-id^="phone-"], [id^="phone-"], [data-group-id="sales.statex@statexengg.com"], [id="sales.statex@statexengg.com"], [data-group-id="www.statexengg.com"], [id="www.statexengg.com"]'
      )
    ) {
      e.stopPropagation();
    }
  };

  const isContactPage =
    (src && src.toLowerCase().includes('contact')) ||
    (label && label.toLowerCase().includes('contact'));

  return (
    <div
      className={`page-svg ${reveal ? 'page-svg--reveal' : ''} ${pendingReveal ? 'page-svg--pending' : ''} ${className}`.trim()}
      style={style}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      role="img"
      aria-label={label || 'Catalogue page'}
    >
      <div
        ref={hostRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
      {isContactPage && (
        <iframe
          title="Statex Electronics Location Map"
          src="https://maps.google.com/maps?q=Statex+Electronics,+E-49,+SIDCO+Industrial+Estate,+Kurichi,+Coimbatore,+Tamil+Nadu+641021,+India&t=&z=15&ie=UTF8&iwloc=&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            left: '4.12%',
            top: '70.34%',
            width: '34.97%',
            height: '15.77%',
            border: '1px solid #23B2B9',
            zIndex: 5,
            background: '#f7fafd',
          }}
        />
      )}
    </div>
  );
}
