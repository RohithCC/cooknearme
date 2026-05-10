import React, { useContext, useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

/* ─────────────────────────────────────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────────────────────────────────────── */
const SPECIALITIES = [
  'All','Cook','House Maid','Babysitter','Living Maid',
  'Senior Citizen Care','Pet Care','Patient Caretaker','Newborn Baby Care',
]

const SPEC_META = {
  'All':                { icon: '🏠', color: '#4f46e5', light: '#eff6ff',  border: '#c7d2fe' },
  'Cook':               { icon: '🍳', color: '#ea580c', light: '#fff7ed',  border: '#fed7aa' },
  'House Maid':         { icon: '🧹', color: '#7c3aed', light: '#f5f3ff',  border: '#ddd6fe' },
  'Babysitter':         { icon: '🍼', color: '#db2777', light: '#fdf2f8',  border: '#fbcfe8' },
  'Living Maid':        { icon: '🛏️', color: '#0284c7', light: '#f0f9ff',  border: '#bae6fd' },
  'Senior Citizen Care':{ icon: '🤝', color: '#059669', light: '#f0fdf4',  border: '#a7f3d0' },
  'Pet Care':           { icon: '🐾', color: '#d97706', light: '#fffbeb',  border: '#fde68a' },
  'Patient Caretaker':  { icon: '🏥', color: '#dc2626', light: '#fef2f2',  border: '#fecaca' },
  'Newborn Baby Care':  { icon: '👶', color: '#7c3aed', light: '#faf5ff',  border: '#e9d5ff' },
}

const BG_META = {
  Cleared: { label: 'BG Cleared',  color: '#065f46', bg: '#d1fae5', border: '#6ee7b7' },
  Pending: { label: 'BG Pending',  color: '#92400e', bg: '#fef3c7', border: '#fcd34d' },
  Failed:  { label: 'Not Cleared', color: '#991b1b', bg: '#fee2e2', border: '#fca5a5' },
}

const toArray = (val) => {
  if (!val) return []
  if (Array.isArray(val)) return val
  try { const p = JSON.parse(val); return Array.isArray(p) ? p : [val] } catch { return [val] }
}
const getPrimary = (speciality) => {
  const arr = toArray(speciality)
  return SPEC_META[arr[0]] || SPEC_META['All']
}

/* ─────────────────────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800&display=swap');

  .td-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .td-root .sora { font-family: 'Sora', sans-serif; }

  .td-section {
    background: linear-gradient(180deg, #ffffff 0%, #f8faff 50%, #fdf4ff 100%);
  }

  /* ── Tab ── */
  .td-tab {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 8px 18px; border-radius: 99px;
    font-size: 13px; font-weight: 800;
    white-space: nowrap; border: 2px solid transparent;
    cursor: pointer; flex-shrink: 0;
    transition: all .22s cubic-bezier(.22,1,.36,1);
    user-select: none;
  }
  .td-tab:hover { transform: translateY(-1px); }
  .td-tab.td-tab-active {
    color: #fff;
    box-shadow: 0 6px 20px rgba(0,0,0,.15);
    transform: translateY(-1px);
  }

  /* ── Card ── */
  .td-card {
    background: #fff;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 2px 10px rgba(0,0,0,.06), 0 1px 3px rgba(0,0,0,.04);
    transition: transform .28s cubic-bezier(.22,1,.36,1), box-shadow .28s ease;
    cursor: pointer; flex: 0 0 auto;
    border: 1.5px solid #e5e7eb;
  }
  .td-card:hover {
    transform: translateY(-7px);
    box-shadow: 0 24px 52px rgba(0,0,0,.13), 0 6px 20px rgba(0,0,0,.07);
    border-color: #c7d2fe;
  }

  /* ── Image ── */
  .td-img-wrap {
    position: relative;
    width: 100%;
    height: 280px;
    background: #0f172a;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .td-img-wrap img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center center;
    display: block;
    transition: transform .45s cubic-bezier(.22,1,.36,1);
  }
  .td-card:hover .td-img-wrap img { transform: scale(1.06); }

  .td-img-overlay {
    position: absolute; inset: 0; pointer-events: none; z-index: 1;
    background: linear-gradient(to bottom, transparent 0%, transparent 50%, rgba(0,0,0,.55) 100%);
  }

  /* Badges */
  .td-verified-badge {
    position: absolute; bottom: 10px; left: 10px; z-index: 2;
    display: inline-flex; align-items: center; gap: 3px;
    background: rgba(255,255,255,.95); color: #1d4ed8;
    font-size: 10px; font-weight: 800;
    padding: 3px 8px; border-radius: 20px;
    box-shadow: 0 2px 8px rgba(0,0,0,.15);
  }
  .td-plan-badge {
    position: absolute; top: 10px; left: 10px; z-index: 2;
    font-size: 10px; font-weight: 800;
    padding: 3px 10px; border-radius: 4px;
    text-transform: uppercase; letter-spacing: .04em;
  }
  .td-plan-premium { background: linear-gradient(135deg,#f59e0b,#d97706); color:#fff; }
  .td-plan-basic   { background: linear-gradient(135deg,#6366f1,#4f46e5); color:#fff; }

  @keyframes availPulse {
    0%,100% { box-shadow: 0 0 0 0 rgba(16,185,129,.5); }
    50%      { box-shadow: 0 0 0 5px rgba(16,185,129,0); }
  }
  .avail-pulse { animation: availPulse 2s infinite; }

  /* ── Card body ── */
  .td-body { padding: 14px 16px 16px; }
  .td-info-row {
    display: flex; align-items: center; gap: 5px;
    font-size: 11.5px; color: #6b7280; font-weight: 600;
    margin-bottom: 5px;
  }
  .td-chip {
    display: inline-flex; align-items: center; gap: 3px;
    font-size: 10.5px; font-weight: 800;
    padding: 2px 8px; border-radius: 20px; border: 1px solid;
    white-space: nowrap;
  }
  .td-divider { height: 1px; background: #f3f4f6; margin: 10px 0; }
  .td-skill {
    font-size: 10px; font-weight: 700;
    padding: 2px 7px; border-radius: 20px;
    background: #f3f4f6; color: #374151; white-space: nowrap;
  }

  /* ── Book button ── */
  .td-book-btn {
    display: flex; align-items: center; justify-content: center; gap: 5px;
    width: 100%; padding: 9px; border-radius: 10px;
    font-size: 12px; font-weight: 800; color: #fff;
    margin-top: 10px; border: none; cursor: pointer;
    transition: all .2s ease;
  }
  .td-book-btn:hover { opacity: .9; transform: translateY(-1px); box-shadow: 0 6px 18px rgba(0,0,0,.2); }
  .td-book-btn:active { transform: scale(.97); }

  /* ── Nav arrows ── */
  .td-arrow {
    width: 40px; height: 40px; border-radius: 50%;
    background: #fff; border: 1.5px solid #e5e7eb;
    box-shadow: 0 4px 14px rgba(0,0,0,.10);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; flex-shrink: 0;
    transition: all .2s cubic-bezier(.22,1,.36,1);
  }
  .td-arrow:hover {
    background: #4f46e5; border-color: #4f46e5;
    box-shadow: 0 8px 24px rgba(79,70,229,.35);
    transform: scale(1.1);
  }
  .td-arrow:hover svg { color: #fff !important; }
  .td-arrow:disabled { opacity: .3; cursor: not-allowed; transform: none; box-shadow: none; }

  /* ── Dots ── */
  .td-dot {
    height: 6px; border-radius: 99px;
    transition: all .3s cubic-bezier(.22,1,.36,1);
    cursor: pointer; background: #d1d5db;
  }
  .td-dot.active { background: #4f46e5; }
  .td-dot:not(.active):hover { background: #a5b4fc; }

  /* ── Carousel track ── */
  .td-track {
    display: flex; gap: 18px;
    transition: transform .42s cubic-bezier(.25,.87,.45,.97);
    will-change: transform;
  }

  @keyframes cardSlideIn {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .td-card-anim { animation: cardSlideIn .4s cubic-bezier(.22,1,.36,1) both; }

  @keyframes floatEmpty {
    0%,100% { transform: translateY(0); }
    50%      { transform: translateY(-8px); }
  }
  .float-empty { animation: floatEmpty 3s ease-in-out infinite; }

  .td-tabs-scroll { scrollbar-width: none; }
  .td-tabs-scroll::-webkit-scrollbar { display: none; }

  .td-fade-left {
    pointer-events: none;
    position: absolute; left: 0; top: 0; bottom: 0; width: 32px; z-index: 5;
    background: linear-gradient(to right, rgba(248,250,255,.95), transparent);
  }
  .td-fade-right {
    pointer-events: none;
    position: absolute; right: 0; top: 0; bottom: 0; width: 32px; z-index: 5;
    background: linear-gradient(to left, rgba(253,244,255,.95), transparent);
  }
`

/* ─────────────────────────────────────────────────────────────────────────────
   HELPER CARD  — no price, no reviews/stars
───────────────────────────────────────────────────────────────────────────── */
const HelperCard = ({ item, index, onBook }) => {
  const specArr = toArray(item.speciality)
  const meta    = getPrimary(item.speciality)
  const bgMeta  = BG_META[item.backgroundCheck] || BG_META['Pending']

  const planClass = item.plan === 'Premium' ? 'td-plan-premium'
    : item.plan === 'Basic' ? 'td-plan-basic' : ''

  const age = item.dob
    ? Math.floor((Date.now() - new Date(item.dob)) / (365.25 * 24 * 3600 * 1000))
    : null

  // ── Skill tags ──────────────────────────────────────────────────
  const skillTags = []
  const ck = item.cookDetails         || {}
  const dc = item.deepCleaningDetails || {}
  const bs = item.babySitterDetails   || {}

  if (specArr.includes('Cook')) {
    if (ck.veg)                   skillTags.push('Veg')
    if (ck.nonVeg)                skillTags.push('Non-Veg')
    if (ck.southIndian)           skillTags.push('South Indian')
    if (ck.northIndian)           skillTags.push('North Indian')
    if (ck.specialDishes?.length) skillTags.push(`+${ck.specialDishes.length} dishes`)
  }
  if (specArr.some(s => ['House Maid','Living Maid'].includes(s))) {
    if (dc.floorCleaning)    skillTags.push('Floor')
    if (dc.utensilCleaning)  skillTags.push('Utensils')
    if (dc.clothesIroning)   skillTags.push('Ironing')
    if (dc.bathroomCleaning) skillTags.push('Bathroom')
    if (dc.vacuumCleaning)   skillTags.push('Vacuum')
  }
  if (specArr.some(s => ['Babysitter','Newborn Baby Care'].includes(s))) {
    if (bs.feeding)        skillTags.push('Feeding')
    if (bs.babyMassage)    skillTags.push('Massage')
    if (bs.changingDiaper) skillTags.push('Diaper')
    if (bs.japaCare)       skillTags.push('Japa')
    if (bs.canHandleTwins) skillTags.push('Twins')
  }
  if (specArr.includes('Pet Care'))            skillTags.push('Walking', 'Grooming')
  if (specArr.includes('Senior Citizen Care')) skillTags.push('Companionship', 'Mobility')
  if (specArr.includes('Patient Caretaker'))   skillTags.push('Medical Aid', 'Mobility')

  const lastUpdated = (() => {
    if (!item.date) return null
    const days = Math.floor((Date.now() - item.date) / 86400000)
    if (days < 1)  return 'Today'
    if (days < 30) return `${days}d ago`
    return `${Math.floor(days / 30)}mo ago`
  })()

  return (
    <div
      className="td-card td-card-anim"
      style={{ animationDelay: `${index * 0.06}s`, width: 280 }}
      onClick={onBook}
    >
      {/* ── Image ── */}
      <div className="td-img-wrap">
        <img src={item.image} alt={item.name} loading="lazy" />
        <div className="td-img-overlay" />

        {/* Plan badge — only Premium/Basic */}
        {item.plan && item.plan !== 'Free' && (
          <span className={`td-plan-badge ${planClass}`}>{item.plan}</span>
        )}

        {/* Verified badge */}
        {item.isVerified && (
          <span className="td-verified-badge">
            <svg className="w-3 h-3 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
            </svg>
            Verified
          </span>
        )}

        {/* ✅ Rating badge REMOVED */}
      </div>

      {/* ── Body ── */}
      <div className="td-body">

        {/* Name + availability */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-black text-gray-900 text-base leading-tight truncate">{item.name}</h3>
            {item.address && (
              <div className="td-info-row mt-1">
                <svg className="w-3 h-3 text-orange-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                </svg>
                <span className="truncate">
                  {item.address.line1}{item.address.line2 ? `, ${item.address.line2}` : ''}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <div className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full
              ${item.available ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${item.available ? 'bg-emerald-500 avail-pulse' : 'bg-gray-400'}`} />
              {item.available ? 'Available' : 'Busy'}
            </div>
            {lastUpdated && <span className="text-xs text-gray-400 font-semibold">{lastUpdated}</span>}
          </div>
        </div>

        {/* Speciality + BG check chips */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {specArr.map(s => {
            const m = SPEC_META[s] || SPEC_META['All']
            return (
              <span key={s} className="td-chip"
                style={{ color: m.color, background: m.light, borderColor: m.border }}>
                {m.icon} {s}
              </span>
            )
          })}
          <span className="td-chip"
            style={{ color: bgMeta.color, background: bgMeta.bg, borderColor: bgMeta.border }}>
            {item.backgroundCheck === 'Cleared' ? '✅' : item.backgroundCheck === 'Failed' ? '❌' : '⏳'} {bgMeta.label}
          </span>
        </div>

        {/* Quick stats — Exp · Age · Hours (no price, no rating) */}
        <div className="grid grid-cols-3 gap-2 mb-2">
          {[
            { label: 'Exp',   value: item.experience || '—' },
            { label: 'Age',   value: age ? `${age}y` : '—' },
            { label: 'Hours', value: item.workingHours
                ? `${item.workingHours.start}–${item.workingHours.end}` : '—' },
          ].map(s => (
            <div key={s.label} className="text-center bg-gray-50 rounded-xl py-1.5">
              <p className="text-xs font-black text-gray-800 leading-none"
                style={{ fontSize: s.label === 'Hours' ? 8.5 : undefined }}>
                {s.value}
              </p>
              <p className="text-xs text-gray-400 font-semibold mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Languages */}
        {item.languages?.length > 0 && (
          <div className="td-info-row mb-2">
            <svg className="w-3 h-3 text-indigo-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"/>
            </svg>
            <span className="truncate">{item.languages.slice(0, 3).join(' · ')}</span>
          </div>
        )}

        {/* Service areas */}
        {item.serviceAreas?.length > 0 && (
          <div className="td-info-row mb-2">
            <svg className="w-3 h-3 text-teal-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
            </svg>
            <span className="truncate text-teal-600 font-bold">
              {item.serviceAreas.slice(0, 2).join(', ')}
              {item.serviceAreas.length > 2 ? ` +${item.serviceAreas.length - 2}` : ''}
            </span>
          </div>
        )}

        {/* Skill tags */}
        {skillTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {skillTags.slice(0, 4).map((s, i) => (
              <span key={i} className="td-skill">{s}</span>
            ))}
            {skillTags.length > 4 && (
              <span className="td-skill" style={{ background: meta.light, color: meta.color }}>
                +{skillTags.length - 4}
              </span>
            )}
          </div>
        )}

        {/* ✅ Stars / reviews section REMOVED */}
        {/* ✅ Fee / price section REMOVED */}

        <div className="td-divider" />

        {/* Book CTA — full width since no price */}
        <button
          className="td-book-btn"
          style={{ background: `linear-gradient(135deg, ${meta.color}, ${meta.color}cc)` }}
          onClick={e => { e.stopPropagation(); onBook(); }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          Book Now
        </button>

      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN — max 20 helpers in carousel
───────────────────────────────────────────────────────────────────────────── */
const TopDoctors = () => {
  const navigate    = useNavigate()
  const { doctors } = useContext(AppContext) || { doctors: [] }

  const wrapRef = useRef(null)
  const [activeTab,    setActiveTab]    = useState('All')
  const [currentIdx,   setCurrentIdx]   = useState(0)
  const [visibleCount, setVisibleCount] = useState(3)

  const CARD_W   = 280
  const CARD_GAP = 18
  const STEP     = CARD_W + CARD_GAP

  // ✅ Hard cap at 20
  const filtered = (doctors || [])
    .filter(d => activeTab === 'All' || toArray(d.speciality).includes(activeTab))
    .slice(0, 20)

  const calcVisible = useCallback(() => {
    if (!wrapRef.current) return
    setVisibleCount(Math.max(1, Math.floor((wrapRef.current.offsetWidth + CARD_GAP) / STEP)))
  }, [])

  useEffect(() => {
    calcVisible()
    const ro = new ResizeObserver(calcVisible)
    if (wrapRef.current) ro.observe(wrapRef.current)
    return () => ro.disconnect()
  }, [calcVisible])

  // Reset index whenever tab or filtered list changes
  useEffect(() => { setCurrentIdx(0) }, [activeTab])

  const maxIdx = Math.max(0, filtered.length - visibleCount)
  const goTo   = (idx) => setCurrentIdx(Math.max(0, Math.min(idx, maxIdx)))

  const tabMeta = SPEC_META[activeTab] || SPEC_META['All']

  return (
    <section className="td-root td-section py-14 px-4 sm:px-6 lg:px-8">
      <style>{STYLES}</style>

      <div className="max-w-7xl mx-auto">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full mb-3"
              style={{ background: 'rgba(79,70,229,.08)', color: '#4f46e5', border: '1px solid rgba(79,70,229,.2)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              Top Rated Helpers
            </span>
            <h2 className="sora text-2xl sm:text-3xl font-black text-gray-900 leading-tight">
              Book Trusted Home Help
            </h2>
            <p className="text-gray-500 text-sm mt-1 font-semibold">
              {filtered.length} verified helper{filtered.length !== 1 ? 's' : ''} · background-checked · instant booking
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button className="td-arrow" onClick={() => goTo(currentIdx - 1)} disabled={currentIdx === 0}>
              <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <button className="td-arrow" onClick={() => goTo(currentIdx + 1)} disabled={currentIdx >= maxIdx}>
              <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
            <button
              onClick={() => { navigate('/doctors'); window.scrollTo(0, 0) }}
              className="hidden sm:flex items-center gap-1 text-sm font-bold px-4 py-2 rounded-xl transition-all hover:-translate-y-0.5"
              style={{ color: tabMeta.color, background: tabMeta.light, border: `1.5px solid ${tabMeta.border}` }}
            >
              View All
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="td-tabs-scroll flex gap-2 overflow-x-auto pb-3 mb-6">
          {SPECIALITIES.map(tab => {
            const m        = SPEC_META[tab] || SPEC_META['All']
            const isActive = activeTab === tab
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`td-tab ${isActive ? 'td-tab-active' : ''}`}
                style={isActive
                  ? { background: `linear-gradient(135deg, ${m.color}dd, ${m.color})`, borderColor: m.color }
                  : { background: m.light, borderColor: m.border, color: m.color }
                }
              >
                <span className="text-base">{m.icon}</span>
                {tab}
                {isActive && (
                  <svg className="w-3.5 h-3.5 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                  </svg>
                )}
              </button>
            )
          })}
        </div>

        {/* ── Carousel ── */}
        <div ref={wrapRef} className="relative overflow-hidden">
          {currentIdx > 0      && <div className="td-fade-left" />}
          {currentIdx < maxIdx && <div className="td-fade-right" />}

          {filtered.length > 0 ? (
            <div className="td-track pb-4" style={{ transform: `translateX(-${currentIdx * STEP}px)` }}>
              {filtered.map((item, i) => (
                <HelperCard
                  key={item._id || i}
                  item={item}
                  index={i}
                  onBook={() => { navigate(`/appointment/${item._id}`); window.scrollTo(0, 0) }}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <span className="float-empty text-6xl">🔍</span>
              <div className="text-center">
                <p className="text-lg font-black text-gray-700">No helpers found</p>
                <p className="text-sm text-gray-400 font-semibold mt-1">
                  No <span style={{ color: tabMeta.color }}>{activeTab}</span> helpers available right now
                </p>
              </div>
              <button onClick={() => setActiveTab('All')}
                className="text-sm font-bold px-5 py-2.5 rounded-xl text-white transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
                View All Helpers
              </button>
            </div>
          )}
        </div>

        {/* ── Dots ── */}
        {filtered.length > visibleCount && maxIdx > 0 && (
          <div className="flex justify-center gap-1.5 mt-4">
            {Array.from({ length: maxIdx + 1 }).map((_, i) => (
              <div key={i} className={`td-dot ${i === currentIdx ? 'active' : ''}`}
                style={{ width: i === currentIdx ? 24 : 8 }}
                onClick={() => goTo(i)} />
            ))}
          </div>
        )}

        {/* ── Bottom CTA ── */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-10">
          <button
            onClick={() => { navigate('/doctors'); window.scrollTo(0, 0) }}
            className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-white font-black text-sm transition-all hover:-translate-y-1 hover:shadow-xl"
            style={{ background: 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#a855f7 100%)' }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            Browse All Helpers
          </button>
          <p className="text-xs text-gray-400 font-semibold">
            Background-verified · Instant booking
          </p>
        </div>

      </div>
    </section>
  )
}

export default TopDoctors