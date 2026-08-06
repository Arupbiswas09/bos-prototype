import { Source_Sans_3, Source_Serif_4 } from 'next/font/google';

/**
 * ATCON / Business OS — North Sea ops.
 * Body: Source Sans 3 (dense European UI).
 * Display: Source Serif 4 (page titles only — consulting desk, not SaaS Inter).
 */
export const uiFont = Source_Sans_3({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ui',
  display: 'swap',
});

export const displayFont = Source_Serif_4({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display-face',
  display: 'swap',
});

export const fontVariables = `${uiFont.variable} ${displayFont.variable}`;
