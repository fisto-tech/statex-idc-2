/**
 * Catalogue configuration.
 * ------------------------------------------------------------------
 * Replace the entries in `pages` with your own SVG files:
 *  1. drop the .svg files into  public/pages/
 *  2. list them here, in reading order
 *  3. keep the `title` short — it is used in the table of contents and
 *     in the share text.
 *
 * Page 1 (the cover) and the last page are shown on their own, centred.
 * Everything in between is shown two-up on desktop and one-up on
 * tablet / phone.
 */
export const catalogue = {
  id: 'azure-2026',
  title: 'Azure Series',
  subtitle: 'Digital Catalogue 2026',
  issuer: 'Atlas',
  edition: 'Volume 01',
  link: typeof window !== 'undefined' ? window.location.href : '',

  // Reading order = flip order.
  pages: [
    { src: '/pages/home-1.svg', title: 'Cover' },
    { src: '/pages/toc-1.svg', title: 'Contents' },
    { src: '/pages/about-1.svg', title: 'About' },
    { src: '/pages/page-4-smple.svg', title: 'Showcase 04' },
    { src: '/pages/page-5-smple.svg', title: 'Showcase 05' },
    { src: '/pages/page-6-smple.svg', title: 'Showcase 06' },
    { src: '/pages/page-7-smple.svg', title: 'Showcase 07' },
    { src: '/pages/contactus-last.svg', title: 'Contact' },
  ],

  /**
   * Optional table of contents. If omitted, one is generated from
   * `pages` automatically.
   * Keys starting with `#` jump to a group inside an SVG, e.g.
   *   { label: 'Meridian lamp', page: 4, target: '#p-meridian' }
   */
  contents: null,
};

export const THEME = {
  brand: '#1565c0',
  brandDark: '#08213a',
};
