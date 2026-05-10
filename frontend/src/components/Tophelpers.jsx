import React, { useContext, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

/* ══════════════════════════════════════════════════════════════════════
   CATEGORY FILTERS  (matches screenshot filter pills)
   ══════════════════════════════════════════════════════════════════════ */
const CATEGORIES = [
  { key: 'all',        label: 'All',          icon: '🏠' },
  { key: 'Cook',       label: 'Cook',          icon: '👨‍🍳' },
  { key: 'Maid',       label: 'Maid',          icon: '🧹' },
  { key: 'Babysitter', label: 'Babysitter',    icon: '👶' },
  { key: 'Cleaner',    label: 'Deep Cleaner',  icon: '✨' },
  { key: 'ParentCare', label: 'Parent Care',   icon: '🧓' },
]

/* ══════════════════════════════════════════════════════════════════════
   Deterministic helpers (stable per _id)
   ══════════════════════════════════════════════════════════════════════ */
const seed  = (id = '') => (id).split('').reduce((a, c) => a + c.charCodeAt(0), 0)
const getRating  = (id) => (3.8 + (seed(id) % 12) / 10).toFixed(1)
const getReviews = (id) => 40  + (seed(id) % 200)
const getExp     = (id) => 1   + (seed(id) % 12)
const getPrice   = (id) => [249, 299, 349, 399, 449, 499][seed(id) % 6]

/* ══════════════════════════════════════════════════════════════════════
   StarRow
   ══════════════════════════════════════════════════════════════════════ */
const StarRow = ({ rating }) => {
  const full = Math.floor(rating)
  const half = (rating - full) >= 0.5
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} width="13" height="13" viewBox="0 0 20 20">
          {i <= full
            ? <polygon points="10,1 12.9,7 19,7.6 14.5,12 16,18 10,14.5 4,18 5.5,12 1,7.6 7.1,7" fill="#fbbf24"/>
            : i === full+1 && half
            ? <>
                <defs><linearGradient id={`hg${i}${rating}`}><stop offset="50%" stopColor="#fbbf24"/><stop offset="50%" stopColor="#e5e7eb"/></linearGradient></defs>
                <polygon points="10,1 12.9,7 19,7.6 14.5,12 16,18 10,14.5 4,18 5.5,12 1,7.6 7.1,7" fill={`url(#hg${i}${rating})`}/>
              </>
            : <polygon points="10,1 12.9,7 19,7.6 14.5,12 16,18 10,14.5 4,18 5.5,12 1,7.6 7.1,7" fill="#e5e7eb"/>
          }
        </svg>
      ))}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════
   HelperCard  (matches screenshot card layout exactly)
   ══════════════════════════════════════════════════════════════════════ */
const HelperCard = ({ item, onBook, onCardClick }) => {
  const [hovered, setHovered] = useState(false)

  const rating  = parseFloat(getRating(item._id))
  const reviews = getReviews(item._id)
  const exp     = getExp(item._id)
  const price   = item.fees || item.price || getPrice(item._id)

  return (
    <div
      onClick={onCardClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative rounded-2xl overflow-hidden cursor-pointer flex flex-col bg-white
                 transition-all duration-300"
      style={{
        border: `1.5px solid ${hovered ? '#bfdbfe' : '#e5e7eb'}`,
        boxShadow: hovered
          ? '0 16px 40px rgba(37,99,235,0.12), 0 0 0 3px #dbeafe'
          : '0 2px 10px rgba(0,0,0,0.06)',
        transform: hovered ? 'translateY(-5px)' : 'translateY(0)',
      }}
    >
      {/* ── Photo area ── */}
      <div
        className="relative w-full overflow-hidden flex items-end justify-center"
        style={{
          background: hovered
            ? 'radial-gradient(ellipse at 50% 100%, #dbeafe 0%, #eff6ff 100%)'
            : 'radial-gradient(ellipse at 50% 100%, #f1f5f9 0%, #f8faff 100%)',
          height: '200px',
          transition: 'background 0.3s',
        }}
      >
        <img
          src={item.image}
          alt={item.name}
          draggable={false}
          className="w-full h-full object-cover object-top transition-transform duration-300"
          style={{ transform: hovered ? 'scale(1.04)' : 'scale(1)' }}
          onError={e => {
            e.target.style.display = 'none'
            e.target.parentElement.style.background = 'linear-gradient(135deg,#eff6ff,#e0e7ff)'
          }}
        />

        {/* Availability dot */}
        <div
          className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1
                     rounded-full text-xs font-bold backdrop-blur-sm"
          style={item.available
            ? { background:'rgba(240,253,244,0.9)', color:'#15803d', border:'1px solid #bbf7d0' }
            : { background:'rgba(243,244,246,0.9)', color:'#6b7280', border:'1px solid #e5e7eb' }
          }
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: item.available ? '#22c55e' : '#9ca3af',
              ...(item.available ? { animation:'pulse 2s infinite' } : {})
            }}
          />
          {item.available ? 'Available' : 'Busy'}
        </div>

        {/* Speciality tag */}
        <div
          className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold backdrop-blur-sm"
          style={{ background:'rgba(239,246,255,0.92)', color:'#1d4ed8', border:'1px solid #bfdbfe' }}
        >
          {item.speciality}
        </div>
      </div>

      {/* ── Card body (matches screenshot layout) ── */}
      <div className="p-4 flex flex-col gap-2 flex-1">

        {/* Name + experience */}
        <div>
          <h3
            className="text-base font-black text-gray-900 leading-tight truncate"
            style={{ fontFamily:"'Sora',sans-serif" }}
          >
            {item.name}
          </h3>
          <p className="text-xs text-gray-400 font-medium mt-0.5">
            {exp} yr{exp > 1 ? 's' : ''} experience
          </p>
        </div>

        {/* Stars + rating + reviews */}
        <div className="flex items-center gap-2">
          <StarRow rating={rating} />
          <span className="text-xs font-black text-amber-500">{rating}</span>
          <span className="text-xs text-gray-400">({reviews})</span>
        </div>

        {/* Price + Verified row */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-0.5">
            <span
              className="text-base font-black"
              style={{ color: hovered ? '#2563eb' : '#1e293b', fontFamily:"'Sora',sans-serif" }}
            >
              ₹{price}
            </span>
            <span className="text-xs text-gray-400 font-medium">/ day</span>
          </div>

          <span
            className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
            style={{ background:'#f0fdf4', color:'#15803d', border:'1px solid #bbf7d0' }}
          >
            <svg width="10" height="10" viewBox="0 0 12 12">
              <path d="M2 6l3 3 5-5" stroke="#22c55e" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
            </svg>
            Verified
          </span>
        </div>

        {/* Book Now button — always visible, turns blue on hover (matches screenshot) */}
        <button
          onClick={e => { e.stopPropagation(); onBook(item) }}
          className="w-full mt-1 py-2.5 rounded-xl text-sm font-black
                     transition-all duration-250 active:scale-95"
          style={{
            background: hovered
              ? 'linear-gradient(135deg,#3b82f6,#2563eb)'
              : '#f1f5f9',
            color: hovered ? '#fff' : '#9ca3af',
            border: hovered ? 'none' : '1px solid #e5e7eb',
            boxShadow: hovered ? '0 4px 14px rgba(37,99,235,.28)' : 'none',
          }}
        >
          Book Now →
        </button>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════
   TopHelpers  (main section component)
   ══════════════════════════════════════════════════════════════════════ */
const TopHelpers = () => {
  const navigate = useNavigate()
  const { doctors } = useContext(AppContext)   // reuse existing context key

  const [activeFilter, setActiveFilter] = useState('all')

  /* filter helpers by speciality */
  const filtered = useMemo(() => {
    const list = doctors || []
    if (activeFilter === 'all') return list.slice(0, 8)
    return list
      .filter(d => (d.speciality || '').toLowerCase() === activeFilter.toLowerCase())
      .slice(0, 8)
  }, [doctors, activeFilter])

  const handleBook = (item) => {
    navigate(`/appointment/${item._id}`)
    window.scrollTo(0, 0)
  }

  const handleCardClick = (item) => {
    navigate(`/appointment/${item._id}`)
    window.scrollTo(0, 0)
  }

  const handleViewAll = () => {
    navigate('/browse-plans')
    window.scrollTo(0, 0)
  }

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Sora:wght@700;800;900&display=swap"
        rel="stylesheet"
      />

      <section
        className="relative py-20 px-4 overflow-hidden"
        style={{ background:'linear-gradient(170deg,#ffffff 0%,#f8faff 55%,#f0f4ff 100%)' }}
      >
        {/* Decorative blobs */}
        <div className="absolute top-0 left-0 w-80 h-80 rounded-full pointer-events-none opacity-25"
          style={{ background:'radial-gradient(circle,#dbeafe,transparent 70%)', transform:'translate(-35%,-35%)' }}/>
        <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full pointer-events-none opacity-20"
          style={{ background:'radial-gradient(circle,#fce7f3,transparent 70%)', transform:'translate(30%,30%)' }}/>

        <div className="relative z-10 max-w-7xl mx-auto">

          {/* ── Section header ── */}
          <div className="flex flex-col items-center gap-4 mb-10 text-center">

            <span
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full
                         text-xs font-bold tracking-widest uppercase"
              style={{ background:'#eff6ff', color:'#1d4ed8', border:'1px solid #bfdbfe' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Trusted Professionals
            </span>

            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 leading-tight"
              style={{ fontFamily:"'Sora',sans-serif", letterSpacing:'-0.02em' }}
            >
              Top Helpers{' '}
              <span
                style={{
                  background:'linear-gradient(90deg,#f97316,#eab308)',
                  WebkitBackgroundClip:'text',
                  WebkitTextFillColor:'transparent',
                }}
              >
                Near You
              </span>
            </h2>

            <p className="text-gray-500 text-base max-w-lg leading-relaxed">
              All background-checked, rated and reviewed by real customers in your neighbourhood.
            </p>
          </div>

          {/* ── Filter pills (matches screenshot exactly) ── */}
          <div className="flex flex-wrap justify-center gap-2.5 mb-10">
            {CATEGORIES.map(cat => {
              const isActive = activeFilter === cat.key
              return (
                <button
                  key={cat.key}
                  onClick={() => setActiveFilter(cat.key)}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm
                             font-bold transition-all duration-200 active:scale-95 border"
                  style={isActive
                    ? {
                        background:'linear-gradient(135deg,#3b82f6,#2563eb)',
                        color:'#fff',
                        borderColor:'transparent',
                        boxShadow:'0 4px 14px rgba(37,99,235,.30)',
                      }
                    : {
                        background:'#ffffff',
                        color:'#374151',
                        borderColor:'#e5e7eb',
                        boxShadow:'0 1px 4px rgba(0,0,0,0.05)',
                      }
                  }
                >
                  <span style={{ fontSize:'14px' }}>{cat.icon}</span>
                  {cat.label}
                </button>
              )
            })}
          </div>

          {/* ── Cards grid ── */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 gap-4">
              <p className="text-5xl">🔍</p>
              <p className="text-base font-bold text-gray-500">
                No helpers found for this category yet.
              </p>
              <button
                onClick={() => setActiveFilter('all')}
                className="text-sm font-bold text-blue-600 bg-blue-50 px-5 py-2
                           rounded-xl border border-blue-200 hover:bg-blue-100 transition-colors"
              >
                Show all helpers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filtered.map((item, idx) => (
                <div
                  key={item._id || idx}
                  style={{ animationDelay:`${idx * 60}ms` }}
                  className="animate-fadeInUp"
                >
                  <HelperCard
                    item={item}
                    onBook={handleBook}
                    onCardClick={() => handleCardClick(item)}
                  />
                </div>
              ))}
            </div>
          )}

          {/* ── View All / Browse Plans CTA ── */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-14">
            <button
              onClick={handleViewAll}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl
                         text-white font-black text-sm transition-all
                         hover:opacity-90 active:scale-95 shadow-lg"
              style={{
                background:'linear-gradient(135deg,#3b82f6,#2563eb)',
                boxShadow:'0 8px 24px rgba(37,99,235,.35)',
              }}
            >
              Browse All Plans
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              </svg>
            </button>

            <button
              onClick={() => { navigate('/doctors'); window.scrollTo(0,0) }}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl
                         text-gray-700 font-bold text-sm transition-all
                         hover:bg-gray-100 active:scale-95 border border-gray-200 bg-white"
            >
              View All Helpers
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          </div>

          {/* ── Stats strip ── */}
          <div
            className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl"
            style={{ background:'rgba(255,255,255,0.7)', border:'1.5px solid #e5e7eb', backdropFilter:'blur(8px)' }}
          >
            {[
              { val:'2,400+', label:'Verified Helpers',  icon:'✅' },
              { val:'50,000+',label:'Bookings Done',      icon:'📋' },
              { val:'4.8★',   label:'Average Rating',    icon:'⭐' },
              { val:'501',    label:'Areas Covered',     icon:'📍' },
            ].map(s => (
              <div key={s.label} className="flex flex-col items-center text-center gap-1">
                <span style={{ fontSize:'20px' }}>{s.icon}</span>
                <p
                  className="text-xl font-black text-gray-900 leading-none"
                  style={{ fontFamily:"'Sora',sans-serif" }}
                >
                  {s.val}
                </p>
                <p className="text-xs text-gray-400 font-medium">{s.label}</p>
              </div>
            ))}
          </div>

        </div>
      </section>
    </>
  )
}

export default TopHelpers
