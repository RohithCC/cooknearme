import React, { useState, useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
 
/* ══════════════════════════════════════════════════════════════════════
   PLAN DATA
   cook-maid      → ₹2,360  (was ₹1,180)
   premium        → ₹11,800 (was ₹5,900)
   house-maid     → ₹2,360  (was ₹1,180 "House Cleaning")
   All prices are final — no GST shown separately
══════════════════════════════════════════════════════════════════════ */
const SUBSCRIPTION_PLANS = [
  {
    id: 'cook-maid',
    tier: 'Cook & Maid',
    icon: '🍳',
    price: 2360,
    billing: '3 Months',
    tag: null,
    tagline: 'Everyday household help',
    services: ['👨‍🍳 Cook', '🧹 Maid'],
    perks: ['Background Verified', 'Rated & Reviewed', 'Cancel Anytime'],
    validity: '90 Days',
    sessions: 'Daily Sessions',
    helpers: '1–2 Helpers',
    gradient: 'linear-gradient(135deg,#0f766e,#0d9488)',
    light: '#f0fdfa', ring: '#99f6e4', text: '#134e4a',
    accent: '#0d9488', badge: '#ccfbf1', badgeText: '#0f766e', dark: false,
  },
  {
    id: 'premium',
    tier: 'Premium',
    icon: '💎',
    price: 11800,
    billing: '1 Year',
    tag: '⭐ Best Value',
    tagline: 'Full care + consultation',
    services: ['👨‍🍳 Cook', '🧹 Maid', '📞 Consultation', '🔄 Replacement'],
    perks: ['Same-day Replacement', 'Expert Consultation', 'Insurance Covered'],
    validity: '365 Days',
    sessions: 'Unlimited Sessions',
    helpers: '2–3 Helpers',
    gradient: 'linear-gradient(160deg,#0f172a,#1e3a5f)',
    light: '#fffbeb', ring: '#fde68a', text: '#92400e',
    accent: '#f59e0b', badge: '#fef3c7', badgeText: '#b45309', dark: true,
  },
  {
    id: 'house-maid',
    tier: 'House Maid',
    icon: '🧹',
    price: 2360,
    billing: '3 Months',
    tag: null,
    tagline: 'Regular home upkeep',
    services: ['🧹 Sweeping & Mopping', '🪣 Bathroom Cleaning', '🛋️ Dusting', '🍽️ Utensil Wash'],
    perks: ['Trained House Maids', 'Equipment Provided', 'Flexible Scheduling'],
    validity: '90 Days',
    sessions: '3 Sessions / Week',
    helpers: '1–2 Maids',
    gradient: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
    light: '#f5f3ff', ring: '#c4b5fd', text: '#4c1d95',
    accent: '#7c3aed', badge: '#ede9fe', badgeText: '#5b21b6', dark: false,
  },
]
 
const CONTACT_PLANS = [
  {
    id: 'nanny',
    icon: '👶',
    tier: 'Nanny Services',
    tagline: 'Specialised care for your loved ones',
    tag: 'Call to Book',
    services: ['👶 Babysitter', '🤱 Japa Maid', '🏥 Patient Care', '🧓 Senior Care'],
    perks: ['Trained Caregivers', 'Background Checked', 'Flexible Hours'],
    gradient: 'linear-gradient(135deg,#be185d,#db2777)',
    light: '#fdf2f8', ring: '#f9a8d4', text: '#831843',
    accent: '#db2777', badge: '#fce7f3', badgeText: '#9d174d', dark: false,
  },
  {
    id: 'live-in',
    icon: '🏠',
    tier: '24×7 Live-in Help',
    tagline: 'Round-the-clock residential care',
    tag: 'Call to Book',
    services: ['🏠 Live-in Maid', '🏥 Patient Care', '👶 Baby Caretaker', '🧓 Senior Care'],
    perks: ['24/7 Availability', 'Verified & Trusted', 'Immediate Deployment'],
    gradient: 'linear-gradient(135deg,#b45309,#d97706)',
    light: '#fffbeb', ring: '#fde68a', text: '#78350f',
    accent: '#d97706', badge: '#fef3c7', badgeText: '#92400e', dark: false,
  },
]
 
/* ══════════════════════════════════════════════════════════════════════
   INLINE STYLES
══════════════════════════════════════════════════════════════════════ */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800;900&display=swap');
 
  .hps-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .hps-root .sora { font-family: 'Sora', sans-serif; }
 
  .hps-section {
    background: linear-gradient(160deg, #0f172a 0%, #1a2744 45%, #0f3460 100%);
    position: relative; overflow: hidden;
  }
 
  .hps-dots {
    position: absolute; inset: 0; pointer-events: none;
    background-image: radial-gradient(circle, rgba(255,255,255,.07) 1px, transparent 1px);
    background-size: 30px 30px;
  }
  .hps-blob1 {
    position: absolute; top: -80px; right: -80px;
    width: 400px; height: 400px; border-radius: 50%;
    background: radial-gradient(circle, rgba(99,102,241,.18), transparent 65%);
    pointer-events: none;
    animation: blobPulse 8s ease-in-out infinite;
  }
  .hps-blob2 {
    position: absolute; bottom: -60px; left: -60px;
    width: 320px; height: 320px; border-radius: 50%;
    background: radial-gradient(circle, rgba(249,115,22,.14), transparent 65%);
    pointer-events: none;
    animation: blobPulse 10s ease-in-out infinite 3s;
  }
  @keyframes blobPulse {
    0%,100% { transform: scale(1); opacity: 1; }
    50%      { transform: scale(1.08); opacity: .75; }
  }
 
  .hps-divider {
    display: flex; align-items: center; gap: 12px; margin-bottom: 24px;
  }
  .hps-divider-line { flex: 1; height: 1px; background: rgba(255,255,255,.12); }
  .hps-divider-label {
    font-size: 10.5px; font-weight: 900; letter-spacing: .1em;
    text-transform: uppercase; color: #93c5fd;
    white-space: nowrap; padding: 0 4px;
  }
 
  .hps-plan-card {
    background: #fff;
    border-radius: 20px;
    border: 2px solid #e5e7eb;
    overflow: hidden;
    display: flex; flex-direction: column;
    transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s ease, border-color .25s;
    position: relative;
  }
  .hps-plan-card:hover { transform: translateY(-8px); }
  .hps-plan-card.hps-dark-card {
    background: linear-gradient(160deg, #0f172a, #1e3a5f);
    border-color: #3b82f6;
    box-shadow: 0 20px 60px rgba(37,99,235,.25);
  }
  .hps-plan-card.hps-dark-card:hover {
    box-shadow: 0 32px 80px rgba(37,99,235,.35);
  }
 
  .hps-tag-strip {
    padding: 8px 16px;
    text-align: center;
    font-size: 11px; font-weight: 900;
    letter-spacing: .07em; text-transform: uppercase;
    color: #fff;
  }
 
  .hps-top-line { height: 4px; width: 100%; }
 
  .hps-price {
    font-family: 'Sora', sans-serif;
    font-size: 40px; font-weight: 900;
    line-height: 1; letter-spacing: -0.02em;
  }
 
  .hps-spec-grid {
    display: grid; grid-template-columns: repeat(3, 1fr);
    gap: 8px; padding: 12px; border-radius: 14px;
    text-align: center;
  }
  .hps-spec-val {
    font-family: 'Sora', sans-serif;
    font-size: 12px; font-weight: 900; line-height: 1.2;
  }
  .hps-spec-label { font-size: 10px; font-weight: 600; margin-top: 2px; }
 
  .hps-svc-tag {
    display: inline-flex; align-items: center;
    font-size: 11px; font-weight: 700;
    padding: 3px 10px; border-radius: 99px;
    white-space: nowrap;
  }
 
  .hps-perk { display: flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 700; }
 
  .hps-cta-btn {
    width: 100%; padding: 13px;
    border-radius: 12px; border: none;
    font-size: 13px; font-weight: 900;
    color: #fff; cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    transition: all .25s ease;
    font-family: 'Nunito', sans-serif;
  }
  .hps-cta-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 28px rgba(0,0,0,.25);
  }
  .hps-cta-btn:active:not(:disabled) { transform: scale(.97); }
  .hps-cta-btn:disabled { opacity: .65; cursor: not-allowed; }
 
  .hps-contact-card {
    background: #fff;
    border-radius: 20px;
    border: 2px solid #e5e7eb;
    overflow: hidden;
    display: flex; flex-direction: column;
    transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s ease, border-color .25s;
  }
  .hps-contact-card:hover { transform: translateY(-6px); }
 
  .hps-check {
    width: 18px; height: 18px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
 
  .hps-active-card {
    border-radius: 24px; overflow: hidden; position: relative;
    border: 2px solid transparent;
  }
 
  .hps-progress-track {
    height: 10px; border-radius: 99px; overflow: hidden;
    background: rgba(255,255,255,.12);
  }
  .hps-progress-fill {
    height: 100%; border-radius: 99px;
    transition: width .8s cubic-bezier(.22,1,.36,1);
  }
 
  .hps-cancel-btn {
    width: 100%; padding: 12px; border-radius: 12px;
    font-size: 13px; font-weight: 800;
    cursor: pointer; transition: all .2s;
    font-family: 'Nunito', sans-serif;
    background: rgba(239,68,68,.1);
    border: 1.5px solid rgba(239,68,68,.3);
    color: #f87171;
  }
  .hps-cancel-btn:hover {
    background: rgba(239,68,68,.18);
    border-color: rgba(239,68,68,.5);
  }
 
  .hps-feature-strip {
    background: rgba(255,255,255,.06);
    border: 1px solid rgba(255,255,255,.1);
    border-radius: 18px; padding: 20px;
    display: grid; grid-template-columns: repeat(2,1fr);
    gap: 16px; text-align: center;
  }
  @media(min-width:640px) {
    .hps-feature-strip { grid-template-columns: repeat(4,1fr); }
  }
 
  @keyframes hpsCardIn {
    from { opacity:0; transform: translateY(20px); }
    to   { opacity:1; transform: translateY(0); }
  }
  .hps-card-anim-1 { animation: hpsCardIn .45s .05s cubic-bezier(.22,1,.36,1) both; }
  .hps-card-anim-2 { animation: hpsCardIn .45s .12s cubic-bezier(.22,1,.36,1) both; }
  .hps-card-anim-3 { animation: hpsCardIn .45s .19s cubic-bezier(.22,1,.36,1) both; }
  .hps-card-anim-4 { animation: hpsCardIn .45s .26s cubic-bezier(.22,1,.36,1) both; }
 
  @keyframes hpsFadeUp {
    from { opacity:0; transform: translateY(16px); }
    to   { opacity:1; transform: translateY(0); }
  }
  .hps-h-tag  { animation: hpsFadeUp .5s .05s cubic-bezier(.22,1,.36,1) both; }
  .hps-h-h2   { animation: hpsFadeUp .5s .12s cubic-bezier(.22,1,.36,1) both; }
  .hps-h-sub  { animation: hpsFadeUp .5s .20s cubic-bezier(.22,1,.36,1) both; }
  .hps-h-note { animation: hpsFadeUp .5s .28s cubic-bezier(.22,1,.36,1) both; }
 
  @keyframes shimmerText {
    0%   { background-position: 0% center; }
    100% { background-position: 200% center; }
  }
  .hps-shimmer {
    background: linear-gradient(90deg, #fb923c, #fbbf24, #fb923c);
    background-size: 200% auto;
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    animation: shimmerText 3s linear infinite;
  }
 
  @keyframes activeDot {
    0%,100% { box-shadow: 0 0 0 0 rgba(52,211,153,.5); }
    50%      { box-shadow: 0 0 0 6px rgba(52,211,153,0); }
  }
  .hps-active-dot { animation: activeDot 2s infinite; }
 
  .hps-bottom-btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 13px 28px; border-radius: 99px;
    font-size: 13px; font-weight: 900;
    cursor: pointer; transition: all .25s ease;
    font-family: 'Nunito', sans-serif; border: none;
  }
  .hps-bottom-btn.primary {
    background: linear-gradient(135deg, #f97316, #ea580c);
    color: #fff;
    box-shadow: 0 8px 24px rgba(249,115,22,.35);
  }
  .hps-bottom-btn.primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 36px rgba(249,115,22,.45);
  }
  .hps-bottom-btn.ghost {
    background: rgba(255,255,255,.08);
    color: rgba(255,255,255,.8);
    border: 2px solid rgba(255,255,255,.2);
  }
  .hps-bottom-btn.ghost:hover {
    background: rgba(255,255,255,.14);
    border-color: rgba(255,255,255,.4);
    transform: translateY(-2px);
  }
 
  @keyframes spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }
  .hps-spin { animation: spin 1s linear infinite; }
`
 
/* ── Check icon ── */
const Check = ({ dark }) => (
  <span className="hps-check" style={{
    background: dark ? 'rgba(52,211,153,.18)' : '#f0fdf4',
    border: dark ? '1px solid rgba(52,211,153,.3)' : '1px solid #bbf7d0',
  }}>
    <svg width="8" height="8" viewBox="0 0 12 12">
      <path d="M2 6l3 3 5-5" stroke={dark ? '#4ade80' : '#22c55e'} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    </svg>
  </span>
)
 
const Divider = ({ icon, label }) => (
  <div className="hps-divider">
    <div className="hps-divider-line" />
    <span className="hps-divider-label">{icon} {label}</span>
    <div className="hps-divider-line" />
  </div>
)
 
/* ══════════════════════════════════════════════════════════════════════
   SubscriptionPlanCard
══════════════════════════════════════════════════════════════════════ */
const SubscriptionPlanCard = ({ plan, onSubscribe, loadingTier, animClass }) => {
  const [hovered, setHovered] = useState(false)
  const isLoading = loadingTier === plan.tier
 
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`hps-plan-card ${plan.dark ? 'hps-dark-card' : ''} ${animClass}`}
      style={!plan.dark ? {
        borderColor: hovered ? plan.ring : '#e5e7eb',
        boxShadow: hovered ? `0 20px 50px rgba(0,0,0,.10), 0 0 0 3px ${plan.ring}` : '0 2px 14px rgba(0,0,0,.06)',
      } : {}}
    >
      <div className="hps-top-line" style={{ background: plan.dark ? 'linear-gradient(90deg,#3b82f6,#6366f1)' : plan.gradient }} />
 
      {plan.tag && (
        <div className="hps-tag-strip" style={{
          background: plan.dark
            ? 'linear-gradient(90deg,#f59e0b,#f97316)'
            : `linear-gradient(90deg,${plan.accent},${plan.accent}cc)`,
        }}>
          {plan.tag}
        </div>
      )}
 
      <div className="p-6 flex flex-col gap-4 flex-1">
        {/* Tier badge + billing */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider"
            style={{
              background: plan.dark ? 'rgba(255,255,255,.1)' : plan.badge,
              color: plan.dark ? '#fff' : plan.badgeText,
              border: plan.dark ? '1px solid rgba(255,255,255,.18)' : `1px solid ${plan.ring}`,
            }}>
            {plan.icon} {plan.tier}
          </span>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0"
            style={{
              background: plan.dark ? 'rgba(255,255,255,.1)' : plan.light,
              color: plan.dark ? 'rgba(255,255,255,.7)' : plan.accent,
              border: `1px solid ${plan.dark ? 'rgba(255,255,255,.15)' : plan.ring}`,
            }}>
            {plan.billing}
          </span>
        </div>
 
        {/* Price — no GST label */}
        <div>
          <div className="flex items-end gap-1.5">
            <span className="hps-price" style={{ color: plan.dark ? '#fff' : '#0f172a' }}>
              ₹{plan.price.toLocaleString('en-IN')}
            </span>
          </div>
          <p className="text-xs mt-0.5 font-semibold" style={{ color: plan.dark ? 'rgba(255,255,255,.4)' : '#94a3b8' }}>
            Valid for {plan.validity} · All inclusive
          </p>
          <p className="text-xs mt-1 font-bold italic" style={{ color: plan.dark ? '#93c5fd' : plan.accent }}>
            {plan.tagline}
          </p>
        </div>
 
        {/* Spec mini-grid */}
        <div className="hps-spec-grid" style={{
          background: plan.dark ? 'rgba(255,255,255,.06)' : plan.light,
          border: `1px solid ${plan.dark ? 'rgba(255,255,255,.1)' : plan.ring}`,
        }}>
          {[
            { label: 'Schedule', val: plan.sessions },
            { label: 'Helpers',  val: plan.helpers  },
            { label: 'Validity', val: plan.validity },
          ].map(s => (
            <div key={s.label}>
              <p className="hps-spec-val" style={{ color: plan.dark ? '#fff' : plan.text }}>{s.val}</p>
              <p className="hps-spec-label" style={{ color: plan.dark ? 'rgba(255,255,255,.4)' : '#94a3b8' }}>{s.label}</p>
            </div>
          ))}
        </div>
 
        {/* Services */}
        <div>
          <p className="text-xs font-bold mb-2" style={{ color: plan.dark ? 'rgba(255,255,255,.45)' : '#64748b' }}>
            Services included
          </p>
          <div className="flex flex-wrap gap-1.5">
            {plan.services.map(s => (
              <span key={s} className="hps-svc-tag"
                style={plan.dark
                  ? { background: 'rgba(255,255,255,.08)', color: '#e2e8f0', border: '1px solid rgba(255,255,255,.15)' }
                  : { background: '#f0f9ff', color: '#0369a1', border: '1px solid #bae6fd' }
                }>
                {s}
              </span>
            ))}
          </div>
        </div>
 
        {/* Perks */}
        <ul className="space-y-2">
          {plan.perks.map(p => (
            <li key={p} className="hps-perk" style={{ color: plan.dark ? 'rgba(255,255,255,.75)' : '#475569' }}>
              <Check dark={plan.dark} /> {p}
            </li>
          ))}
        </ul>
 
        <div className="flex-1" />
 
        {/* CTA */}
        <button onClick={() => onSubscribe(plan)} disabled={isLoading} className="hps-cta-btn"
          style={{
            background: plan.dark ? 'linear-gradient(135deg,#3b82f6,#2563eb)' : plan.gradient,
            boxShadow: `0 6px 20px ${plan.accent}55`,
          }}>
          {isLoading ? (
            <>
              <svg className="hps-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              Opening Checkout…
            </>
          ) : (
            <>
              Subscribe Now
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              </svg>
            </>
          )}
        </button>
 
        <p className="text-center text-xs" style={{ color: plan.dark ? 'rgba(255,255,255,.22)' : '#d1d5db' }}>
          No lock-in · Cancel anytime
        </p>
      </div>
    </div>
  )
}
 
/* ══════════════════════════════════════════════════════════════════════
   ContactPlanCard
══════════════════════════════════════════════════════════════════════ */
const ContactPlanCard = ({ plan, onContact, animClass }) => {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`hps-contact-card ${animClass}`}
      style={{
        borderColor: hovered ? plan.ring : '#e5e7eb',
        boxShadow: hovered ? `0 20px 50px rgba(0,0,0,.10), 0 0 0 3px ${plan.ring}` : '0 2px 14px rgba(0,0,0,.06)',
        transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
      }}
    >
      <div className="hps-top-line" style={{ background: plan.gradient }} />
      <div className="hps-tag-strip" style={{ background: `linear-gradient(90deg,${plan.accent},${plan.accent}cc)` }}>
        📞 {plan.tag}
      </div>
 
      <div className="p-6 flex flex-col gap-4 flex-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider w-fit"
          style={{ background: plan.badge, color: plan.badgeText, border: `1px solid ${plan.ring}` }}>
          {plan.icon} {plan.tier}
        </span>
 
        <div>
          <p className="sora text-2xl font-black text-gray-900 leading-none">Custom Pricing</p>
          <p className="text-xs mt-1 font-medium text-slate-400">Tailored to your requirements</p>
          <p className="text-xs mt-1 font-bold italic" style={{ color: plan.accent }}>{plan.tagline}</p>
        </div>
 
        <div>
          <p className="text-xs font-bold mb-2 text-slate-500">Services available</p>
          <div className="flex flex-wrap gap-1.5">
            {plan.services.map(s => (
              <span key={s} className="hps-svc-tag"
                style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #bae6fd' }}>
                {s}
              </span>
            ))}
          </div>
        </div>
 
        <ul className="space-y-2">
          {plan.perks.map(p => (
            <li key={p} className="hps-perk text-slate-600">
              <Check dark={false} /> {p}
            </li>
          ))}
        </ul>
 
        <div className="flex-1" />
 
        <button onClick={() => onContact(plan)} className="hps-cta-btn"
          style={{ background: plan.gradient, boxShadow: `0 6px 20px ${plan.accent}55` }}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
          </svg>
          Contact Customer Care
        </button>
 
        <p className="text-center text-xs text-slate-300">Free consultation · No commitment</p>
      </div>
    </div>
  )
}
 
/* ══════════════════════════════════════════════════════════════════════
   ActiveSubscriptionCard
══════════════════════════════════════════════════════════════════════ */
const ActiveSubscriptionCard = ({ sub, onCancel, cancelling }) => {
  const [showConfirm, setShowConfirm] = useState(false)
 
  const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  const startDate = fmt(sub.startDate)
  const endDate   = fmt(sub.endDate)
  const daysLeft  = Math.max(0, Math.ceil((new Date(sub.endDate) - new Date()) / 86400000))
  const totalDays = sub.validityDays || 90
  const pct       = Math.min(100, Math.round(((totalDays - daysLeft) / totalDays) * 100))
 
  const COLORS = {
    'Premium':      { from: '#f59e0b', to: '#f97316', ring: '#fde68a', bg: 'linear-gradient(160deg,#0f172a,#1e3a5f)' },
    'Cook & Maid':  { from: '#0d9488', to: '#0f766e', ring: '#99f6e4', bg: 'linear-gradient(160deg,#0d3330,#134e4a)' },
    'House Maid':   { from: '#7c3aed', to: '#4f46e5', ring: '#c4b5fd', bg: 'linear-gradient(160deg,#1e1b4b,#2e1065)' },
  }
  const C = COLORS[sub.tier] || COLORS['Cook & Maid']
 
  return (
    <div className="hps-active-card" style={{ background: C.bg, border: `2px solid ${C.ring}33`, boxShadow: `0 24px 64px rgba(0,0,0,.35)` }}>
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg,${C.from},${C.to},${C.from})` }} />
 
      <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black"
        style={{ background: 'rgba(52,211,153,.15)', border: '1px solid rgba(52,211,153,.3)', color: '#34d399' }}>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 hps-active-dot" />
        ACTIVE
      </div>
 
      <div className="p-6 sm:p-8">
        <p className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: C.from }}>Your Subscription</p>
        <h2 className="sora text-2xl sm:text-3xl font-black text-white mb-1">{sub.tier} Plan</h2>
        <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,.45)' }}>
          {sub.billing} · ₹{sub.totalAmount?.toLocaleString('en-IN')} paid · {sub.paymentMethod || 'Razorpay'}
        </p>
 
        <div className="mb-6">
          <div className="flex justify-between text-xs font-bold mb-2">
            <span style={{ color: 'rgba(255,255,255,.45)' }}>Plan Progress</span>
            <span style={{ color: C.from }}>{daysLeft} days left</span>
          </div>
          <div className="hps-progress-track">
            <div className="hps-progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg,${C.from},${C.to})`, boxShadow: `0 0 12px ${C.from}66` }} />
          </div>
          <div className="flex justify-between text-xs mt-1.5" style={{ color: 'rgba(255,255,255,.28)' }}>
            <span>Started {startDate}</span>
            <span>Expires {endDate}</span>
          </div>
        </div>
 
        <div className="grid grid-cols-3 gap-3 mb-6 p-4 rounded-2xl text-center"
          style={{ background: 'rgba(255,255,255,.06)', border: `1px solid ${C.ring}22` }}>
          {[
            { label: 'Days Left', val: daysLeft },
            { label: 'Helpers',   val: sub.planSnapshot?.helpers || '—' },
            { label: 'Sessions',  val: sub.planSnapshot?.sessions?.split(' ')[0] || '—' },
          ].map(s => (
            <div key={s.label}>
              <p className="sora text-xl font-black text-white leading-none">{s.val}</p>
              <p className="text-xs font-medium mt-0.5" style={{ color: 'rgba(255,255,255,.38)' }}>{s.label}</p>
            </div>
          ))}
        </div>
 
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
          <div>
            <p className="text-xs font-bold mb-2" style={{ color: 'rgba(255,255,255,.38)' }}>Services Included</p>
            <div className="flex flex-wrap gap-1.5">
              {(sub.planSnapshot?.services || []).map(s => (
                <span key={s} className="hps-svc-tag"
                  style={{ background: 'rgba(255,255,255,.08)', color: '#e2e8f0', border: '1px solid rgba(255,255,255,.15)' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold mb-2" style={{ color: 'rgba(255,255,255,.38)' }}>Your Perks</p>
            <ul className="space-y-1.5">
              {(sub.planSnapshot?.perks || []).map(p => (
                <li key={p} className="hps-perk" style={{ color: 'rgba(255,255,255,.72)' }}>
                  <Check dark={true} /> {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
 
        {!showConfirm ? (
          <button onClick={() => setShowConfirm(true)} className="hps-cancel-btn">
            Cancel Subscription
          </button>
        ) : (
          <div className="rounded-2xl p-5 text-center"
            style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)' }}>
            <p className="text-sm font-bold text-red-300 mb-1">Are you sure?</p>
            <p className="text-xs text-red-400 mb-4">
              Access continues until {endDate}. You won't be charged again.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
                style={{ background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.18)' }}>
                Keep Plan
              </button>
              <button onClick={() => { onCancel(sub._id); setShowConfirm(false) }}
                disabled={cancelling}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg,#dc2626,#b91c1c)', boxShadow: '0 4px 14px rgba(220,38,38,.4)' }}>
                {cancelling ? 'Cancelling…' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        )}
 
        <p className="text-center text-xs mt-4" style={{ color: 'rgba(255,255,255,.2)' }}>
          🔒 Secure · Your data is safe · All helpers insured
        </p>
      </div>
    </div>
  )
}
 
/* ══════════════════════════════════════════════════════════════════════
   HomePlansSection — main export
══════════════════════════════════════════════════════════════════════ */
const HomePlansSection = () => {
  const navigate = useNavigate()
  const [loadingTier, setLoadingTier] = useState(null)
  const [cancelling,  setCancelling]  = useState(false)
  const { token, userData, backendUrl } = useContext(AppContext)
  const [activeSub,  setActiveSub]  = useState(null)
  const [loadingSub, setLoadingSub] = useState(true)
 
  const loadRazorpay = () =>
    new Promise(res => {
      if (window.Razorpay) return res(true)
      const s = document.createElement('script')
      s.src = 'https://checkout.razorpay.com/v1/checkout.js'
      s.onload = () => res(true); s.onerror = () => res(false)
      document.body.appendChild(s)
    })
 
  useEffect(() => {
    const fetchSub = async () => {
      try {
        if (!token) { setLoadingSub(false); return }
        const { data } = await axios.get(`${backendUrl}/api/subscription/my-subscription`, { headers: { token } })
        if (data.success && data.active) setActiveSub(data.active)
      } catch (e) { console.log(e) } finally { setLoadingSub(false) }
    }
    fetchSub()
  }, [token])
 
  const verifyPayment = async ({ razorpay_order_id, razorpay_payment_id, razorpay_signature, subscriptionId, planTier }) => {
    try {
      const { data } = await axios.post(`${backendUrl}/api/subscription/verify-payment`,
        { razorpay_order_id, razorpay_payment_id, razorpay_signature, subscriptionId }, { headers: { token } })
      if (data.success) { toast.success(`🎉 ${planTier} Plan activated!`); navigate('/my-subscription'); window.scrollTo(0,0) }
      else toast.error(data.message || 'Verification failed.')
    } catch (e) { toast.error('Verification error. Contact support.') }
    finally { setLoadingTier(null) }
  }
 
  const handleSubscribe = async (plan) => {
    if (!token) { toast.info('Please log in to subscribe'); navigate('/login', { state: { redirectTo: '/browse-plans' } }); window.scrollTo(0,0); return }
    try {
      setLoadingTier(plan.tier)
      const loaded = await loadRazorpay()
      if (!loaded) { toast.error('Payment gateway failed.'); setLoadingTier(null); return }
      const { data } = await axios.post(`${backendUrl}/api/subscription/create-order`,
        { planId: plan.id, tier: plan.tier, billing: plan.billing }, { headers: { token } })
      if (!data.success) { toast.error(data.message || 'Could not initiate payment.'); setLoadingTier(null); return }
      const { order, subscriptionId } = data
      const rzp = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount, currency: order.currency, order_id: order.id,
        name: 'CookNear', description: `${plan.tier} · ${plan.billing}`, image: '/logo.png',
        prefill: { name: userData?.name || '', email: userData?.email || '', contact: userData?.phone || '' },
        notes: { tier: plan.tier, billing: plan.billing, subscriptionId },
        theme: { color: plan.accent },
        handler: async (r) => await verifyPayment({ ...r, subscriptionId, planTier: plan.tier }),
        modal: { ondismiss: () => { toast.info('Payment cancelled.'); setLoadingTier(null) } },
      })
      rzp.on('payment.failed', r => { toast.error(`Payment failed: ${r.error.description}`); setLoadingTier(null) })
      rzp.open()
    } catch (e) { toast.error(e?.response?.data?.message || e.message || 'Something went wrong'); setLoadingTier(null) }
  }
 
  const handleCancel = async (id) => {
    try {
      setCancelling(true)
      const { data } = await axios.post(`${backendUrl}/api/subscription/cancel`,
        { subscriptionId: id, reason: 'Cancelled by user' }, { headers: { token } })
      if (data.success) { toast.success('Subscription cancelled.'); setActiveSub(null) }
      else toast.error(data.message || 'Could not cancel.')
    } catch (e) { toast.error(e?.response?.data?.message || 'Cancel failed.') }
    finally { setCancelling(false) }
  }
 
  const handleContact = (plan) => { navigate('/contact', { state: { service: plan.tier } }); window.scrollTo(0,0) }
  const handleViewAll = () => { navigate(token ? '/browse-plans' : '/login', token ? undefined : { state: { redirectTo: '/browse-plans' } }); window.scrollTo(0,0) }
 
  return (
    <section className="hps-root hps-section" id="plans">
      <style>{STYLES}</style>
      <div className="hps-dots" />
      <div className="hps-blob1" />
      <div className="hps-blob2" />
 
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
 
        {/* Header */}
        <div className="flex flex-col items-center gap-4 mb-14 text-center">
          <span className="hps-h-tag inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase"
            style={{ background: 'rgba(249,115,22,.15)', color: '#fb923c', border: '1px solid rgba(249,115,22,.3)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
            Subscription Plans
          </span>
 
          <h2 className="hps-h-h2 sora text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight" style={{ letterSpacing: '-0.02em' }}>
            Simple,{' '}
            <span className="hps-shimmer">Transparent</span>
            {' '}Pricing
          </h2>
 
          <p className="hps-h-sub text-blue-200 text-sm sm:text-base max-w-lg leading-relaxed font-semibold">
            Cook, maid, cleaner, nanny and more — all background-verified, rated, and ready to book for your Bengaluru home.
          </p>
 
          {!token && (
            <div className="hps-h-note flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold"
              style={{ background: 'rgba(251,146,60,.1)', border: '1.5px solid rgba(251,146,60,.28)', color: '#fdba74' }}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>
                <button onClick={() => { navigate('/login'); window.scrollTo(0,0) }} className="font-black underline underline-offset-2 hover:text-orange-300 transition-colors">Log in</button>
                {' '}or{' '}
                <button onClick={() => { navigate('/register'); window.scrollTo(0,0) }} className="font-black underline underline-offset-2 hover:text-orange-300 transition-colors">Sign up</button>
                {' '}to subscribe
              </span>
            </div>
          )}
        </div>
 
        {/* Active sub OR plan cards */}
        {loadingSub ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <svg className="hps-spin w-9 h-9 text-blue-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              <p className="text-blue-300 text-sm font-semibold">Loading your subscription…</p>
            </div>
          </div>
        ) : activeSub ? (
          <div className="max-w-2xl mx-auto mb-14">
            <Divider icon="✅" label="Your Active Plan" />
            <ActiveSubscriptionCard sub={activeSub} onCancel={handleCancel} cancelling={cancelling} />
          </div>
        ) : (
          <>
            <Divider icon="💳" label="Pay Online · Instant Activation" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
              {SUBSCRIPTION_PLANS.map((plan, i) => (
                <SubscriptionPlanCard
                  key={plan.id}
                  plan={plan}
                  onSubscribe={handleSubscribe}
                  loadingTier={loadingTier}
                  animClass={`hps-card-anim-${i+1}`}
                />
              ))}
            </div>
          </>
        )}
 
        {/* Contact plans */}
        <Divider icon="📞" label="Call to Book · Custom Pricing" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-14">
          {CONTACT_PLANS.map((plan, i) => (
            <ContactPlanCard key={plan.id} plan={plan} onContact={handleContact} animClass={`hps-card-anim-${i+1}`} />
          ))}
        </div>
 
        {/* Feature strip */}
        <div className="hps-feature-strip mb-10">
          {[
            { icon: '✅', val: 'All Plans', label: 'Background Verified'   },
            { icon: '🔄', val: 'All Plans', label: 'Replacement Guarantee' },
            { icon: '⭐', val: '4.8 / 5',  label: 'Customer Rating'       },
            { icon: '📍', val: '501 Areas', label: 'Bengaluru Coverage'    },
          ].map(s => (
            <div key={s.label}>
              <p className="text-2xl mb-1">{s.icon}</p>
              <p className="sora text-white text-sm font-black leading-none">{s.val}</p>
              <p className="text-blue-400 text-xs mt-0.5 font-semibold">{s.label}</p>
            </div>
          ))}
        </div>
 
        {/* Bottom CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button onClick={handleViewAll} className="hps-bottom-btn primary">
            {token ? 'View All Plans & Details' : 'Login to View Plans'}
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
            </svg>
          </button>
          <button onClick={() => { navigate('/contact'); window.scrollTo(0,0) }} className="hps-bottom-btn ghost">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
            </svg>
            Talk to Us
          </button>
        </div>
 
        <p className="text-center text-blue-400/60 text-xs font-semibold mt-6">
          🔒 Secure payments · 📋 No hidden charges · 🔄 Cancel anytime · 🛡️ All helpers insured
        </p>
      </div>
    </section>
  )
}
 
export default HomePlansSection