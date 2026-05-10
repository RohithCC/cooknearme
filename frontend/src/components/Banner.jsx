import React, { useState, useEffect } from 'react'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'

/* ─────────────────────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800;900&display=swap');

  .bnr-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .bnr-root .sora { font-family: 'Sora', sans-serif; }

  .bnr-wrap {
    position: relative;
    overflow: hidden;
    background: linear-gradient(130deg, #0f172a 0%, #1e3a5f 40%, #0f4c75 70%, #1a5276 100%);
    border-radius: 24px;
    min-height: 420px;
  }

  /* Decorative blobs */
  .bnr-blob1 {
    position: absolute; top: -60px; right: 120px;
    width: 320px; height: 320px; border-radius: 50%;
    background: radial-gradient(circle, rgba(99,102,241,.22), transparent 65%);
    pointer-events: none;
    animation: blobFloat1 8s ease-in-out infinite;
  }
  .bnr-blob2 {
    position: absolute; bottom: -40px; left: -40px;
    width: 260px; height: 260px; border-radius: 50%;
    background: radial-gradient(circle, rgba(249,115,22,.18), transparent 65%);
    pointer-events: none;
    animation: blobFloat2 10s ease-in-out infinite 2s;
  }
  .bnr-blob3 {
    position: absolute; top: 50%; left: 35%;
    width: 180px; height: 180px; border-radius: 50%;
    background: radial-gradient(circle, rgba(16,185,129,.1), transparent 65%);
    pointer-events: none;
    transform: translateY(-50%);
    animation: blobFloat1 12s ease-in-out infinite 4s;
  }
  .bnr-grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px);
    background-size: 36px 36px;
    pointer-events: none;
  }
  .bnr-dots {
    position: absolute; top: 0; right: 0;
    width: 220px; height: 220px;
    background-image: radial-gradient(circle, rgba(255,255,255,.1) 1px, transparent 1px);
    background-size: 18px 18px;
    pointer-events: none;
    opacity: .5;
  }

  @keyframes blobFloat1 {
    0%,100% { transform: translateY(0) scale(1); }
    50%      { transform: translateY(-16px) scale(1.06); }
  }
  @keyframes blobFloat2 {
    0%,100% { transform: translateY(0) scale(1); }
    50%      { transform: translateY(14px) scale(1.04); }
  }

  /* Content animations */
  @keyframes slideInLeft {
    from { opacity: 0; transform: translateX(-28px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  .bnr-badge { animation: slideInLeft .5s .05s cubic-bezier(.22,1,.36,1) both; }
  .bnr-h1    { animation: slideInLeft .5s .15s cubic-bezier(.22,1,.36,1) both; }
  .bnr-sub   { animation: slideInLeft .5s .25s cubic-bezier(.22,1,.36,1) both; }
  .bnr-pills { animation: slideInLeft .5s .30s cubic-bezier(.22,1,.36,1) both; }
  .bnr-stats { animation: slideInLeft .5s .36s cubic-bezier(.22,1,.36,1) both; }
  .bnr-btns  { animation: slideInLeft .5s .42s cubic-bezier(.22,1,.36,1) both; }
  .bnr-trust { animation: slideInLeft .5s .48s cubic-bezier(.22,1,.36,1) both; }

  @keyframes slideInRight {
    from { opacity: 0; transform: translateX(32px) translateY(10px); }
    to   { opacity: 1; transform: translateX(0) translateY(0); }
  }
  .bnr-img-wrap { animation: slideInRight .6s .2s cubic-bezier(.22,1,.36,1) both; }

  @keyframes floatImg {
    0%,100% { transform: translateY(0); }
    50%      { transform: translateY(-10px); }
  }
  .bnr-img-float { animation: floatImg 4s ease-in-out infinite; }

  /* CTA buttons */
  .bnr-cta-primary {
    display: inline-flex; align-items: center; gap: 8px;
    background: linear-gradient(135deg, #f97316 0%, #ef4444 100%);
    color: #fff;
    font-size: 14px; font-weight: 900;
    padding: 13px 26px;
    border-radius: 99px;
    border: none; cursor: pointer;
    transition: all .28s ease;
    white-space: nowrap;
    box-shadow: 0 6px 24px rgba(249,115,22,.4);
  }
  .bnr-cta-primary:hover {
    transform: translateY(-3px);
    box-shadow: 0 14px 36px rgba(249,115,22,.5);
  }
  .bnr-cta-primary:active { transform: scale(.97); }

  .bnr-cta-secondary {
    display: inline-flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,.1);
    color: #fff;
    font-size: 14px; font-weight: 800;
    padding: 13px 26px;
    border-radius: 99px;
    border: 2px solid rgba(255,255,255,.25);
    cursor: pointer;
    transition: all .25s ease;
    white-space: nowrap;
    backdrop-filter: blur(8px);
  }
  .bnr-cta-secondary:hover {
    background: rgba(255,255,255,.18);
    border-color: rgba(255,255,255,.5);
    transform: translateY(-2px);
  }
  .bnr-cta-secondary:active { transform: scale(.97); }

  /* Stat chips */
  .bnr-stat-chip {
    display: flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,.08);
    border: 1px solid rgba(255,255,255,.14);
    border-radius: 12px;
    padding: 8px 14px;
    backdrop-filter: blur(6px);
    transition: all .2s;
  }
  .bnr-stat-chip:hover {
    background: rgba(255,255,255,.14);
    transform: translateY(-1px);
  }

  /* Service pills */
  .bnr-svc-pill {
    display: inline-flex; align-items: center; gap: 5px;
    background: rgba(255,255,255,.1);
    border: 1px solid rgba(255,255,255,.15);
    border-radius: 99px;
    padding: 5px 12px;
    font-size: 12px; font-weight: 700; color: rgba(255,255,255,.85);
    backdrop-filter: blur(6px);
    transition: all .2s;
    cursor: pointer;
    white-space: nowrap;
  }
  .bnr-svc-pill:hover {
    background: rgba(249,115,22,.25);
    border-color: rgba(249,115,22,.5);
    color: #fff;
    transform: translateY(-2px);
  }

  /* Gradient shimmer text */
  .grad-text {
    background: linear-gradient(90deg, #fb923c, #fbbf24, #fb923c);
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: shimmer 3.5s linear infinite;
  }
  @keyframes shimmer {
    0%   { background-position: 0% center; }
    100% { background-position: 200% center; }
  }

  /* Floating badges */
  @keyframes badgePop {
    0%  { opacity:0; transform: scale(.7) translateY(10px); }
    60% { transform: scale(1.08) translateY(-2px); }
    100%{ opacity:1; transform: scale(1) translateY(0); }
  }
  .bnr-float-badge {
    animation: badgePop .6s .7s cubic-bezier(.22,1,.36,1) both;
    position: absolute;
  }
  @keyframes pulseRing {
    0%,100% { box-shadow: 0 0 0 0 rgba(16,185,129,.45); }
    50%      { box-shadow: 0 0 0 8px rgba(16,185,129,0); }
  }
  .pulse-ring { animation: pulseRing 2.2s infinite; }

  /* ── IMAGE COLUMN ── */
  /* Hidden on small screens, visible from md up */
  .bnr-img-col {
    display: none;
  }
  @media(min-width: 768px) {
    .bnr-img-col {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      flex-shrink: 0;
      position: relative;
      /* Fixed width at each breakpoint */
      width: 260px;
      align-self: stretch;
    }
  }
  @media(min-width: 1024px) {
    .bnr-img-col { width: 300px; }
  }
  @media(min-width: 1280px) {
    .bnr-img-col { width: 340px; }
  }

  /* Image itself — fills the column height, object-fit keeps it clean */
  .bnr-img-el {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 100%;
    height: 100%;
    max-height: 520px;
    object-fit: contain;
    object-position: bottom center;
    filter: drop-shadow(0 20px 40px rgba(0,0,0,.45));
  }

  /* Mobile: show a slim decorative strip instead */
  .bnr-mobile-img {
    display: block;
    width: 100%;
    max-height: 160px;
    object-fit: cover;
    object-position: top center;
    border-radius: 16px;
    margin-top: 8px;
    opacity: .75;
  }
  @media(min-width: 768px) {
    .bnr-mobile-img { display: none; }
  }
`

const SERVICES = [
  { icon: '🍳', label: 'Cook'        },
  { icon: '🧹', label: 'Maid'        },
  { icon: '🍼', label: 'Babysitter'  },
  { icon: '🤝', label: 'Elder Care'  },
  { icon: '🐾', label: 'Pet Care'    },
]

const STATS = [
  { val: '1,000+', label: 'Verified Helpers', icon: '✅' },
  { val: '4.8★',   label: 'Avg Rating',       icon: '⭐' },
  { val: '50+',    label: 'Areas Covered',     icon: '📍' },
]

/* ─────────────────────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────────────────────── */
const Banner = () => {
  const navigate = useNavigate()
  const [count, setCount] = useState(0)

  useEffect(() => {
    let start = 0
    const end = 1000
    const duration = 1800
    const step = Math.ceil(end / (duration / 16))
    const timer = setInterval(() => {
      start += step
      if (start >= end) { setCount(end); clearInterval(timer) }
      else setCount(start)
    }, 16)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="bnr-root mx-4 md:mx-10 my-10 sm:my-14">
      <style>{STYLES}</style>

      <div className="bnr-wrap px-6 sm:px-8 md:px-10 lg:px-12">

        {/* Decorative layers */}
        <div className="bnr-grid" />
        <div className="bnr-dots" />
        <div className="bnr-blob1" />
        <div className="bnr-blob2" />
        <div className="bnr-blob3" />

        {/* ── Main flex row ── */}
        <div className="relative z-10 flex items-stretch justify-between gap-4 py-10 sm:py-12 md:py-14">

          {/* ── LEFT CONTENT ── */}
          <div className="flex-1 min-w-0 flex flex-col gap-4 justify-center">

            {/* Eyebrow */}
            <div className="bnr-badge">
              <span
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase"
                style={{ background: 'rgba(249,115,22,.18)', border: '1.5px solid rgba(249,115,22,.4)', color: '#fb923c' }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
                Bengaluru's #1 Home Help Platform
              </span>
            </div>

            {/* Headline */}
            <div className="bnr-h1">
              <h2
                className="sora text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight"
                style={{ letterSpacing: '-0.02em' }}
              >
                Book Appointment
                <br />
                With{' '}
                <span className="grad-text">{count.toLocaleString()}+</span>
                <br className="hidden sm:block" />
                {' '}Trusted Helpers
              </h2>
            </div>

            {/* Sub */}
            <p className="bnr-sub text-blue-200 text-sm sm:text-base leading-relaxed max-w-md font-semibold">
              Find background-verified cooks, maids, babysitters &amp; caregivers near you.
              No middlemen. Instant booking. Transparent pricing.
            </p>

            {/* Mobile image — shown only on small screens */}
            <img
              className="bnr-mobile-img"
              src={assets.appointment_img}
              alt="Book home helpers"
            />

            {/* Service pills */}
            <div className="bnr-pills flex flex-wrap gap-2">
              {SERVICES.map(s => (
                <button
                  key={s.label}
                  className="bnr-svc-pill"
                  onClick={() => { navigate('/doctors'); window.scrollTo(0,0); }}
                >
                  <span>{s.icon}</span> {s.label}
                </button>
              ))}
            </div>

            {/* Stat chips */}
            <div className="bnr-stats flex flex-wrap gap-2.5">
              {STATS.map(s => (
                <div key={s.label} className="bnr-stat-chip">
                  <span className="text-base">{s.icon}</span>
                  <div>
                    <p className="sora text-white font-black text-sm leading-none">{s.val}</p>
                    <p className="text-blue-300 text-xs font-semibold mt-0.5">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="bnr-btns flex flex-wrap gap-3 items-center">
              <button
                className="bnr-cta-primary"
                onClick={() => { navigate('/login'); window.scrollTo(0,0); }}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
                Create Free Account
              </button>
              <button
                className="bnr-cta-secondary"
                onClick={() => { navigate('/doctors'); window.scrollTo(0,0); }}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                Browse Helpers
              </button>
            </div>

            {/* Trust line */}
            <p className="bnr-trust text-blue-300/60 text-xs font-semibold flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
              </svg>
              100% Free to join · No hidden charges · Cancel anytime
            </p>
          </div>

          {/* ── RIGHT IMAGE (md and above) ── */}
          <div className="bnr-img-col">
            <div className="bnr-img-wrap w-full h-full relative">

              {/* Glow */}
              <div
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-16 blur-2xl rounded-full pointer-events-none z-0"
                style={{ background: 'rgba(249,115,22,.35)' }}
              />

              {/* Main image — fills column, anchored to bottom */}
              <img
                className="bnr-img-float bnr-img-el"
                src={assets.appointment_img}
                alt="Book home helpers"
              />

              {/* Floating badge 1 — BG Verified */}
              <div className="bnr-float-badge pulse-ring" style={{ top: '16%', left: '-14%', zIndex: 10 }}>
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-black whitespace-nowrap"
                  style={{ background: 'rgba(255,255,255,.97)', boxShadow: '0 8px 24px rgba(0,0,0,.18)', color: '#065f46' }}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                  BG Verified ✅
                </div>
              </div>

              {/* Floating badge 2 — Rating */}
              <div className="bnr-float-badge" style={{ bottom: '30%', right: '-10%', animationDelay: '.85s', zIndex: 10 }}>
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-black whitespace-nowrap"
                  style={{ background: 'rgba(255,255,255,.97)', boxShadow: '0 8px 24px rgba(0,0,0,.18)', color: '#92400e' }}
                >
                  ⭐ 4.8 · 312 reviews
                </div>
              </div>

              {/* Floating badge 3 — Instant Booking */}
              <div className="bnr-float-badge" style={{ top: '52%', left: '-16%', animationDelay: '1s', zIndex: 10 }}>
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-black whitespace-nowrap"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 8px 24px rgba(99,102,241,.35)', color: '#fff' }}
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                  </svg>
                  Instant Booking
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom strip ── */}
        <div
          className="relative z-10 flex flex-wrap items-center justify-between gap-3 py-4"
          style={{ borderTop: '1px solid rgba(255,255,255,.1)' }}
        >
          <div className="flex flex-wrap gap-3 sm:gap-5">
            {[
              { icon: '🔒', text: 'SSL Secured'            },
              { icon: '✅', text: 'Verified Profiles'       },
              { icon: '💯', text: 'Satisfaction Guaranteed' },
              { icon: '📞', text: '24/7 Support'            },
            ].map(t => (
              <span key={t.text} className="flex items-center gap-1.5 text-xs font-bold text-blue-300/70">
                <span>{t.icon}</span> {t.text}
              </span>
            ))}
          </div>
          <button
            className="text-xs font-black text-orange-400 hover:text-orange-300 transition-colors flex items-center gap-1"
            onClick={() => { navigate('/doctors'); window.scrollTo(0,0); }}
          >
            Explore all services
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
            </svg>
          </button>
        </div>

      </div>
    </div>
  )
}

export default Banner