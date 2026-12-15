import { Phone } from 'lucide-react';
import { SITE } from '@/lib/plans';
import NewsletterForm from '@/components/NewsletterForm';

export default function SiteFooter() {
  return (
    <footer className="ax-footer">
      <div className="ax-wrap">
        <div className="ax-footer__top">
          <div className="ax-footer__brand">
            <a href="/" aria-label={`${SITE.name} home`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ax-footer__logo" src="/assets/logo.svg" alt={SITE.name} width="132" height="26" />
            </a>
            <p className="ax-footer__text">
              Our commitment to high-quality investment returns, ensures our clients can make valuable returns in a
              rapidly evolving business environment.
            </p>
            <div className="ax-footer__news">
              <h5>Contact us for investment products and services</h5>
              <NewsletterForm />
            </div>
          </div>

          <div className="ax-footer__cols">
            <div>
              <h3>Explore</h3>
              <ul>
                <li><a href="/">Home</a></li>
                <li><a href="/about">About</a></li>
                <li><a href="/faq">F.A.Q</a></li>
                <li><a href="/register">Create Account</a></li>
                <li><a href="/login">Account Login</a></li>
              </ul>
            </div>
            <div>
              <h3>Links</h3>
              <ul>
                <li><a href="/terms">Privacy Policy</a></li>
                <li><a href="/terms">Terms Of Service</a></li>
                <li><a href="/contact">Contact Us</a></li>
              </ul>
            </div>
            <div className="ax-footer__contact">
              <h3>Contact</h3>
              <p>{SITE.address}</p>
              <p className="ax-footer__call">Call Anytime</p>
              <a href="#" className="ax-footer__phone"><Phone size={16} /> {SITE.phone}</a>
            </div>
          </div>
        </div>

        <div className="ax-footer__bottom">
          <p>&copy; 2025 Copyrights all right reserved. <a href="/">{SITE.name}</a></p>
        </div>
      </div>
    </footer>
  );
}
