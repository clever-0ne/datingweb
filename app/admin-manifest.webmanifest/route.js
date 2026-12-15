import { CONSOLE_PATH } from '@/lib/console';

// Web app manifest for the admin console app ("Alpha Admin"). Its id, scope
// and start_url are the console path, so it installs as a separate app from
// the user one (public/manifest.json, scope "/").
export function GET() {
  const manifest = {
    id: CONSOLE_PATH,
    name: 'Alpha Admin',
    short_name: 'Alpha Admin',
    description: 'Alpha Trade admin console.',
    start_url: CONSOLE_PATH,
    scope: CONSOLE_PATH,
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: '/assets/alpha-logo-192.png?v=2', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/assets/alpha-logo-512.png?v=2', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/assets/alpha-logo-maskable-512.png?v=2', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  return new Response(JSON.stringify(manifest), {
    headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'public, max-age=3600' },
  });
}
