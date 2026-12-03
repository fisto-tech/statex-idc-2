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
import homeSvg from './assets/pages/home.svg';
import aboutSvg from './assets/pages/about.svg';
import tocSvg from './assets/pages/toc.svg';
import automationSvg from './assets/pages/automation.svg';
import cottonSvg from './assets/pages/cotton.svg';
import cotton2Svg from './assets/pages/cotton-2.svg';
import cotton3Svg from './assets/pages/cotton-3.svg';
import yarnSvg from './assets/pages/yarn.svg';
import yarn2Svg from './assets/pages/yarn-2.svg';
import yarn3Svg from './assets/pages/yarn-3.svg';
import yarn4Svg from './assets/pages/yarn-4.svg';
import yarn5Svg from './assets/pages/yarn-5.svg';
import bioTechSvg from './assets/pages/bio-tech.svg';
import contactSvg from './assets/pages/contact.svg';

export const catalogue = {
  id: 'statex-2026',
  title: 'Digital Catalogue',
  subtitle: 'Textile Testing & Automation',
  issuer: 'Statex',
  edition: 'Volume 01',
  link: typeof window !== 'undefined' ? window.location.href : '',

  // Reading order = flip order.
  pages: [
    { src: homeSvg, title: 'Cover' },
    { src: aboutSvg, title: 'About' },
    { src: tocSvg, title: 'Contents' },
    { src: automationSvg, title: 'Automation' },
    { src: cottonSvg, title: 'Cotton' },
    { src: cotton2Svg, title: 'Cotton 2' },
    { src: cotton3Svg, title: 'Cotton 3' },
    { src: yarnSvg, title: 'Yarn' },
    { src: yarn2Svg, title: 'Yarn 2' },
    { src: yarn3Svg, title: 'Yarn 3' },
    { src: yarn4Svg, title: 'Yarn 4' },
    { src: yarn5Svg, title: 'Yarn 5' },
    { src: bioTechSvg, title: 'Bio-Tech' },
    { src: contactSvg, title: 'Contact' },
  ],

  /**
   * Optional table of contents. If omitted, one is generated from
   * `pages` automatically.
   * Keys starting with `#` jump to a group inside an SVG, e.g.
   *   { label: 'Meridian lamp', page: 4, target: '#p-meridian' }
   */
  contents: [
    { label: 'Home', page: 0 },
    { label: 'About Us', page: 1 },
    { label: 'Table of Contents', page: 2 },
    { label: 'Automation', page: 3 },
    { label: 'Cotton Testing', page: 4 },
    { label: 'Yarn Testing', page: 7 },
    { label: 'Bio-Tech Instruments', page: 12 },
    { label: 'Contact Us', page: 13 },
  ],
};

export const THEME = {
  brand: '#1565c0',
  brandDark: '#08213a',
};
