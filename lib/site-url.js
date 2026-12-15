/**
 * Public address of the live site, used for links and images in emails
 * (password reset links included). Server-only.
 *
 * Resolved from trusted configuration, never from the request's Host header
 * (a forged Host would let an attacker receive someone else's reset link):
 *   1. SITE_URL — set this in Vercel to the site's real domain.
 *   2. VERCEL_PROJECT_PRODUCTION_URL — set automatically by Vercel to the
 *      project's production domain.
 *   3. NEXT_PUBLIC_APP_URL, then localhost for local development.
 */
const clean = (u) => String(u || '').trim().replace(/\/+$/, '');

export const SITE_URL =
  clean(process.env.SITE_URL) ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${clean(process.env.VERCEL_PROJECT_PRODUCTION_URL)}` : '') ||
  clean(process.env.NEXT_PUBLIC_APP_URL) ||
  'http://localhost:3000';

/** Logo for emails: PNG, because Gmail/Outlook/Hotmail block SVG images. */
export const EMAIL_LOGO_URL = `${SITE_URL}/assets/alpha-logo-192.png`;
