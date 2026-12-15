import { Check, ArrowRight } from 'lucide-react';
import LandingShell from '@/components/LandingShell';
import HeroSlider from '@/components/landing/HeroSlider';
import { Reveal, CountUp } from '@/components/landing/Motion';
import { PLANS, SITE, BRANDS } from '@/lib/plans';

export const metadata = {
  title: `${SITE.name} || Investment solutions designed with elegance and finesse`,
  description:
    'Online Investment, Cryptocurrencies, Crypto Investment, Deposit, Investment, Earn profit',
};

const SLIDES = [
  {
    image: '/theme/images/vev_slider.jpg',
    title: (
      <>
        Dedicated to <br />
        building professional relationships
      </>
    ),
    text:
      'We are a reputable, professional investment firm committed to operating reliably, ' +
      'independently, transparently and sustainably at all times.',
    cta: { href: '/login', label: 'Invest Now' },
  },
  {
    image: '/theme/images/vev_slider2.jpg',
    title: (
      <>
        Not only reliable, <br /> also result-oriented
      </>
    ),
    text:
      'We strive to simplify our investment process so you have less stress and worry. ' +
      'We manage, administer and control our members investments on a day-to-day basis.',
    cta: { href: '/register', label: 'Join Us' },
  },
  {
    image: '/theme/images/vev_slider3.jpg',
    title: (
      <>
        Tailor-made <br /> Investment Solutions
      </>
    ),
    text:
      'We provide high returns on investment, Your satisfaction matters to us. ' +
      'That is why we go the extra mile for you.',
    cta: { href: '/login', label: 'Invest Now' },
  },
];

const ALL_BRANDS = BRANDS.flat();

export default function LandingPage() {
  return (
    <LandingShell theme={false}>
      <HeroSlider slides={SLIDES} />

      {/* Crypto marks, scrolling */}
      <div className="ax-marquee" aria-label="Supported cryptocurrencies">
        <div className="ax-marquee__track">
          {[...ALL_BRANDS, ...ALL_BRANDS].map((brand, n) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={n} src={`/theme/images/brand/${brand}.png`} alt={n < ALL_BRANDS.length ? brand : ''} aria-hidden={n >= ALL_BRANDS.length} loading="lazy" />
          ))}
        </div>
      </div>

      {/* Real World */}
      <section className="ax-section">
        <div className="ax-wrap ax-world">
          <Reveal className="ax-world__intro">
            <div className="ax-head">
              <p className="ax-head__tag">Investing in a better future</p>
              <h2 className="ax-head__title">We offer strong financial returns</h2>
            </div>
            <p className="ax-lede">
              We maximise the social and financial impact of every investment we make by focussing on innovative
              companies.
            </p>
            <p className="ax-body">
              We offer exceptional financial guidance tailored to international investors&apos; unique needs, working
              collaboratively with you, listening to your needs and aspirations.
            </p>
            <figure className="ax-world__img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/theme/images/vev_home.jpg" alt="" loading="lazy" />
            </figure>
          </Reveal>

          <Reveal className="ax-market" delay={120}>
            <ul>
              {PLANS.map((plan) => (
                <li className="ax-market__row" key={plan.id}>
                  <div className="ax-market__name">
                    <h4>{plan.name}</h4>
                    <p>{plan.note}</p>
                  </div>
                  <div className="ax-market__pct">
                    <CountUp value={plan.percent} />
                    <span className="ax-market__cent">%</span>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* We Improve */}
      <section className="ax-band">
        <div className="ax-band__bg" style={{ backgroundImage: 'url(/theme/images/vev_home_bg.jpg)' }} aria-hidden="true" />
        <div className="ax-wrap ax-band__inner">
          <Reveal className="ax-band__copy">
            <div className="ax-head ax-head--inv">
              <p className="ax-head__tag">Investing for impact &amp; return.</p>
              <h2 className="ax-head__title">Truly independent investment solution for new and expat investors</h2>
            </div>
            <p className="ax-band__text">
              We offer our investors the comfort to invest with us with huge profit expectation. Our investment process
              is guided by a comprehensive set of policies and position statements, We have been able to time the
              market very well and the team has proved to be good at asset selection for our clients.
            </p>
          </Reveal>

          <Reveal className="ax-band__side" delay={120}>
            <div className="ax-band__funded">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/theme/images/vev_home_img.jpg" alt="" loading="lazy" />
              <p>
                At {SITE.name}, you can find an investment plan to suit every <span>need.</span>
              </p>
            </div>
            <ul className="ax-band__points">
              <li>
                <a href="/login" className="ax-pill">
                  <span className="ax-pill__icon"><Check size={16} strokeWidth={3} /></span>
                  Account login
                  <ArrowRight size={18} className="ax-pill__go" />
                </a>
              </li>
              <li>
                <a href="/register" className="ax-pill ax-pill--solid">
                  <span className="ax-pill__icon"><Check size={16} strokeWidth={3} /></span>
                  Create new account
                  <ArrowRight size={18} className="ax-pill__go" />
                </a>
              </li>
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Contact One */}
      <section className="ax-section">
        <div className="ax-wrap ax-provider">
          <Reveal className="ax-provider__copy">
            <div className="ax-head">
              <p className="ax-head__tag">Provider of specialist investment capabilities</p>
              <h2 className="ax-head__title">Investing can be a great way to help grow your money.</h2>
            </div>
            <p className="ax-body">
              All our investment teams - whether in-house or individually branded - operate with discrete investment
              autonomy, according to their investment philosophies. Active investor retention and development by our
              team focussing on high quality investors.
            </p>
            <p className="ax-founder">
              James M. Batista<span>- Co Founder</span>
            </p>
          </Reveal>

          <Reveal className="ax-coins" delay={120}>
            {BRANDS.map((row, r) =>
              row.map((brand, c) => (
                <div className="ax-coins__tile" key={brand} style={{ '--ax-i': r * 3 + c }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/theme/images/brand/${brand}.png`} alt={brand} loading="lazy" />
                </div>
              )),
            )}
          </Reveal>
        </div>
      </section>
    </LandingShell>
  );
}
