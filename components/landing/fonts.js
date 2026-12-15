import { Sora, Manrope } from 'next/font/google';

// Self-hosted at build time by next/font; exposed as CSS variables on the
// public pages' wrapper (.ax) so nothing else in the app inherits them.
export const sora = Sora({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--ax-display', display: 'swap' });
export const manrope = Manrope({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--ax-text', display: 'swap' });

export const fontVars = `${sora.variable} ${manrope.variable}`;
