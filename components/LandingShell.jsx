import { VENDOR_CSS, VENDOR_JS, BOOT_JS } from '@/lib/theme-assets';
import LandingBoot from '@/components/LandingBoot';
import SiteHeader from '@/components/landing/SiteHeader';
import SiteFooter from '@/components/landing/SiteFooter';
import { fontVars } from '@/components/landing/fonts';
import '@/components/landing/landing.css';

/**
 * Shared chrome for the public pages: the Alpha Trade header and footer.
 *
 * `theme` (default true) also loads the old Conult theme's stylesheets and
 * scripts, which the inner pages (About, F.A.Q, Terms, Contact) still use for
 * their body content. The home page is built entirely on the new design and
 * passes theme={false}, so it loads none of that jQuery/Bootstrap weight.
 */
export default function LandingShell({ theme = true, children }) {
  return (
    <>
      {theme &&
        VENDOR_CSS.map((href) => (
          <link rel="stylesheet" href={href} key={href} />
        ))}

      {/* Preload the vendor scripts LandingBoot injects after hydration, so the
          download starts during HTML parse instead of after React mounts. */}
      {theme &&
        [...VENDOR_JS, BOOT_JS].map((href) => (
          <link rel="preload" as="script" href={href} key={`pre-${href}`} />
        ))}

      <div className={`ax ${fontVars}${theme ? ' ax--themed' : ''}`}>
        <SiteHeader />
        <main className="ax-main">{children}</main>
        <SiteFooter />
      </div>

      {/* The theme's vendor scripts are loaded after hydration by LandingBoot:
          rendered as markup they would rewrite DOM React owns. */}
      {theme && <LandingBoot />}
    </>
  );
}

/** The breadcrumb banner that opens every inner page. */
export function PageHeader({ title, crumb }) {
  return (
    <section className="page-header">
      <div
        className="page-header-bg"
        style={{ backgroundImage: 'url(/theme/images/page-header-bg.jpg)' }}
      ></div>
      <div className="container">
        <div className="page-header__inner">
          <h2>{title}</h2>
          <ul className="thm-breadcrumb list-unstyled">
            <li>
              <a href="/">Home</a>
            </li>
            <li className="active">{crumb}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
