import React, { useContext, useState, useEffect, useRef } from 'react'
import { assets } from '../assets/assets'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { bengaluruLocations } from '../data/locations'

/* ─────────────────────────────────────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────────────────────────────────────── */
const NAV_ITEMS = [
  { to: '/',             label: 'HOME',         icon: '🏠' },
  { to: '/browse_plans', label: 'BROWSE PLANS', icon: '📋' },
  { to: '/allcooks',      label: 'ALL COOKS',    icon: '👨‍🍳' },
  { to: '/about',        label: 'ABOUT',        icon: '💡' },
  { to: '/contact',      label: 'CONTACT',      icon: '📞' },
]

const ZONE_COLORS = {
  North: '#3b82f6', South: '#10b981', East: '#f97316',
  West: '#8b5cf6', Central: '#ef4444', SouthEast: '#06b6d4', Other: '#64748b',
}

const POPULAR = ['Koramangala', 'Indiranagar', 'Whitefield', 'HSR Layout', 'Jayanagar', 'BTM Layout', 'Rajajinagar', 'Hebbal']

/* ─────────────────────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');

  .nb-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }

  /* Scroll shadow */
  .nb-scrolled {
    box-shadow: 0 4px 28px rgba(0,0,0,.08), 0 1px 6px rgba(0,0,0,.04);
    backdrop-filter: blur(16px);
    background: rgba(255,255,255,.95) !important;
  }

  /* Desktop nav link */
  .nb-link {
    position: relative;
    font-size: 0.76rem; font-weight: 800;
    letter-spacing: .07em; color: #6b7280;
    padding: 6px 4px; text-decoration: none;
    transition: color .2s; white-space: nowrap;
  }
  .nb-link::after {
    content: ''; position: absolute; bottom: 0; left: 50%;
    width: 0; height: 2px;
    background: linear-gradient(90deg, #f97316, #ef4444);
    border-radius: 99px; transform: translateX(-50%);
    transition: width .25s cubic-bezier(.22,1,.36,1);
  }
  .nb-link:hover { color: #f97316; }
  .nb-link:hover::after { width: 70%; }
  .nb-link.nb-active { color: #f97316; }
  .nb-link.nb-active::after { width: 70%; }

  /* Location trigger button */
  .nb-loc-btn {
    display: flex; align-items: center; gap: 6px;
    border: 1.5px solid #e5e7eb; border-radius: 10px;
    padding: 6px 10px; background: #fff;
    cursor: pointer; min-width: 0; max-width: 200px;
    transition: border-color .2s, background .2s, box-shadow .2s;
  }
  .nb-loc-btn:hover { border-color: #f97316; background: #fff7ed; }
  .nb-loc-btn.open  { border-color: #f97316; box-shadow: 0 0 0 3px rgba(249,115,22,.15); }

  /* Location panel dropdown */
  @keyframes locDrop {
    from { opacity:0; transform: translateY(-10px) scale(.97); }
    to   { opacity:1; transform: translateY(0) scale(1); }
  }
  .nb-loc-panel {
    position: absolute; top: calc(100% + 8px); left: 0;
    width: 320px; background: #fff;
    border-radius: 16px; border: 1.5px solid #e5e7eb;
    box-shadow: 0 20px 60px rgba(0,0,0,.14), 0 4px 16px rgba(0,0,0,.07);
    z-index: 200; animation: locDrop .22s cubic-bezier(.22,1,.36,1);
    overflow: hidden;
  }

  /* Mobile location bottom sheet */
  @keyframes sheetUp {
    from { transform: translateY(100%); }
    to   { transform: translateY(0); }
  }
  .nb-loc-sheet {
    position: fixed; bottom: 0; left: 0; right: 0;
    background: #fff; border-radius: 20px 20px 0 0;
    box-shadow: 0 -10px 40px rgba(0,0,0,.18);
    z-index: 999; max-height: 85vh;
    display: flex; flex-direction: column;
    animation: sheetUp .3s cubic-bezier(.22,1,.36,1);
  }
  /* Sheet drag handle */
  .nb-sheet-handle {
    width: 40px; height: 4px; background: #e5e7eb;
    border-radius: 99px; margin: 10px auto 0;
    flex-shrink: 0;
  }

  /* 99acres-style on-load prompt bar */
  @keyframes promptSlide {
    from { opacity:0; transform: translateY(-10px); }
    to   { opacity:1; transform: translateY(0); }
  }
  .nb-prompt {
    animation: promptSlide .4s .15s cubic-bezier(.22,1,.36,1) both;
    background: linear-gradient(135deg, #fff7ed 0%, #fffbeb 100%);
    border-bottom: 2px solid #fed7aa;
  }

  /* Dropdown (user menu) */
  @keyframes dropIn {
    from { opacity:0; transform: translateY(-8px) scale(.97); }
    to   { opacity:1; transform: translateY(0) scale(1); }
  }
  .nb-dropdown { animation: dropIn .2s cubic-bezier(.22,1,.36,1); }

  /* Mobile drawer */
  @keyframes slideInRight  { from { transform: translateX(100%); opacity:0; } to { transform: translateX(0); opacity:1; } }
  @keyframes slideOutRight { from { transform: translateX(0); opacity:1; }   to { transform: translateX(100%); opacity:0; } }
  .nb-drawer-in  { animation: slideInRight  .32s cubic-bezier(.22,1,.36,1) forwards; }
  .nb-drawer-out { animation: slideOutRight .28s cubic-bezier(.55,0,1,.45) forwards; }

  /* Mobile nav item stagger */
  @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
  .nb-mob-item { animation: fadeUp .35s cubic-bezier(.22,1,.36,1) both; }

  /* Hamburger morph */
  .nb-ham-line {
    display: block; width: 22px; height: 2.5px;
    background: #374151; border-radius: 99px;
    transition: all .3s cubic-bezier(.22,1,.36,1); transform-origin: center;
  }
  .nb-ham-open .nb-ham-top { transform: translateY(7.5px) rotate(45deg); }
  .nb-ham-open .nb-ham-mid { opacity:0; transform: scaleX(0); }
  .nb-ham-open .nb-ham-bot { transform: translateY(-7.5px) rotate(-45deg); }

  /* Avatar pulse */
  @keyframes avPulse {
    0%,100% { box-shadow: 0 0 0 0 rgba(249,115,22,.4); }
    50%      { box-shadow: 0 0 0 5px rgba(249,115,22,0); }
  }
  .nb-av-pulse { animation: avPulse 2.5s infinite; }

  /* CTA */
  .nb-cta {
    background: linear-gradient(135deg,#f97316 0%,#ef4444 100%);
    transition: all .25s ease;
  }
  .nb-cta:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(249,115,22,.4); }
  .nb-cta:active { transform: scale(.96); }

  /* Mobile link */
  .nb-mob-link { transition: all .2s ease; border-radius: 14px; }
  .nb-mob-link:hover { background: linear-gradient(135deg,rgba(249,115,22,.08),rgba(239,68,68,.06)); color:#f97316; padding-left:22px; }
  .nb-mob-link.nb-mob-active { background: linear-gradient(135deg,rgba(249,115,22,.1),rgba(239,68,68,.07)); color:#f97316; }

  /* Location search input */
  .nb-search-inp { outline:none; background:transparent; width:100%; font-family:'Nunito',sans-serif; font-size:13px; color:#1e293b; }
  .nb-search-inp::placeholder { color:#9ca3af; }

  /* Pincode badge */
  .nb-pin { font-size:10px; font-weight:800; padding:1px 5px; border-radius:4px; background:#fff7ed; color:#c2410c; flex-shrink:0; }

  /* Popular pill */
  .nb-pop { font-size:11px; font-weight:700; padding:4px 10px; border-radius:99px; border:1.5px solid #e5e7eb; color:#374151; background:#fff; cursor:pointer; transition:all .18s; white-space:nowrap; }
  .nb-pop:hover { border-color:#f97316; color:#f97316; background:#fff7ed; transform:translateY(-1px); }

  /* Loc list item */
  .nb-loc-item { transition:background .14s; cursor:pointer; }
  .nb-loc-item:hover { background:#fff7ed; }
  .nb-loc-item.nb-sel { background:#fff7ed; }

  /* Scrollbar */
  .nb-scroll::-webkit-scrollbar { width:3px; }
  .nb-scroll::-webkit-scrollbar-track { background:transparent; }
  .nb-scroll::-webkit-scrollbar-thumb { background:#fed7aa; border-radius:99px; }

  /* Notif dot */
  .nb-notif { width:8px; height:8px; background:#ef4444; border-radius:50%; border:2px solid #fff; position:absolute; top:-1px; right:-1px; }

  /* Overlay */
  @keyframes fadeIn { from{opacity:0} to{opacity:1} }
  .nb-overlay { animation: fadeIn .2s ease; }
`

/* ─────────────────────────────────────────────────────────────────────────────
   LOCATION PANEL CONTENT (reused in desktop dropdown + mobile sheet)
───────────────────────────────────────────────────────────────────────────── */
const LocationContent = ({ selected, onSelect, onClose, inputRef }) => {
  const [q, setQ] = useState('')
  const locs = bengaluruLocations || []

  const filtered = locs
    .filter(l =>
      l.name.toLowerCase().includes(q.toLowerCase()) ||
      (l.pincode || '').includes(q) ||
      (l.area || '').toLowerCase().includes(q.toLowerCase())
    )
    .slice(0, 80)

  const grouped = filtered.reduce((acc, loc) => {
    const z = loc.zone || 'Other'; (acc[z] = acc[z] || []).push(loc); return acc
  }, {})

  const popularLocs = locs.filter(l => POPULAR.includes(l.name))
  const pick = (loc) => { onSelect(loc); setQ(''); onClose() }

  return (
    <>
      {/* Search box */}
      <div className="p-3 border-b border-gray-100">
        <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-200">
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input ref={inputRef} type="text" value={q} onChange={e => setQ(e.target.value)}
            placeholder="Search area, locality, pincode…" className="nb-search-inp" autoComplete="off"/>
          {q && (
            <button onClick={() => setQ('')} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          )}
        </div>

        {!q && (
          <div className="mt-2.5">
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Popular Areas</p>
            <div className="flex flex-wrap gap-1.5">
              {popularLocs.map(loc => (
                <button key={loc.id} type="button" onClick={() => pick(loc)} className="nb-pop">{loc.name}</button>
              ))}
            </div>
          </div>
        )}
        {q && <p className="text-xs text-gray-400 font-semibold mt-1.5 px-1">{filtered.length} results found</p>}
      </div>

      {/* List */}
      <div className="max-h-60 overflow-y-auto nb-scroll">
        {Object.keys(grouped).length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <p className="text-3xl mb-2">📍</p>
            <p className="text-sm font-bold">No locations found</p>
          </div>
        ) : (
          Object.entries(grouped).map(([zone, items]) => (
            <div key={zone}>
              <div className="px-4 py-1.5 text-xs font-black tracking-widest uppercase bg-gray-50 sticky top-0"
                style={{ color: ZONE_COLORS[zone] || '#64748b' }}>
                ● {zone} Bengaluru
              </div>
              {items.map(loc => {
                const active = selected?.id === loc.id
                return (
                  <button key={loc.id} type="button" onClick={() => pick(loc)}
                    className={`nb-loc-item w-full px-4 py-2.5 flex items-center justify-between text-left ${active ? 'nb-sel' : ''}`}>
                    <div className="flex items-center gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: ZONE_COLORS[zone] || '#94a3b8' }}/>
                      <div>
                        <p className="text-sm font-semibold leading-tight" style={{ color: active ? '#c2410c' : '#1e293b' }}>{loc.name}</p>
                        {loc.area && <p className="text-xs text-gray-400 leading-tight">{loc.area}</p>}
                      </div>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md flex-shrink-0 ml-2"
                      style={{ background: active ? '#fff7ed' : '#f1f5f9', color: active ? '#c2410c' : '#64748b' }}>
                      {loc.pincode}
                    </span>
                  </button>
                )
              })}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
        <button type="button" className="flex items-center gap-1.5 text-xs text-orange-600 font-bold hover:text-orange-700 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
          </svg>
          Use my current location
        </button>
        <span className="text-xs text-gray-400 font-semibold">{(bengaluruLocations || []).length} areas</span>
      </div>
    </>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   NAVBAR
───────────────────────────────────────────────────────────────────────────── */
const Navbar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { token, setToken, userData } = useContext(AppContext)

  const locs = bengaluruLocations || []
  const defaultLoc = locs.find(l => l.name === 'Koramangala') || locs[0] || null

  const [showMenu,     setShowMenu]     = useState(false)
  const [menuExiting,  setMenuExiting]  = useState(false)
  const [scrolled,     setScrolled]     = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedLoc,  setSelectedLoc]  = useState(defaultLoc)
  const [showLocPanel, setShowLocPanel] = useState(false)   // desktop dropdown
  const [showLocSheet, setShowLocSheet] = useState(false)   // mobile bottom sheet
  const [showPrompt,   setShowPrompt]   = useState(true)    // 99acres on-load bar

  const dropdownRef = useRef(null)
  const locRef      = useRef(null)
  const locInput    = useRef(null)
  const mobInput    = useRef(null)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    const h = e => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowDropdown(false) }
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h)
  }, [])

  useEffect(() => {
    const h = e => { if (locRef.current && !locRef.current.contains(e.target)) setShowLocPanel(false) }
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h)
  }, [])

  useEffect(() => { if (showLocPanel) setTimeout(() => locInput.current?.focus(), 80) }, [showLocPanel])
  useEffect(() => { if (showLocSheet) setTimeout(() => mobInput.current?.focus(), 80) }, [showLocSheet])
  useEffect(() => { closeMenu() }, [location.pathname])
  useEffect(() => {
    document.body.style.overflow = (showMenu || showLocSheet) ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [showMenu, showLocSheet])

  const closeMenu = () => {
    if (!showMenu) return
    setMenuExiting(true)
    setTimeout(() => { setShowMenu(false); setMenuExiting(false) }, 260)
  }

  const logout = () => {
    localStorage.removeItem('token'); setToken(false); setShowDropdown(false); navigate('/login')
  }

  const handleLocSelect = (loc) => { setSelectedLoc(loc); setShowPrompt(false) }

  return (
    <>
      <style>{STYLES}</style>

      {/* ════════════════════════════════════════════════════════════
          99ACRES-STYLE ON-LOAD LOCATION PROMPT BAR
      ════════════════════════════════════════════════════════════ */}
      {showPrompt && (
        <div className="nb-prompt w-full sticky top-0 z-[60]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 flex-wrap">

            {/* Left: icon + message */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-gray-800 leading-tight">
                  Showing helpers in{' '}
                  <span className="text-orange-600">{selectedLoc?.name || 'Bengaluru'}</span>
                  {selectedLoc?.pincode && <span className="nb-pin ml-1.5">{selectedLoc.pincode}</span>}
                </p>
                <p className="text-xs text-gray-500 font-semibold leading-tight">Select your locality to find the best helpers nearby</p>
              </div>
            </div>

            {/* Center: quick area pills */}
            <div className="hidden sm:flex items-center gap-2 flex-wrap">
              {['Koramangala', 'Indiranagar', 'Whitefield', 'HSR Layout'].map(name => {
                const loc = locs.find(l => l.name === name)
                return loc ? (
                  <button key={name} onClick={() => handleLocSelect(loc)}
                    className={`nb-pop text-xs py-1 ${selectedLoc?.name === name ? 'border-orange-400 text-orange-600 bg-orange-50' : ''}`}>
                    {name}
                  </button>
                ) : null
              })}
              <button
                onClick={() => { setShowPrompt(false); setShowLocPanel(true) }}
                className="flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700 px-2 py-1 rounded-lg hover:bg-orange-50 transition-all"
              >
                More areas
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>
            </div>

            {/* Right: change + dismiss */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => { setShowPrompt(false); setShowLocPanel(true) }}
                className="text-xs font-black text-white bg-orange-500 hover:bg-orange-600 px-3 py-1.5 rounded-lg transition-all"
              >
                Change
              </button>
              <button onClick={() => setShowPrompt(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1" aria-label="Dismiss">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          MAIN NAVBAR
      ════════════════════════════════════════════════════════════ */}
      <nav className={`nb-root sticky top-0 z-50 bg-white transition-all duration-300 ${scrolled ? 'nb-scrolled' : 'border-b border-gray-100'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-3">

            {/* Logo */}
            <div onClick={() => navigate('/')} className="flex items-center cursor-pointer select-none group flex-shrink-0">
              <img src={assets.logo} alt="Logo" className="h-8 sm:h-9 w-auto transition-transform duration-300 group-hover:scale-105"/>
            </div>

            {/* ── Desktop: Location picker ── */}
            <div className="hidden md:block relative flex-shrink-0" ref={locRef}>
              <button
                type="button"
                onClick={() => setShowLocPanel(p => !p)}
                className={`nb-loc-btn ${showLocPanel ? 'open' : ''}`}
              >
                <svg className="w-4 h-4 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                </svg>
                <div className="text-left flex-1 min-w-0">
                  <p className="text-xs text-gray-400 font-semibold leading-none">Location</p>
                  <p className="text-xs font-black text-gray-900 leading-tight truncate max-w-[110px]">
                    {selectedLoc?.name || 'Select area'}
                  </p>
                </div>
                {selectedLoc?.pincode && <span className="nb-pin">{selectedLoc.pincode}</span>}
                <svg className={`w-3 h-3 text-gray-400 flex-shrink-0 transition-transform duration-200 ${showLocPanel ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>

              {/* Desktop dropdown */}
              {showLocPanel && (
                <div className="nb-loc-panel">
                  <LocationContent
                    selected={selectedLoc}
                    onSelect={handleLocSelect}
                    onClose={() => setShowLocPanel(false)}
                    inputRef={locInput}
                  />
                </div>
              )}
            </div>

            {/* ── Desktop nav links ── */}
            <ul className="hidden md:flex items-center gap-0.5 lg:gap-1 flex-1 justify-center">
              {NAV_ITEMS.map(item => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.to === '/'}
                    className={({ isActive: a }) => `nb-link px-2 lg:px-3 ${a ? 'nb-active' : ''}`}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            {/* ── Right side ── */}
            <div className="flex items-center gap-2 flex-shrink-0">

              {/* Mobile: location pill */}
              <button
                onClick={() => setShowLocSheet(true)}
                className="md:hidden flex items-center gap-1.5 border border-gray-200 rounded-xl px-2.5 py-2 bg-gray-50 hover:bg-orange-50 hover:border-orange-200 transition-all"
              >
                <svg className="w-4 h-4 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                </svg>
                <span className="text-xs font-black text-gray-800 max-w-[70px] truncate">
                  {selectedLoc?.name || 'Location'}
                </span>
              </button>

              {/* Logged in: avatar + dropdown */}
              {token && userData ? (
                <div className="relative" ref={dropdownRef}>
                  <button onClick={() => setShowDropdown(d => !d)}
                    className="flex items-center gap-2 bg-gray-50 hover:bg-orange-50 border border-gray-200 hover:border-orange-200 rounded-2xl px-2.5 py-1.5 transition-all group">
                    <div className="relative flex-shrink-0">
                      <img src={userData.image} alt={userData.name || 'User'}
                        className="w-7 h-7 rounded-xl object-cover nb-av-pulse ring-2 ring-orange-200"/>
                      <span className="nb-notif"/>
                    </div>
                    <span className="hidden sm:block text-xs font-black text-gray-700 group-hover:text-orange-600 max-w-[80px] truncate transition-colors">
                      {userData.name?.split(' ')[0] || 'Account'}
                    </span>
                    <svg className={`w-3 h-3 text-gray-400 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>

                  {showDropdown && (
                    <div className="nb-dropdown absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-gray-100"
                        style={{ background: 'linear-gradient(135deg,#fff7ed,#fffbeb)' }}>
                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Signed in as</p>
                        <p className="text-sm font-black text-gray-900 truncate mt-0.5">{userData.name || 'User'}</p>
                      </div>
                      <div className="p-1.5">
                        {[
                          { label: 'My Profile', path: '/my-profile',
                            icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg> },
                          { label: 'My Appointments', path: '/my-appointments',
                            icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg> },
                        ].map(({ label, path, icon }) => (
                          <button key={label} onClick={() => { navigate(path); setShowDropdown(false) }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-all group">
                            <span className="text-gray-400 group-hover:text-orange-500 transition-colors">{icon}</span>
                            {label}
                          </button>
                        ))}
                        <div className="my-1 border-t border-gray-100"/>
                        <button onClick={logout}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-all">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                          </svg>
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button onClick={() => navigate('/login')}
                  className="nb-cta hidden md:flex items-center gap-2 text-white text-xs font-black px-5 py-2.5 rounded-full">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                  </svg>
                  Create Account
                </button>
              )}

              {/* Hamburger */}
              <button
                onClick={() => showMenu ? closeMenu() : setShowMenu(true)}
                className="md:hidden w-9 h-9 rounded-2xl bg-gray-50 hover:bg-orange-50 border border-gray-200 flex flex-col items-center justify-center gap-[5px] transition-all active:scale-90"
                aria-label="Menu"
              >
                <div className={`flex flex-col gap-[5px] ${(showMenu && !menuExiting) ? 'nb-ham-open' : ''}`}>
                  <span className="nb-ham-line nb-ham-top"/> <span className="nb-ham-line nb-ham-mid"/> <span className="nb-ham-line nb-ham-bot"/>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile location bottom sheet ── */}
        {showLocSheet && (
          <>
            <div className="nb-overlay fixed inset-0 bg-black/40 backdrop-blur-sm z-[998]" onClick={() => setShowLocSheet(false)}/>
            <div className="nb-loc-sheet">
              <div className="nb-sheet-handle"/>
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
                <div>
                  <p className="font-black text-gray-900">Choose Your Location</p>
                  <p className="text-xs text-gray-500 font-semibold mt-0.5">Find helpers near you in Bengaluru</p>
                </div>
                <button onClick={() => setShowLocSheet(false)}
                  className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-red-50 transition-colors group">
                  <svg className="w-4 h-4 text-gray-500 group-hover:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <LocationContent
                  selected={selectedLoc}
                  onSelect={handleLocSelect}
                  onClose={() => setShowLocSheet(false)}
                  inputRef={mobInput}
                />
              </div>
            </div>
          </>
        )}

        {/* ── Mobile drawer ── */}
        {(showMenu || menuExiting) && (
          <>
            <div className="nb-overlay fixed inset-0 bg-black/30 backdrop-blur-sm z-40 md:hidden" onClick={closeMenu}/>
            <div className={`fixed top-0 right-0 bottom-0 w-[82vw] max-w-[340px] bg-white z-50 md:hidden flex flex-col shadow-2xl ${menuExiting ? 'nb-drawer-out' : 'nb-drawer-in'}`}>

              {/* Drawer header */}
              <div className="flex items-center justify-between px-5 py-5 border-b border-gray-100">
                <img src={assets.logo} alt="Logo" className="h-8 w-auto"/>
                <button onClick={closeMenu}
                  className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-red-50 flex items-center justify-center transition-colors group">
                  <svg className="w-4 h-4 text-gray-500 group-hover:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>

              {/* User info */}
              {token && userData && (
                <div className="mx-4 mt-4 p-4 rounded-2xl flex items-center gap-3"
                  style={{ background: 'linear-gradient(135deg,#fff7ed,#fffbeb)', border: '1px solid #fed7aa' }}>
                  <img src={userData.image} alt="" className="w-10 h-10 rounded-xl object-cover ring-2 ring-orange-300"/>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-gray-900 truncate">{userData.name || 'User'}</p>
                    <p className="text-xs text-orange-500 font-semibold">Logged in</p>
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-100 flex-shrink-0"/>
                </div>
              )}

              {/* Location row in drawer */}
              <div className="mx-4 mt-3">
                <button
                  onClick={() => { closeMenu(); setTimeout(() => setShowLocSheet(true), 300) }}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl border-2 border-dashed border-orange-200 bg-orange-50 hover:bg-orange-100 transition-all text-left"
                >
                  <svg className="w-5 h-5 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-orange-400 font-semibold leading-none">Current Location</p>
                    <p className="text-sm font-black text-gray-900 leading-tight truncate">{selectedLoc?.name || 'Select area'}</p>
                  </div>
                  {selectedLoc?.pincode && <span className="nb-pin flex-shrink-0">{selectedLoc.pincode}</span>}
                  <svg className="w-4 h-4 text-orange-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                  </svg>
                </button>
              </div>

              {/* Nav links */}
              <nav className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
                {NAV_ITEMS.map((item, i) => (
                  <div key={item.to} className="nb-mob-item" style={{ animationDelay: `${0.06 + i * 0.05}s` }}>
                    <NavLink to={item.to} end={item.to === '/'} onClick={closeMenu}
                      className={({ isActive: a }) => `nb-mob-link flex items-center gap-4 px-4 py-3.5 w-full font-bold text-sm transition-all ${a ? 'nb-mob-active' : 'text-gray-600'}`}>
                      {({ isActive: a }) => (
                        <>
                          <span className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                            style={{ background: a ? 'rgba(249,115,22,.12)' : 'rgba(107,114,128,.06)' }}>
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                          {a && (
                            <svg className="w-4 h-4 ml-auto text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
                            </svg>
                          )}
                        </>
                      )}
                    </NavLink>
                  </div>
                ))}
              </nav>

              {/* Bottom actions */}
              <div className="px-4 pb-6 pt-4 border-t border-gray-100 space-y-2">
                {token && userData ? (
                  <>
                    <button onClick={() => { navigate('/my-profile'); closeMenu() }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-gray-50 hover:bg-orange-50 text-sm font-bold text-gray-700 hover:text-orange-700 transition-all">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                      </svg> My Profile
                    </button>
                    <button onClick={() => { navigate('/my-appointments'); closeMenu() }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-gray-50 hover:bg-orange-50 text-sm font-bold text-gray-700 hover:text-orange-700 transition-all">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                      </svg> My Appointments
                    </button>
                    <button onClick={logout}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-red-50 hover:bg-red-100 text-sm font-bold text-red-500 transition-all">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                      </svg> Logout
                    </button>
                  </>
                ) : (
                  <button onClick={() => { navigate('/login'); closeMenu() }}
                    className="nb-cta w-full flex items-center justify-center gap-2 text-white text-sm font-black px-6 py-3.5 rounded-2xl">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                    </svg>
                    Create Account
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </nav>
    </>
  )
}

export default Navbar
