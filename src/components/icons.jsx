import React from 'react';

const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const IconMenu = (p) => (
  <svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h10" /></svg>
);

export const IconPlay = (p) => (
  <svg {...base} {...p}><path d="M7 4.8v14.4l12-7.2-12-7.2Z" fill="currentColor" stroke="none" /></svg>
);

export const IconPause = (p) => (
  <svg {...base} {...p}><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" /><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" /></svg>
);

export const IconZoomIn = (p) => (
  <svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="M11 8.5v5M8.5 11h5M16 16l4 4" /></svg>
);

export const IconZoomOut = (p) => (
  <svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="M8.5 11h5M16 16l4 4" /></svg>
);

export const IconVolumeOn = (p) => (
  <svg {...base} {...p}><path d="M11 5 6 9H3v6h3l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" /></svg>
);

export const IconVolumeOff = (p) => (
  <svg {...base} {...p}><path d="M11 5 6 9H3v6h3l5 4V5Z" /><path d="m16 9 5 6M21 9l-5 6" /></svg>
);

export const IconFullscreen = (p) => (
  <svg {...base} {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
);

export const IconExitFullscreen = (p) => (
  <svg {...base} {...p}><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /></svg>
);

export const IconShare = (p) => (
  <svg {...base} {...p}><circle cx="17.5" cy="5.5" r="2.6" /><circle cx="6.5" cy="12" r="2.6" /><circle cx="17.5" cy="18.5" r="2.6" /><path d="M9 10.8l6-3.6M9 13.2l6 3.6" /></svg>
);

export const IconClose = (p) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
);

export const IconArrowLeft = (p) => (
  <svg {...base} {...p}><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>
);

export const IconArrowRight = (p) => (
  <svg {...base} {...p}><path d="M9.5 5.5 16 12l-6.5 6.5" /></svg>
);

export const IconCopy = (p) => (
  <svg {...base} {...p}><rect x="9" y="9" width="11" height="11" rx="2.4" /><path d="M15 6.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h.5" /></svg>
);

export const IconCheck = (p) => (
  <svg {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

export const IconBook = (p) => (
  <svg {...base} {...p}><path d="M12 6.5C10.4 5.2 8.3 4.6 5 4.6v13c3.3 0 5.4.6 7 1.9 1.6-1.3 3.7-1.9 7-1.9v-13c-3.3 0-5.4.6-7 1.9Z" /><path d="M12 6.5v13" /></svg>
);

export const IconGlobe = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8" /><path d="M4.4 9.5h15.2M4.4 14.5h15.2M12 4a15 15 0 0 1 0 16 15 15 0 0 1 0-16Z" /></svg>
);

export const IconUpload = (p) => (
  <svg {...base} {...p}><path d="M12 15V4m0 0-4.2 4.2M12 4l4.2 4.2" /><path d="M4.5 15.5v2.3A2.2 2.2 0 0 0 6.7 20h10.6a2.2 2.2 0 0 0 2.2-2.2v-2.3" /></svg>
);

export const IconGrid = (p) => (
  <svg {...base} {...p}><rect x="4" y="4" width="6.5" height="6.5" rx="1.4" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" /></svg>
);

export const IconMusic = (p) => (
  <svg {...base} {...p}><path d="M9 18V5l10-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></svg>
);

export const IconMaximize = (p) => (
  <svg {...base} {...p}><path d="M8 4H5a1 1 0 0 0-1 1v3M16 4h3a1 1 0 0 1 1 1v3M8 20H5a1 1 0 0 1-1-1v-3M16 20h3a1 1 0 0 0 1-1v-3" /></svg>
);

export const IconMinimize = (p) => (
  <svg {...base} {...p}><path d="M4 8h3a1 1 0 0 0 1-1V4M20 8h-3a1 1 0 0 1-1-1V4M4 16h3a1 1 0 0 1 1 1v3M20 16h-3a1 1 0 0 0-1 1v3" /></svg>
);

/* ---------------------------------------------------------- social marks */

const brandBase = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'currentColor',
  'aria-hidden': true,
};

export const BrandWhatsApp = (p) => (
  <svg {...brandBase} {...p}>
    <path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.4.5-.6.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.7-.9-2.3-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2 0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.9 4.5 4 2.2.9 2.7.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3Z" />
    <path d="M12.05 2.2a9.8 9.8 0 0 0-8.3 14.9L2.2 22l5-1.5a9.8 9.8 0 1 0 4.85-18.3Zm0 1.8a8 8 0 0 1 0 16 8 8 0 0 1-4.3-1.25l-.35-.22-3 .9.92-2.9-.24-.37A8 8 0 0 1 12.05 4Z" />
  </svg>
);

export const BrandX = (p) => (
  <svg {...brandBase} {...p}>
    <path d="M17.3 3h3.05l-6.66 7.6L21.5 21h-6.1l-4.3-5.6L5.9 21H2.85l7.12-8.14L2.5 3h6.25l4 5.3L17.3 3Zm-1.07 16.2h1.7L7.85 4.7H6.03l10.2 14.5Z" />
  </svg>
);

export const BrandLinkedIn = (p) => (
  <svg {...brandBase} {...p}>
    <path d="M6.94 8.5H3.6V21h3.34V8.5ZM5.27 3a1.94 1.94 0 1 0 0 3.88 1.94 1.94 0 0 0 0-3.88ZM20.4 13.9c0-3.36-1.8-4.92-4.2-4.92a3.63 3.63 0 0 0-3.3 1.8V8.5H9.56V21h3.34v-6.68c0-1.6.6-2.54 1.98-2.54 1.32 0 1.85.94 1.85 2.54V21h3.34l.33-7.1Z" />
  </svg>
);

export const BrandFacebook = (p) => (
  <svg {...brandBase} {...p}>
    <path d="M13.5 21v-8.2h2.8l.42-3.25H13.5V7.47c0-.94.26-1.58 1.6-1.58h1.72V2.98c-.3-.04-1.33-.13-2.53-.13-2.5 0-4.22 1.53-4.22 4.34v2.36H7.26v3.25h2.8V21h3.44Z" />
  </svg>
);

export const BrandTelegram = (p) => (
  <svg {...brandBase} {...p}>
    <path d="M21.7 4.3 18.9 19c-.2 1-.8 1.2-1.6.75l-4.4-3.25-2.13 2.05c-.24.24-.44.44-.88.44l.32-4.5 8.2-7.4c.36-.32-.08-.5-.55-.18L6.7 12.1l-4.34-1.36c-.94-.3-.96-.94.2-1.4L20.2 3.1c.78-.28 1.46.19 1.5 1.2Z" />
  </svg>
);

export const BrandMail = (p) => (
  <svg {...base} {...p}><rect x="3" y="5.5" width="18" height="13" rx="2.4" /><path d="m3.8 7 7.3 5.4c.5.4 1.3.4 1.8 0L20.2 7" /></svg>
);
