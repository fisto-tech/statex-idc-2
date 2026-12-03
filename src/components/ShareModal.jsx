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

  return (
    <div
      className="ui-share-box show-ui-share-box"
      role="dialog"
      aria-modal="true"
      aria-label="Share this catalogue"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        className="ui-share-close"
        onClick={onClose}
        aria-label="Close share"
        title="Close"
      >
        ×
      </button>

      <div className="ui-share-options">
        {links.map(({ key, label, Icon, href }) => (
          <a
            key={key}
            className="ui-icon"
            href={href}
            target={key === 'em' ? undefined : '_blank'}
            rel={key === 'em' ? undefined : 'noopener noreferrer'}
            title={`Share via ${label}`}
            aria-label={`Share via ${label}`}
          >
            <Icon width={32} height={32} />
          </a>
        ))}
        <button
          type="button"
          className="ui-icon"
          onClick={copy}
          title={copied ? 'Copied!' : 'Copy link'}
          aria-label={copied ? 'Copied!' : 'Copy link'}
        >
          {copied ? <IconCheck width={30} height={30} /> : <IconCopy width={30} height={30} />}
        </button>
      </div>
    </div>
  );
}
