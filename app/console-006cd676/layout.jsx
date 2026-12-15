import ConsoleShell from './ConsoleShell';

// The admin console is its own installable app ("Alpha Admin"), separate from
// the user app: its own manifest here, its own service worker scope and its own
// push keypair (see ConsoleShell and lib/push.js).
export const metadata = {
  title: 'Alpha Admin',
  manifest: '/admin-manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Alpha Admin', statusBarStyle: 'default' },
};

export default function ConsoleLayout({ children }) {
  return <ConsoleShell>{children}</ConsoleShell>;
}
