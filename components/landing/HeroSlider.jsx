'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import AiOrb from './AiOrb';

const DELAY = 5000;

export default function HeroSlider({ slides }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);

  const go = useCallback((n) => setI((n + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    timer.current = setTimeout(() => go(i + 1), DELAY);
    return () => clearTimeout(timer.current);
  }, [i, paused, go]);

  return (
    <section
      className="ax-hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="ax-hero__grid" aria-hidden="true" />
      <div className="ax-wrap ax-hero__inner">
        <div className="ax-hero__copy" aria-live="polite">
          <div className="ax-hero__stage">
            {slides.map((s, n) => (
              <div key={n} className={`ax-hero__slide${n === i ? ' is-on' : ''}`} aria-hidden={n !== i}>
                <h1 className="ax-hero__title">{s.title}</h1>
                <p className="ax-hero__text">{s.text}</p>
                <a href={s.cta.href} className="ax-btn ax-btn--lg" tabIndex={n === i ? 0 : -1}>
                  {s.cta.label} <ArrowRight size={18} />
                </a>
              </div>
            ))}
          </div>

          <div className="ax-hero__tabs" role="tablist" aria-label="Slides">
            {slides.map((s, n) => (
              <button
                key={n}
                type="button"
                role="tab"
                aria-selected={n === i}
                aria-label={`Slide ${n + 1}`}
                className={`ax-hero__tab${n === i ? ' is-on' : ''}${paused ? ' is-paused' : ''}`}
                onClick={() => go(n)}
              >
                <span className="ax-hero__thumb" style={{ backgroundImage: `url(${s.image})` }} />
                <span className="ax-hero__bar"><span key={n === i ? `on-${i}` : 'off'} style={{ animationDuration: `${DELAY}ms` }} /></span>
              </button>
            ))}
          </div>
        </div>

        <div className="ax-hero__visual">
          <AiOrb beat={i} />
        </div>
      </div>
    </section>
  );
}
