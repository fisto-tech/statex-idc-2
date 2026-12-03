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
  id: 'statex-2026',
  title: 'Digital Catalogue',
  subtitle: 'Textile Testing & Automation',
  issuer: 'Statex',
  edition: 'Volume 01',
  link: typeof window !== 'undefined' ? window.location.href : '',

  // Reading order = flip order.
  pages: [
    { src: '/pages/home.svg', title: 'Cover' },
    { src: '/pages/about.svg', title: 'About' },
    { src: '/pages/toc.svg', title: 'Contents' },
    { src: '/pages/automation.svg', title: 'Automation' },
    { src: '/pages/cotton.svg', title: 'Cotton' },
    { src: '/pages/cotton-2.svg', title: 'Cotton 2' },
    { src: '/pages/cotton-3.svg', title: 'Cotton 3' },
    { src: '/pages/yarn.svg', title: 'Yarn' },
    { src: '/pages/yarn-2.svg', title: 'Yarn 2' },
    { src: '/pages/yarn-3.svg', title: 'Yarn 3' },
    { src: '/pages/yarn-4.svg', title: 'Yarn 4' },
    { src: '/pages/yarn-5.svg', title: 'Yarn 5' },
    { src: '/pages/bio-tech.svg', title: 'Bio-Tech' },
    { src: '/pages/contact.svg', title: 'Contact' },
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
