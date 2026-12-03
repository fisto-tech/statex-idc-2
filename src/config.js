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

/**
 * Maps SVG button/product slugs to their exact database product IDs.
 */
export const PRODUCT_ID_MAP = {
  'statex-ultra-unipack-234': 1,
  'statex-robatic-unipack-909': 1,
  'statex-vegum-fully-automatic-high-volume-instrument': 2,
  'vegum-fully-automatic-high-volume-instrument': 2,
  'statex-compact-high-volume-instrument': 3,
  'compact-high-volume-instrument': 3,
  'electrospan': 4,
  'statex-auto-trash-separator': 5,
  'auto-trash-separator-enhanced': 5,
  'statex-supreme-trash-separator': 6,
  'supreme-trash-separator': 6,
  'statex-trash-separator-600': 7,
  'trash-separator-600': 7,
  'statex-trash-separator-400': 8,
  'trash-separator-400': 8,
  'statex-carry-mic-model-400': 9,
  'carry-mic-model-400': 9,
  'statex-digital-fiber-fineness-tester-500-model': 10,
  'digital-fiber-fineness-tester-500-model': 10,
  'statex-fiber-fineness-tester-model-900-all-inbuilt': 11,
  'fiber-fineness-tester-model-900-all-inbuilt': 11,
  'statex-fiber-bundle-strength-tester': 12,
  'fiber-bundle-strength-tester': 12,
  'statex-digital-cellular-moisture-meter': 13,
  'digital-cellular-moisture-meter': 13,
  'moisture-meter-for-cotton-kapas': 14,
  'moisture-meter-for-cotton-bale': 15,
  'statex-mini-ginning-machine': 16,
  'mini-ginning-machine': 16,
  'statex-robotic-hank-analyzer-with-ai-software': 17,
  'robotic-hank-analyzer-with-ai-software': 17,
  'transit-hank-analyzer': 18,
  'transit-hank-analyzer-micromatic': 19,
  'statex-micromatic-wrap-block': 20,
  'micromatic-wrap-block': 20,
  'statex-mechanical-wrap-block': 21,
  'mechanical-wrap-block-with-electronic-counter': 21,
  'statex-yarn-hairiness-tester': 22,
  'yarn-hairiness-tester': 22,
  'statex-weetwo-evenness-tester': 23,
  'weetwo-evenness-tester': 23,
  'statex-evenness-tester-600': 24,
  'evenness-tester-600': 24,
  'statex-csp-table-top': 25,
  'csp-table-top': 25,
  'statex-precision-csp-777': 26,
  'precision-csp-777': 26,
  'statex-combined-csp-789': 27,
  'combined-csp-789': 27,
  'statex-universal-csp-2000': 28,
  'universal-csp-2000': 28,
  'statex-tensostate-junior': 29,
  'tensostate-junior': 29,
  'statex-tensostate-fully-automatic-single-yarn-strength-tester': 30,
  'tensostate-fully-automatic-single-yarn-strength-tester': 30,
  'statex-electronic-lea-strength-tester-505': 31,
  'electronic-lea-strength-tester-505': 31,
  'statex-mechanical-lea-strength-tester-504': 32,
  'mechanical-lea-strengthtester-504': 32,
  'statex-auto-twist-tester-609': 33,
  'auto-twist-tester-609': 33,
  'statex-next-gen-twist-tester': 34,
  'next-gen-twist-tester': 34,
  'statex-multiple-yarn-twist-tester': 35,
  'multiple-yarn-twist-tester': 35,
  'statex-elegant-wrap-reel': 36,
  'elegant-wrap-reel': 36,
  'statex-electro-mechanical-wrap-reel': 37,
  'electro-mechanical-wrap-reel-with-counter': 37,
  'statex-synchronised-yarn-appearance-board-winder': 38,
  'synchronised-yarn-appearance-board-winder': 38,
  'statex-fabric-strength-tester': 39,
  'fabric-strength-tester': 39,
  'statex-motorised-yarn-appearance-board-winder': 40,
  'motorised-yarn-appearance-board-winder': 40,
  'statex-carry-splice-strength-tester': 41,
  'carry-splice-strength-tester': 41,
  'yarn-appearance-board-winder-ecno': 42,
  'lab-data-software-csp': 43,
  'dna-rna-extractor-ht-900-fully-automatic-compact': 44,
  'dna-rna-extractor-ht-900': 44,
  'dna-rna-extractor-ht-400-semi-automatic-compact': 45,
  'dna-rna-extractor-ht-400': 45,
  'statex-tissuelyser-model-600-bead-beater-instrument': 46,
  'tissuelyser-model-600': 46,
  'fully-automatic-pipetting-96': 47,
};
