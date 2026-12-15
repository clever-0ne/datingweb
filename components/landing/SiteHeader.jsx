'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X, Mail, Phone } from 'lucide-react';
import { SITE } from '@/lib/plans';

const NAV_LINKS = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/faq', 'F.A.Q'],
  ['/terms', 'Terms'],
  ['/register', 'Register'],
  ['/login', 'Login'],
  ['/contact', 'Contact Us'],
];

export default function SiteHeader() {
  const pathname = usePathname() || '/';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.documentElement.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);

  const cls = (href) => {
    const on = href === '/' ? pathname === '/' : pathname.startsWith(href);
    if (href === '/register') return 'ax-nav__cta';
    return on ? 'ax-nav__link is-on' : 'ax-nav__link';
  };

  return (
    <header className={`ax-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="ax-wrap ax-header__bar">
        <a href="/" className="ax-header__logo" aria-label={`${SITE.name} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo.svg" alt={SITE.name} width="120" height="24" />
        </a>

        <nav className="ax-nav" aria-label="Main">
          <ul>
            {NAV_LINKS.map(([href, label]) => (
              <li key={href}>
                <a href={href} className={cls(href)} aria-current={cls(href).includes('is-on') ? 'page' : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button type="button" className="ax-header__toggle" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Menu size={22} />
        </button>
      </div>

      <div className={`ax-drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <button type="button" className="ax-drawer__scrim" tabIndex={-1} aria-label="Close menu" onClick={() => setOpen(false)} />
        <div className="ax-drawer__panel" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="ax-drawer__top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/logo.svg" alt={SITE.name} width="110" height="22" />
            <button type="button" className="ax-drawer__close" aria-label="Close menu" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
              <X size={22} />
            </button>
          </div>
          <ul className="ax-drawer__nav">
            {NAV_LINKS.map(([href, label]) => (
              <li key={href}>
                <a href={href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>{label}</a>
              </li>
            ))}
          </ul>
          <ul className="ax-drawer__contact">
            <li><Mail size={16} /><a href={`mailto:${SITE.email}`} tabIndex={open ? 0 : -1}>{SITE.email}</a></li>
            <li><Phone size={16} /><a href="#" tabIndex={open ? 0 : -1}>{SITE.phone}</a></li>
          </ul>
        </div>
      </div>
    </header>
  );
}
