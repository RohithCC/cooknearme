import React, { useState } from 'react'
import { assets } from '../assets/assets'
import { Link } from 'react-router-dom'

/* ─────────────────────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800&display=swap');

  .ftr-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .ftr-root .sora { font-family: 'Sora', sans-serif; }

  /* Dark gradient background */
  .ftr-bg {
    background: linear-gradient(160deg, #0f172a 0%, #1a2340 55%, #0f2d4a 100%);
    position: relative;
    overflow: hidden;
  }

  /* Decorative mesh */
  .ftr-mesh-1 {
    position: absolute; top: -80px; right: -80px;
    width: 360px; height: 360px; border-radius: 50%;
    background: radial-gradient(circle, rgba(99,102,241,.18), transparent 70%);
    pointer-events: none;
  }
  .ftr-mesh-2 {
    position: absolute; bottom: 40px; left: -60px;
    width: 280px; height: 280px; border-radius: 50%;
    background: radial-gradient(circle, rgba(249,115,22,.12), transparent 70%);
    pointer-events: none;
  }
  .ftr-mesh-3 {
    position: absolute; top: 50%; left: 40%;
    width: 200px; height: 200px; border-radius: 50%;
    background: radial-gradient(circle, rgba(16,185,129,.08), transparent 70%);
    pointer-events: none;
    transform: translateY(-50%);
  }

  /* Divider */
  .ftr-divider {
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,.12), rgba(99,102,241,.3), rgba(255,255,255,.12), transparent);
  }

  /* Link hover */
  .ftr-link {
    color: #94a3b8;
    font-size: 13.5px;
    font-weight: 600;
    text-decoration: none;
    transition: all .2s ease;
    display: flex; align-items: center; gap: 6px;
    padding: 3px 0;
  }
  .ftr-link:hover {
    color: #fff;
    padding-left: 6px;
  }
  .ftr-link::before {
    content: '';
    width: 0; height: 1.5px;
    background: linear-gradient(90deg, #6366f1, #a855f7);
    border-radius: 99px;
    transition: width .2s ease;
    flex-shrink: 0;
  }
  .ftr-link:hover::before { width: 12px; }

  /* Social btn */
  .social-btn {
    width: 38px; height: 38px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    transition: all .25s cubic-bezier(.22,1,.36,1);
    cursor: pointer; border: 1.5px solid rgba(255,255,255,.1);
    flex-shrink: 0;
  }
  .social-btn:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 24px rgba(0,0,0,.3);
    border-color: transparent;
  }

  /* Service tag pills */
  .svc-pill {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 11.5px; font-weight: 700;
    padding: 4px 10px; border-radius: 20px;
    border: 1px solid rgba(255,255,255,.1);
    color: #94a3b8;
    background: rgba(255,255,255,.04);
    transition: all .2s ease;
    cursor: default;
    white-space: nowrap;
  }
  .svc-pill:hover {
    background: rgba(99,102,241,.15);
    border-color: rgba(99,102,241,.4);
    color: #c7d2fe;
    transform: translateY(-1px);
  }

  /* Newsletter */
  .nl-input {
    background: rgba(255,255,255,.07);
    border: 1.5px solid rgba(255,255,255,.12);
    border-radius: 12px;
    color: #fff;
    font-size: 13px; font-weight: 600;
    padding: 10px 14px;
    outline: none;
    transition: border-color .2s, background .2s;
    width: 100%;
    font-family: 'Nunito', sans-serif;
  }
  .nl-input::placeholder { color: #64748b; }
  .nl-input:focus {
    border-color: #6366f1;
    background: rgba(99,102,241,.08);
  }
  .nl-btn {
    background: linear-gradient(135deg, #f97316 0%, #ef4444 100%);
    border: none; border-radius: 10px;
    color: #fff; font-size: 12px; font-weight: 800;
    padding: 10px 16px; cursor: pointer;
    transition: all .2s ease; white-space: nowrap;
    font-family: 'Nunito', sans-serif;
    flex-shrink: 0;
  }
  .nl-btn:hover {
    opacity: .9; transform: translateY(-1px);
    box-shadow: 0 8px 20px rgba(249,115,22,.35);
  }

  /* Bottom bar */
  .ftr-bottom {
    background: rgba(0,0,0,.25);
    border-top: 1px solid rgba(255,255,255,.07);
  }

  /* Trust badges */
  .trust-badge {
    display: flex; align-items: center; gap: 6px;
    font-size: 12px; font-weight: 700; color: #64748b;
  }
  .trust-badge .dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 6px #10b981;
    flex-shrink: 0;
  }

  /* Heading underline */
  .ftr-heading {
    font-size: 13px; font-weight: 900;
    color: #f1f5f9;
    letter-spacing: .08em;
    text-transform: uppercase;
    margin-bottom: 18px;
    display: flex; align-items: center; gap-8px;
  }
  .ftr-heading::after {
    content: '';
    display: block; height: 2px; width: 28px; border-radius: 99px;
    background: linear-gradient(90deg, #6366f1, #a855f7);
    margin-top: 6px;
  }

  /* Stat box */
  .ftr-stat {
    text-align: center;
    padding: 12px 8px;
    background: rgba(255,255,255,.04);
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 14px;
    transition: all .2s;
  }
  .ftr-stat:hover {
    background: rgba(99,102,241,.1);
    border-color: rgba(99,102,241,.25);
    transform: translateY(-2px);
  }

  /* App store badges */
  .app-badge {
    display: flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,.07);
    border: 1.5px solid rgba(255,255,255,.12);
    border-radius: 12px;
    padding: 8px 14px;
    cursor: pointer;
    transition: all .2s;
    text-decoration: none;
  }
  .app-badge:hover {
    background: rgba(255,255,255,.12);
    border-color: rgba(255,255,255,.25);
    transform: translateY(-1px);
  }
`

/* ─────────────────────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────────────────────── */
const SERVICES = [
  { icon: '🍳', label: 'Cook' },
  { icon: '🧹', label: 'Maid' },
  { icon: '🍼', label: 'Babysitter' },
  { icon: '✨', label: 'Deep Cleaner' },
  { icon: '🤝', label: 'Parent Care' },
  { icon: '🏠', label: 'All Rounders' },
]

const COMPANY_LINKS = [
  { label: 'Home',           to: '/'              },
  { label: 'About Us',       to: '/about'         },
  { label: 'Browse Plans',   to: '/browse_plans'  },
  { label: 'All Helpers',    to: '/doctors'       },
  { label: 'Contact Us',     to: '/contact'       },
  { label: 'Privacy Policy', to: '/privacy-policy'},
]

const SUPPORT_LINKS = [
  { label: 'How It Works',       to: '/how-it-works'    },
  { label: 'My Appointments',    to: '/my-appointments' },
  { label: 'My Profile',         to: '/my-profile'      },
  { label: 'FAQ',                to: '/faq'             },
  { label: 'Terms of Service',   to: '/terms'           },
  { label: 'Refund Policy',      to: '/refund'          },
]

const SOCIAL = [
  {
    label: 'Facebook',
    color: '#1877f2',
    hoverBg: '#1877f2',
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    ),
  },
  {
    label: 'Instagram',
    color: '#e1306c',
    hoverBg: 'linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)',
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
      </svg>
    ),
  },
  {
    label: 'WhatsApp',
    color: '#25d366',
    hoverBg: '#25d366',
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    ),
  },
  {
    label: 'Twitter / X',
    color: '#1da1f2',
    hoverBg: '#000',
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.748l7.73-8.835L1.254 2.25H8.08l4.259 5.63L18.244 2.25zM17.083 20.001h1.833L7.084 4.126H5.117z"/>
      </svg>
    ),
  },
  {
    label: 'YouTube',
    color: '#ff0000',
    hoverBg: '#ff0000',
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    color: '#0a66c2',
    hoverBg: '#0a66c2',
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
      </svg>
    ),
  },
]

/* ─────────────────────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────────────────────── */
const Footer = () => {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (email.trim()) { setSubscribed(true); setEmail('') }
  }

  return (
    <footer className="ftr-root">
      <style>{STYLES}</style>

      <div className="ftr-bg">
        {/* Decorative blobs */}
        <div className="ftr-mesh-1" />
        <div className="ftr-mesh-2" />
        <div className="ftr-mesh-3" />

        {/* ── Stats bar ── */}
        <div style={{ borderBottom: '1px solid rgba(255,255,255,.07)' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { val: '2,400+', label: 'Verified Helpers', icon: '✅' },
                { val: '501',    label: 'Areas in Bengaluru', icon: '📍' },
                { val: '4.8★',   label: 'Average Rating',   icon: '⭐' },
                { val: '12,000+',label: 'Happy Families',   icon: '🏠' },
              ].map(s => (
                <div key={s.label} className="ftr-stat">
                  <p className="text-lg mb-0.5">{s.icon}</p>
                  <p className="sora text-xl font-black text-white leading-none">{s.val}</p>
                  <p className="text-xs text-slate-400 font-semibold mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Main footer content ── */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

            {/* ── Col 1: Brand ── */}
            <div className="lg:col-span-1">
              <img
                src={assets.logo}
                alt="CookNear"
                className="h-10 w-auto mb-5 brightness-0 invert"
                style={{ filter: 'brightness(0) invert(1)' }}
              />
              <p className="text-slate-400 text-sm leading-relaxed font-semibold mb-5">
                Bengaluru's most trusted platform to find and book verified cooks, maids, babysitters,
                and caregivers — near you, instantly.
              </p>

              {/* Address */}
              <div className="flex gap-2.5 mb-5">
                <svg className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                </svg>
                <p className="text-slate-500 text-xs leading-relaxed font-semibold">
                  No 9, Amritha College Road off sarjapura<br/>
                  road, Carmelaram post, Kodathi, near<br/>
                  Wipro ltd Bengaluru,<br/>
                  Bengaluru — 560035, Karnataka
                </p>
              </div>

              {/* Social icons */}
              <div className="flex flex-wrap gap-2">
                {SOCIAL.map(s => (
                  <button
                    key={s.label}
                    className="social-btn"
                    title={s.label}
                    style={{ color: s.color }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = typeof s.hoverBg === 'string' && s.hoverBg.includes('gradient')
                        ? s.hoverBg : s.hoverBg
                      e.currentTarget.style.color = '#fff'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'transparent'
                      e.currentTarget.style.color = s.color
                    }}
                  >
                    {s.icon}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Col 2: Company links ── */}
            <div>
              <div className="ftr-heading">
                Company
                <span style={{ display:'block', height:2, width:28, borderRadius:99, background:'linear-gradient(90deg,#6366f1,#a855f7)', marginTop:6 }} />
              </div>
              <ul className="space-y-1">
                {COMPANY_LINKS.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="ftr-link" onClick={() => window.scrollTo(0,0)}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Col 3: Support ── */}
            <div>
              <div className="ftr-heading">
                Support
                <span style={{ display:'block', height:2, width:28, borderRadius:99, background:'linear-gradient(90deg,#f97316,#ef4444)', marginTop:6 }} />
              </div>
              <ul className="space-y-1 mb-6">
                {SUPPORT_LINKS.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="ftr-link" onClick={() => window.scrollTo(0,0)}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Contact info */}
              <div className="space-y-2">
                <a href="tel:+919036503983" className="ftr-link">
                  <svg className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  +91 9036503983
                </a>
                <a href="mailto:Punetharadhya83@gmail.com" className="ftr-link">
                  <svg className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                   Punetharadhya83@gmail.com
                </a>
              </div>
            </div>

            {/* ── Col 4: Newsletter + App ── */}
            <div>
              <div className="ftr-heading">
                Stay Updated
                <span style={{ display:'block', height:2, width:28, borderRadius:99, background:'linear-gradient(90deg,#10b981,#06b6d4)', marginTop:6 }} />
              </div>
              <p className="text-slate-400 text-xs font-semibold leading-relaxed mb-4">
                Get notified about new helpers in your area, offers and service tips.
              </p>

              {!subscribed ? (
                <form onSubmit={handleSubscribe} className="flex flex-col gap-2 mb-6">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="nl-input"
                    placeholder="Your email address"
                    required
                  />
                  <button type="submit" className="nl-btn w-full">
                    Subscribe →
                  </button>
                </form>
              ) : (
                <div className="mb-6 p-3 rounded-xl text-center"
                  style={{ background: 'rgba(16,185,129,.12)', border: '1px solid rgba(16,185,129,.25)' }}>
                  <p className="text-emerald-400 font-bold text-sm">✅ You're subscribed!</p>
                  <p className="text-slate-400 text-xs mt-0.5">We'll keep you updated.</p>
                </div>
              )}

              {/* App download */}
              <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-3">Download App</p>
              <div className="flex flex-col gap-2">
                <a href="#" className="app-badge">
                  <svg className="w-5 h-5 text-white flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  <div>
                    <p className="text-gray-400 text-xs leading-none">Download on the</p>
                    <p className="text-white text-sm font-black leading-tight">App Store</p>
                  </div>
                </a>
                <a href="#" className="app-badge">
                  <svg className="w-5 h-5 text-white flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3.18 23.76c.3.16.64.19.96.08l12.45-7.2-2.73-2.73-10.68 9.85zM.67 1.56C.25 1.93 0 2.5 0 3.21v17.58c0 .71.25 1.28.67 1.65l.09.08 9.85-9.85v-.23L.76 1.48l-.09.08zM20.33 10.7l-2.8-1.62-3.05 3.05 3.05 3.05 2.82-1.63c.8-.46.8-1.21 0-1.67l-.02-.18zM3.18.24l12.45 7.2-2.73 2.73L2.22.32A1.03 1.03 0 013.18.24z"/>
                  </svg>
                  <div>
                    <p className="text-gray-400 text-xs leading-none">Get it on</p>
                    <p className="text-white text-sm font-black leading-tight">Google Play</p>
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* ── Services pills ── */}
          <div className="mt-10 pt-8" style={{ borderTop: '1px solid rgba(255,255,255,.07)' }}>
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Our Services</p>
            <div className="flex flex-wrap gap-2">
              {SERVICES.map(s => (
                <Link
                  key={s.label}
                  to="/doctors"
                  onClick={() => window.scrollTo(0,0)}
                  className="svc-pill"
                >
                  <span>{s.icon}</span> {s.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

      
      </div>
    </footer>
  )
}

export default Footer
