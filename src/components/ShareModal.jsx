import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import {
  BrandWhatsApp,
  BrandX,
  BrandLinkedIn,
  BrandFacebook,
  BrandTelegram,
  BrandMail,
  IconCopy,
  IconCheck,
} from './icons';

/**
 * Share dialog: copyable link + social share links.
 * Each social URL carries the catalogue link *and* pre-written text, so the
 * post/message is already composed when the network opens.
 */
export default function ShareModal({ open, onClose, url, title, description, toast }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  const pageUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const text = `${title} — ${description}`;
  const enc = encodeURIComponent;

  const links = [
    {
      key: 'wa',
      label: 'WhatsApp',
      cls: 'social--wa',
      Icon: BrandWhatsApp,
      href: `https://wa.me/?text=${enc(`${text} ${pageUrl}`)}`,
    },
    {
      key: 'x',
      label: 'X',
      cls: 'social--x',
      Icon: BrandX,
      href: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(pageUrl)}`,
    },
    {
      key: 'li',
      label: 'LinkedIn',
      cls: 'social--li',
      Icon: BrandLinkedIn,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(pageUrl)}`,
    },
    {
      key: 'fb',
      label: 'Facebook',
      cls: 'social--fb',
      Icon: BrandFacebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${enc(pageUrl)}&quote=${enc(text)}`,
    },
    {
      key: 'tg',
      label: 'Telegram',
      cls: 'social--tg',
      Icon: BrandTelegram,
      href: `https://t.me/share/url?url=${enc(pageUrl)}&text=${enc(text)}`,
    },
    {
      key: 'em',
      label: 'Email',
      cls: 'social--em',
      Icon: BrandMail,
      href: `mailto:?subject=${enc(title)}&body=${enc(`${text}\n\n${pageUrl}`)}`,
    },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
    } catch {
      const el = document.createElement('textarea');
      el.value = pageUrl;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopied(true);
    toast?.('Link copied to clipboard');
    setTimeout(() => setCopied(false), 2200);
  };

  if (!open) return null;

  const cardLinks = links.filter((l) => ['wa', 'x', 'fb', 'li'].includes(l.key));

  return (
    <div
      className="share-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Share Catalogue"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="share-card">
        <div className="share-card__head">
          <h2 className="share-card__title">Share Catalogue</h2>
          <button
            type="button"
            className="share-card__close"
            onClick={onClose}
            aria-label="Close share"
          >
            ×
          </button>
        </div>

        <div className="share-card__body">
          <div className="share-card__label">DOCUMENT URL</div>
          <div className="share-card__url-row">
            <input
              readOnly
              value={pageUrl}
              aria-label="Document URL"
              onFocus={(e) => e.target.select()}
            />
            <button type="button" className="share-card__copy" onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="share-card__divider">
            <span>SEND VIA</span>
          </div>

          <div className="share-card__grid">
            {cardLinks.map(({ key, label, Icon, href }) => (
              <a
                key={key}
                className={`share-card__item share-card__item--${key}`}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => toast?.(`Opening ${label}…`)}
              >
                <Icon width={22} height={22} />
                <span>{key === 'x' ? 'Twitter' : label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
