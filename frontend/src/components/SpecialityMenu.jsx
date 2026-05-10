import React, { useState, useRef, useEffect, useCallback } from 'react'
import { specialityData } from '../assets/assets'
import { Link, useNavigate } from 'react-router-dom'
 
/* ─────────────────────────────────────────────────────────────────────────────
   INLINE STYLES
───────────────────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800&display=swap');
 
  .spm-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .spm-root .sora { font-family: 'Sora', sans-serif; }
 
  .spm-section {
    background: linear-gradient(180deg, #f8faff 0%, #ffffff 60%, #fdf4ff 100%);
  }
 
  .carousel-track {
    display: flex;
    gap: 20px;
    transition: transform .45s cubic-bezier(.25,.87,.45,.97);
    will-change: transform;
  }
 
  .spm-card {
    flex: 0 0 auto;
    width: 300px;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 2px 12px rgba(0,0,0,.07), 0 1px 4px rgba(0,0,0,.04);
    overflow: hidden;
    transition: transform .28s cubic-bezier(.22,1,.36,1), box-shadow .28s ease;
    cursor: pointer;
    position: relative;
  }
  .spm-card:hover {
    transform: translateY(-6px);
    box-shadow: 0 20px 48px rgba(0,0,0,.13), 0 4px 16px rgba(0,0,0,.07);
  }
 
  .card-img-wrap {
    position: relative;
    width: 100%;
    height: 180px;
    overflow: hidden;
  }
  .card-img-wrap img {
    width: 100%; height: 100%;
    object-fit: cover;
    object-position: center;
    transition: transform .4s ease;
  }
  .spm-card:hover .card-img-wrap img { transform: scale(1.06); }
 
  .featured-badge {
    position: absolute;
    top: 12px; left: 12px;
    background: linear-gradient(135deg, #7c3aed, #a855f7);
    color: #fff;
    font-size: 10px;
    font-weight: 800;
    padding: 3px 10px;
    border-radius: 4px;
    letter-spacing: .04em;
    text-transform: uppercase;
    z-index: 2;
  }
 
  .premium-badge {
    position: absolute;
    top: 12px; left: 12px;
    background: linear-gradient(135deg, #f97316, #ef4444);
    color: #fff;
    font-size: 10px;
    font-weight: 800;
    padding: 3px 10px;
    border-radius: 4px;
    text-transform: uppercase;
    letter-spacing: .04em;
    z-index: 2;
  }
 
  .heart-btn {
    position: absolute;
    top: 10px; right: 10px;
    width: 34px; height: 34px;
    border-radius: 50%;
    background: rgba(255,255,255,.92);
    border: none;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    z-index: 2;
    transition: transform .2s, background .2s;
    box-shadow: 0 2px 8px rgba(0,0,0,.12);
  }
  .heart-btn:hover { transform: scale(1.15); background: #fff; }
  .heart-btn.liked { background: #fef2f2; }
 
  .img-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,.35) 0%, transparent 60%);
    z-index: 1;
  }
 
  .cat-watermark {
    position: absolute;
    bottom: 10px; right: 14px;
    font-size: 28px;
    z-index: 2;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,.3));
    opacity: .9;
  }
 
  .card-logo-wrap {
    position: relative;
    margin-top: -28px;
    margin-left: 16px;
    margin-bottom: 0;
    z-index: 10;
    width: fit-content;
  }
  .card-logo-inner {
    width: 56px; height: 56px;
    border-radius: 50%;
    border: 3px solid #fff;
    box-shadow: 0 3px 12px rgba(0,0,0,.15);
    background: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 24px;
    flex-shrink: 0;
  }
 
  .card-body { padding: 8px 16px 18px; }
  .card-title {
    font-size: 15px;
    font-weight: 800;
    color: #111827;
    margin: 0 0 3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: color .2s;
  }
  .spm-card:hover .card-title { color: #4f46e5; }
  .card-sub {
    font-size: 12px;
    color: #6b7280;
    font-weight: 600;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .card-divider { height: 1px; background: #f3f4f6; margin: 10px 0; }
 
  .card-rating {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #15803d;
    font-size: 11px;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 20px;
  }
 
  .verified-chip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    color: #1d4ed8;
    font-size: 10px;
    font-weight: 800;
    padding: 2px 7px;
    border-radius: 20px;
  }
 
  .arrow-btn {
    width: 40px; height: 40px;
    border-radius: 50%;
    background: #fff;
    border: 1.5px solid #e5e7eb;
    box-shadow: 0 4px 16px rgba(0,0,0,.10);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    transition: all .2s cubic-bezier(.22,1,.36,1);
    flex-shrink: 0;
    z-index: 10;
  }
  .arrow-btn:hover {
    background: #4f46e5;
    border-color: #4f46e5;
    transform: scale(1.1);
    box-shadow: 0 8px 24px rgba(79,70,229,.3);
  }
  .arrow-btn:hover svg { color: #fff; }
  .arrow-btn:disabled { opacity: .35; cursor: not-allowed; transform: none; box-shadow: none; }
 
  .dot {
    height: 6px;
    border-radius: 99px;
    transition: all .3s cubic-bezier(.22,1,.36,1);
    cursor: pointer;
    background: #d1d5db;
  }
  .dot.active { width: 24px !important; background: #4f46e5; }
  .dot:not(.active):hover { background: #a5b4fc; }
 
  @keyframes cardIn {
    from { opacity:0; transform: translateY(20px); }
    to   { opacity:1; transform: translateY(0); }
  }
  .card-animate { animation: cardIn .4s cubic-bezier(.22,1,.36,1) both; }
 
  .title-grad {
    background: linear-gradient(90deg, #4f46e5, #7c3aed, #a855f7);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
 
  @media (max-width: 640px) {
    .spm-card { width: 260px; }
    .card-img-wrap { height: 155px; }
  }
`
 
/* ─────────────────────────────────────────────────────────────────────────────
   SERVICE CATALOGUE — 8 service types
───────────────────────────────────────────────────────────────────────────── */
const SERVICE_META = [
  {
    key: 'Cook',
    icon: '🍳',
    badge: 'Featured',
    badgeType: 'featured',
    serviceType: 'Cook · Chef',
    priceRange: '₹8,000 – ₹20,000 /mo',
    rating: 4.8,
    reviews: 312,
    areas: ['Koramangala', 'Indiranagar', 'HSR Layout'],
    gradient: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
    accentColor: '#f97316',
  },
  {
    key: 'House Maid',
    icon: '🧹',
    badge: 'Featured',
    badgeType: 'featured',
    serviceType: 'House Maid · Helper',
    priceRange: '₹6,000 – ₹14,000 /mo',
    rating: 4.6,
    reviews: 245,
    areas: ['Whitefield', 'BTM Layout', 'Jayanagar'],
    gradient: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
    accentColor: '#8b5cf6',
  },
  {
    key: 'Babysitter',
    icon: '🍼',
    badge: 'Top Rated',
    badgeType: 'premium',
    serviceType: 'Babysitter · Nanny',
    priceRange: '₹10,000 – ₹22,000 /mo',
    rating: 4.9,
    reviews: 187,
    areas: ['Rajajinagar', 'Malleswaram', 'Yeshwanthpur'],
    gradient: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
    accentColor: '#ec4899',
  },
  {
    key: 'Living Maid',
    icon: '🛏️',
    badge: 'Featured',
    badgeType: 'featured',
    serviceType: 'Live-In Maid · Full-Time',
    priceRange: '₹9,000 – ₹18,000 /mo',
    rating: 4.7,
    reviews: 158,
    areas: ['Hebbal', 'Yelahanka', 'Sahakara Nagar'],
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    accentColor: '#0ea5e9',
  },
  {
    key: 'Senior Citizen Care',
    icon: '🤝',
    badge: 'Premium',
    badgeType: 'premium',
    serviceType: 'Elderly · Senior Care',
    priceRange: '₹12,000 – ₹28,000 /mo',
    rating: 4.8,
    reviews: 98,
    areas: ['JP Nagar', 'Banashankari', 'Kanakapura Rd'],
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    accentColor: '#10b981',
  },
  {
    key: 'Pet Care',
    icon: '🐾',
    badge: 'Featured',
    badgeType: 'featured',
    serviceType: 'Pet Sitter · Dog Walker',
    priceRange: '₹3,000 – ₹10,000 /mo',
    rating: 4.7,
    reviews: 112,
    areas: ['Indiranagar', 'Koramangala', 'HSR Layout'],
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    accentColor: '#f59e0b',
  },
  {
    key: 'Patient Caretaker',
    icon: '🏥',
    badge: 'Premium',
    badgeType: 'premium',
    serviceType: 'Patient Care · Medical Aid',
    priceRange: '₹14,000 – ₹30,000 /mo',
    rating: 4.9,
    reviews: 76,
    areas: ['Rajajinagar', 'Malleswaram', 'Jayanagar'],
    gradient: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
    accentColor: '#ef4444',
  },
  {
    key: 'Newborn Baby Care',
    icon: '👶',
    badge: 'Top Rated',
    badgeType: 'premium',
    serviceType: 'Newborn · Japa Care',
    priceRange: '₹15,000 – ₹35,000 /mo',
    rating: 4.9,
    reviews: 143,
    areas: ['Whitefield', 'HSR Layout', 'Bellandur'],
    gradient: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
    accentColor: '#a855f7',
  },
]
 
/* ── Placeholder image when no real image ── */
const PlaceholderImg = ({ gradient, icon, label }) => (
  <div
    className="w-full h-full flex flex-col items-center justify-center gap-2"
    style={{ background: gradient }}
  >
    <span style={{ fontSize: 52, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.2))' }}>{icon}</span>
    <span style={{ color: 'rgba(255,255,255,.85)', fontSize: 13, fontWeight: 700, letterSpacing: '.04em' }}>{label}</span>
  </div>
)
 
/* ─────────────────────────────────────────────────────────────────────────────
   SINGLE CARD
───────────────────────────────────────────────────────────────────────────── */
const ServiceCard = ({ item, meta, index, liked, onLike, onClick }) => {
  return (
    <div
      className="spm-card card-animate"
      style={{ animationDelay: `${index * 0.07}s` }}
      onClick={onClick}
    >
      {/* Image area */}
      <div className="card-img-wrap">
        {item?.image ? (
          <img src={item.image} alt={meta.key} />
        ) : (
          <PlaceholderImg gradient={meta.gradient} icon={meta.icon} label={meta.key} />
        )}
        <div className="img-overlay" />
        {meta.badgeType === 'premium'
          ? <span className="premium-badge">{meta.badge}</span>
          : <span className="featured-badge">{meta.badge}</span>
        }
        <button
          className={`heart-btn ${liked ? 'liked' : ''}`}
          onClick={e => { e.stopPropagation(); onLike(); }}
        >
          <svg className="w-4 h-4" fill={liked ? "#ef4444" : "none"} viewBox="0 0 24 24"
            stroke={liked ? "#ef4444" : "#9ca3af"} strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
          </svg>
        </button>
        <span className="cat-watermark">{meta.icon}</span>
      </div>
 
      {/* Circular icon overlapping */}
      <div className="card-logo-wrap">
        <div className="card-logo-inner" style={{ border: `3px solid ${meta.accentColor}22` }}>
          <span style={{ fontSize: 26 }}>{meta.icon}</span>
        </div>
      </div>
 
      {/* Card body */}
      <div className="card-body">
        <h3 className="card-title">{meta.key}</h3>
        <p className="card-sub">
          <svg className="w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
          </svg>
          {meta.areas[0]}, {meta.areas[1]}
        </p>
 
        <div className="flex items-center gap-1.5 mb-2">
          <span className="card-rating">
            <svg className="w-3 h-3 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
            </svg>
            {meta.rating} ({meta.reviews})
          </span>
          <span className="verified-chip">
            <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
            </svg>
            Verified
          </span>
        </div>
 
        <div className="card-divider" />
 
        <div className="flex items-center justify-between">
          <p className="card-price" hidden>{meta.priceRange}</p>
          <button
            className="text-xs font-bold px-3 py-1.5 rounded-xl text-white transition-all hover:opacity-90 active:scale-95"
            style={{ background: meta.gradient }}
            onClick={e => { e.stopPropagation(); onClick(); }}
          >
            View →
          </button>
        </div>
      </div>
    </div>
  )
}
 
/* ─────────────────────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────────────────────── */
const SpecialityMenu = () => {
  const navigate  = useNavigate()
  const trackRef  = useRef(null)
  const wrapRef   = useRef(null)
 
  const CARD_W   = 300
  const CARD_GAP = 20
  const STEP     = CARD_W + CARD_GAP
 
  // Merge specialityData with SERVICE_META by matching key
  const cards = SERVICE_META.map(meta => {
    // Try exact match first, then loose match on any word overlap
    const item =
      (specialityData || []).find(s => s.speciality === meta.key) ||
      (specialityData || []).find(s =>
        meta.key.toLowerCase().includes((s.speciality || '').toLowerCase()) ||
        (s.speciality || '').toLowerCase().includes(meta.key.toLowerCase().split(' ')[0])
      ) ||
      null
    return { meta, item }
  })
 
  const [currentIdx,   setCurrentIdx]   = useState(0)
  const [likedCards,   setLikedCards]   = useState({})
  const [visibleCount, setVisibleCount] = useState(3)
 
  const calcVisible = useCallback(() => {
    if (!wrapRef.current) return
    const w = wrapRef.current.offsetWidth - 80
    setVisibleCount(Math.max(1, Math.floor(w / STEP)))
  }, [])
 
  useEffect(() => {
    calcVisible()
    window.addEventListener('resize', calcVisible)
    return () => window.removeEventListener('resize', calcVisible)
  }, [calcVisible])
 
  const maxIdx = Math.max(0, cards.length - visibleCount)
 
  const goTo = (idx) => setCurrentIdx(Math.max(0, Math.min(idx, maxIdx)))
 
  const toggleLike = (key) => setLikedCards(prev => ({ ...prev, [key]: !prev[key] }))
 
  const translateX = currentIdx * STEP
 
  return (
    <section className="spm-root spm-section py-14 px-4 sm:px-6 lg:px-8">
      <style>{STYLES}</style>
 
      <div className="max-w-7xl mx-auto">
 
        {/* ── Section Header ── */}
        <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-3"
              style={{ background: 'rgba(79,70,229,.08)', color: '#4f46e5', border: '1px solid rgba(79,70,229,.2)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              Handpicked Services
            </span>
            <h2 className="sora text-2xl sm:text-3xl font-black text-gray-900 leading-tight">
              Featured Home Helpers
            </h2>
            <p className="text-gray-500 text-sm mt-1 font-semibold">
              Top-rated cooks, maids &amp; caregivers in Bengaluru
            </p>
          </div>
 
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <button className="arrow-btn" onClick={() => goTo(currentIdx - 1)} disabled={currentIdx === 0} aria-label="Previous">
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
                </svg>
              </button>
              <button className="arrow-btn" onClick={() => goTo(currentIdx + 1)} disabled={currentIdx >= maxIdx} aria-label="Next">
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
                </svg>
              </button>
            </div>
            <Link to="/doctors" onClick={() => window.scrollTo(0, 0)}
              className="hidden sm:flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors px-4 py-2 rounded-xl hover:bg-indigo-50">
              View All
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              </svg>
            </Link>
          </div>
        </div>
 
        {/* ── Carousel ── */}
        <div ref={wrapRef} className="relative overflow-hidden">
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 z-10"
            style={{ background: 'linear-gradient(to right, rgba(248,250,255,.9), transparent)', display: currentIdx > 0 ? 'block' : 'none' }} />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 z-10"
            style={{ background: 'linear-gradient(to left, rgba(248,250,255,.9), transparent)', display: currentIdx < maxIdx ? 'block' : 'none' }} />
 
          <div ref={trackRef} className="carousel-track pb-4" style={{ transform: `translateX(-${translateX}px)` }}>
            {cards.map(({ meta, item }, i) => (
              <ServiceCard
                key={meta.key}
                index={i}
                item={item}
                meta={meta}
                liked={!!likedCards[meta.key]}
                onLike={() => toggleLike(meta.key)}
                onClick={() => { navigate('/doctors'); window.scrollTo(0, 0); }}
              />
            ))}
          </div>
        </div>
 
        {/* ── Dots indicator ── */}
        <div className="flex items-center justify-center gap-1.5 mt-5">
          {Array.from({ length: maxIdx + 1 }).map((_, i) => (
            <div key={i} className={`dot ${i === currentIdx ? 'active' : ''}`}
              style={{ width: i === currentIdx ? 24 : 8 }}
              onClick={() => goTo(i)} />
          ))}
        </div>
 
        {/* ── Mobile View All ── */}
        <div className="flex items-center justify-center mt-8 sm:hidden">
          <Link to="/doctors" onClick={() => window.scrollTo(0, 0)}
            className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-white font-bold text-sm"
            style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
            Browse All Services
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>
 
        {/* ── Quick category pills ── */}
        <div className="flex flex-wrap justify-center gap-2 mt-8">
          {SERVICE_META.map(meta => (
            <Link key={meta.key} to="/doctors" onClick={() => window.scrollTo(0, 0)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold border-2 transition-all hover:-translate-y-0.5 hover:shadow-md"
              style={{ borderColor: meta.accentColor + '44', color: meta.accentColor, background: meta.accentColor + '0d' }}>
              <span>{meta.icon}</span>
              {meta.key}
            </Link>
          ))}
        </div>
 
      </div>
    </section>
  )
}
 
export default SpecialityMenu