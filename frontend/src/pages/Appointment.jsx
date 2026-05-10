import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import RelatedDoctors from '../components/RelatedDoctors'
import axios from 'axios'
import { toast } from 'react-toastify'

// ── Meta maps — all 8 services ────────────────────────────────────────────────
const SPECIALITY_META = {
  'Cook':                { icon: '🍳', gradient: 'from-orange-400 to-amber-500',   light: 'bg-orange-50  text-orange-600  border-orange-200'  },
  'House Maid':          { icon: '🧹', gradient: 'from-violet-400 to-purple-500',  light: 'bg-violet-50  text-violet-600  border-violet-200'  },
  'Babysitter':          { icon: '🍼', gradient: 'from-pink-400 to-rose-500',      light: 'bg-pink-50    text-pink-600    border-pink-200'    },
  'Living Maid':         { icon: '🛏️', gradient: 'from-sky-400 to-cyan-500',       light: 'bg-sky-50     text-sky-600     border-sky-200'     },
  'Senior Citizen Care': { icon: '🤝', gradient: 'from-emerald-400 to-green-500',  light: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  'Pet Care':            { icon: '🐾', gradient: 'from-amber-400 to-yellow-500',   light: 'bg-amber-50   text-amber-600   border-amber-200'   },
  'Patient Caretaker':   { icon: '🏥', gradient: 'from-red-400 to-rose-500',       light: 'bg-red-50     text-red-600     border-red-200'     },
  'Newborn Baby Care':   { icon: '👶', gradient: 'from-violet-400 to-purple-600',  light: 'bg-violet-50  text-violet-700  border-violet-200'  },
}

const BG_META = {
  Cleared: { label: 'Background Cleared', icon: '✅', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  Pending: { label: 'Check Pending',      icon: '⏳', color: 'text-amber-700   bg-amber-50   border-amber-200'   },
  Failed:  { label: 'Not Cleared',        icon: '❌', color: 'text-red-600     bg-red-50     border-red-200'     },
}

const PLAN_META = {
  Premium: { label: 'Premium', icon: '⭐', color: 'from-yellow-400 to-amber-500'  },
  Basic:   { label: 'Basic',   icon: '🔵', color: 'from-blue-400   to-indigo-500' },
  Free:    { label: 'Free',    icon: '○',  color: 'from-gray-300   to-gray-400'   },
}

// ── Inline CSS ────────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Playfair+Display:wght@700&display=swap');

  .appt-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .appt-root .font-display { font-family: 'Playfair Display', serif; }

  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes shimmer {
    0%   { background-position: -200% center; }
    100% { background-position:  200% center; }
  }
  @keyframes pulseRing {
    0%,100% { box-shadow: 0 0 0 0 rgba(99,102,241,.35); }
    50%      { box-shadow: 0 0 0 10px rgba(99,102,241,0); }
  }
  @keyframes bounceIn {
    0%   { transform: scale(0.8); opacity: 0; }
    60%  { transform: scale(1.08); }
    100% { transform: scale(1);   opacity: 1; }
  }
  @keyframes gradientShift {
    0%,100% { background-position: 0%   50%; }
    50%      { background-position: 100% 50%; }
  }
  @keyframes float {
    0%,100% { transform: translateY(0); }
    50%      { transform: translateY(-6px); }
  }

  .anim-fade    { animation: fadeSlideUp .45s cubic-bezier(.22,1,.36,1) both; }
  .anim-delay-1 { animation-delay: .07s; }
  .anim-delay-2 { animation-delay: .14s; }
  .anim-delay-3 { animation-delay: .21s; }
  .anim-delay-4 { animation-delay: .28s; }

  .shimmer-text {
    background: linear-gradient(90deg,#6366f1 0%,#a855f7 40%,#ec4899 60%,#6366f1 100%);
    background-size: 200% auto;
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    animation: shimmer 3s linear infinite;
  }

  .gradient-animate { background-size: 200% 200%; animation: gradientShift 4s ease infinite; }

  .card-hover { transition: transform .25s cubic-bezier(.22,1,.36,1), box-shadow .25s ease; }
  .card-hover:hover { transform: translateY(-3px); box-shadow: 0 20px 40px rgba(99,102,241,.13); }

  .slot-btn { transition: all .2s cubic-bezier(.22,1,.36,1); }
  .slot-btn:hover:not(:disabled) { transform: translateY(-2px); }
  .slot-btn.active-slot { animation: bounceIn .3s cubic-bezier(.22,1,.36,1); }

  .verify-pulse { animation: pulseRing 2s infinite; }
  .float-icon   { animation: float 3s ease-in-out infinite; }

  .phone-btn {
    background: linear-gradient(135deg,#6366f1 0%,#8b5cf6 50%,#a855f7 100%);
    background-size: 200% 200%; transition: all .3s ease;
  }
  .phone-btn:hover {
    background-position: right center;
    transform: translateY(-2px);
    box-shadow: 0 12px 30px rgba(99,102,241,.4);
  }
  .phone-btn:active { transform: scale(0.97); }

  .book-btn {
    background: linear-gradient(135deg,#f97316 0%,#f59e0b 100%);
    background-size: 200% 200%; transition: all .3s ease;
  }
  .book-btn:hover:not(:disabled) {
    background-position: right center;
    transform: translateY(-2px);
    box-shadow: 0 12px 30px rgba(249,115,22,.4);
  }
  .book-btn:active:not(:disabled) { transform: scale(0.97); }

  .skill-row {
    transition: background .2s ease, transform .2s ease;
    border-radius: 12px;
  }
  .skill-row:hover { background: rgba(99,102,241,.05); transform: translateX(3px); }

  .collapsible-content { animation: fadeSlideUp .3s cubic-bezier(.22,1,.36,1); }

  .star-filled { filter: drop-shadow(0 1px 3px rgba(250,204,21,.6)); }

  ::-webkit-scrollbar { height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #c7d2fe; border-radius: 99px; }
`

// ── Star Rating ───────────────────────────────────────────────────────────────
const Stars = ({ rating = 0, reviews = 0 }) => (
  <div className="flex items-center gap-1">
    {[1,2,3,4,5].map(s => (
      <svg key={s}
        className={`w-4 h-4 ${s <= Math.round(rating) ? 'text-amber-400 star-filled' : 'text-gray-200'}`}
        fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
      </svg>
    ))}
    <span className="text-sm font-bold text-gray-700 ml-1">{rating > 0 ? rating.toFixed(1) : '—'}</span>
    <span className="text-xs text-gray-400 ml-0.5">({reviews})</span>
  </div>
)

// ── SubItem ───────────────────────────────────────────────────────────────────
const SubItem = ({ label, value }) => (
  <div className={`skill-row flex items-center justify-between px-3 py-2.5 border-b border-gray-50 last:border-0 ${!value ? 'opacity-40' : ''}`}>
    <span className="text-sm text-gray-700 font-medium">{label}</span>
    {value
      ? <span className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-xs">✅</span>
      : <span className="w-6 h-6 rounded-full bg-red-50 flex items-center justify-center text-xs">❌</span>
    }
  </div>
)

// ── Collapsible Section ───────────────────────────────────────────────────────
const CollapsibleSection = ({ title, icon, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-2xl overflow-hidden mb-3 border border-indigo-100/60 shadow-sm">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 bg-gradient-to-r from-indigo-50/80 to-purple-50/40 hover:from-indigo-100/80 transition-colors"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-gray-800">
          <span className="text-lg">{icon}</span> {title}
        </span>
        <div className={`w-7 h-7 rounded-full bg-white/80 shadow-sm flex items-center justify-center transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
          <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
      </button>
      {open && (
        <div className="px-5 pb-4 bg-white collapsible-content">{children}</div>
      )}
    </div>
  )
}

// ── SkillItem ─────────────────────────────────────────────────────────────────
const SkillItem = ({ icon, label, checked }) => (
  <div className="skill-row flex items-center gap-3 p-3">
    <span className="text-xl w-8 flex-shrink-0 text-center">{icon}</span>
    <span className={`text-sm font-semibold flex-1 ${checked ? 'text-gray-800' : 'text-gray-400'}`}>{label}</span>
    {checked
      ? <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-xs">✅</span>
      : <span className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center text-xs opacity-50">❌</span>
    }
  </div>
)

// ── AboutRow ──────────────────────────────────────────────────────────────────
const AboutRow = ({ label, value, icon }) =>
  value ? (
    <div className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
      <span className="text-base w-6 flex-shrink-0 mt-0.5">{icon}</span>
      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider w-24 flex-shrink-0 mt-1">{label}</span>
      <span className="text-sm text-gray-800 font-semibold flex-1">{value}</span>
    </div>
  ) : null

// ── InfoChip ──────────────────────────────────────────────────────────────────
const InfoChip = ({ children, className = '' }) => (
  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${className}`}>
    {children}
  </span>
)

/* ════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════════════════════════════════ */
const Appointment = () => {
  const { docId } = useParams()
  const { doctors, currencySymbol, backendUrl, token, getDoctosData, AllUserinfo } = useContext(AppContext)

  const daysOfWeek = ['SUN','MON','TUE','WED','THU','FRI','SAT']
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const [docInfo,   setDocInfo]   = useState(false)
  const [docSlots,  setDocSlots]  = useState([])
  const [slotIndex, setSlotIndex] = useState(0)
  const [slotTime,  setSlotTime]  = useState('')
  const [isBooking, setIsBooking] = useState(false)
  const [showPhone, setShowPhone] = useState(false)

  const navigate = useNavigate()

  const fetchDocInfo = () => {
    const info = doctors.find(doc => doc._id === docId)
    setDocInfo(info)
  }

  const getAvailableSlots = () => {
    setDocSlots([])
    const today = new Date()
    for (let i = 0; i < 7; i++) {
      let currentDate = new Date(today)
      currentDate.setDate(today.getDate() + i)
      let endTime = new Date(today)
      endTime.setDate(today.getDate() + i)
      endTime.setHours(21, 0, 0, 0)

      if (today.getDate() === currentDate.getDate()) {
        const slots    = [10,12,14,16,18,20]
        const nextHour = currentDate.getHours() + 1
        const validHour = slots.find(h => h > nextHour) || null
        if (!validHour) { setDocSlots(prev => [...prev, []]); continue }
        currentDate.setHours(validHour, 0, 0, 0)
      } else {
        currentDate.setHours(10, 0, 0, 0)
      }

      const timeSlots = []
      while (currentDate < endTime) {
        const formattedTime = currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        const slotDate = `${currentDate.getDate()}_${currentDate.getMonth()+1}_${currentDate.getFullYear()}`
        const isAvailable = !(docInfo.slots_booked[slotDate]?.includes(formattedTime))
        if (isAvailable) timeSlots.push({ datetime: new Date(currentDate), time: formattedTime })
        currentDate.setHours(currentDate.getHours() + 2)
      }
      setDocSlots(prev => [...prev, timeSlots])
    }
  }

  const bookAppointment = async () => {
    if (!token)    { toast.warning('Login to book appointment'); return navigate('/login') }
    if (!slotTime) { toast.warning('Please select a time slot'); return }
    const date = docSlots[slotIndex][0]?.datetime
    if (!date) return
    const slotDate = `${date.getDate()}_${date.getMonth()+1}_${date.getFullYear()}`
    setIsBooking(true)
    try {
      const { data } = await axios.post(
        backendUrl + '/api/user/book-appointment',
        { docId, slotDate, slotTime },
        { headers: { token } }
      )
      if (data.success) { toast.success(data.message); getDoctosData(); navigate('/my-appointments') }
      else toast.error(data.message)
    } catch (error) { toast.error(error.message) }
    finally { setIsBooking(false) }
  }

  useEffect(() => { if (doctors.length > 0) fetchDocInfo() }, [doctors, docId])
  useEffect(() => { if (docInfo) getAvailableSlots() }, [docInfo])

  if (!docInfo) return (
    <div className="flex items-center justify-center min-h-64">
      <div className="relative w-14 h-14">
        <div className="w-14 h-14 border-4 border-indigo-100 rounded-full"/>
        <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"/>
      </div>
    </div>
  )

  const meta   = SPECIALITY_META[docInfo.speciality] || { icon: '👤', gradient: 'from-gray-400 to-gray-500', light: 'bg-gray-50 text-gray-600 border-gray-200' }
  const bgMeta = BG_META[docInfo.backgroundCheck]    || BG_META['Pending']
  const plMeta = PLAN_META[docInfo.plan]             || PLAN_META['Free']
  const totalSlots = docSlots.reduce((sum, d) => sum + d.length, 0)

  const age = docInfo.dob
    ? Math.floor((Date.now() - new Date(docInfo.dob)) / (365.25*24*3600*1000))
    : null

  const dc = docInfo.deepCleaningDetails || {}
  const ck = docInfo.cookDetails         || {}
  const bs = docInfo.babySitterDetails   || {}

  const lastUpdated = (() => {
    if (!docInfo.date) return null
    const diff  = Date.now() - docInfo.date
    const days  = Math.floor(diff / 86400000)
    if (days < 30) return `${days}d ago`
    return `${Math.floor(days/30)}mo ago`
  })()

  /* ── Which collapsible sections to show based on speciality ── */
  const showCleaningDetails  = ['House Maid', 'Living Maid'].includes(docInfo.speciality)
  const showCookDetails      = docInfo.speciality === 'Cook'
  const showBabyDetails      = ['Babysitter', 'Newborn Baby Care'].includes(docInfo.speciality)
  const showSeniorCareNote   = docInfo.speciality === 'Senior Citizen Care'
  const showPetCareNote      = docInfo.speciality === 'Pet Care'
  const showPatientCareNote  = docInfo.speciality === 'Patient Caretaker'

  /* ── Skills grid items mapped by speciality ── */
  const SKILL_GRID = [
    { icon: '🍳', label: 'Cooking',             checked: docInfo.speciality === 'Cook'                                  },
    { icon: '🧹', label: 'House Cleaning',       checked: ['House Maid', 'Living Maid'].includes(docInfo.speciality)    },
    { icon: '🍼', label: 'Baby Sitting',         checked: docInfo.speciality === 'Babysitter'                           },
    { icon: '👶', label: 'Newborn Baby Care',    checked: docInfo.speciality === 'Newborn Baby Care'                    },
    { icon: '🤝', label: 'Senior Citizen Care',  checked: docInfo.speciality === 'Senior Citizen Care'                  },
    { icon: '🐾', label: 'Pet Care',             checked: docInfo.speciality === 'Pet Care'                             },
    { icon: '🏥', label: 'Patient Caretaking',   checked: docInfo.speciality === 'Patient Caretaker'                    },
    { icon: '🛏️', label: 'Live-in Help',         checked: docInfo.speciality === 'Living Maid'                          },
  ]

  return (
    <div className="appt-root">
      <style>{STYLES}</style>

      <div className="min-h-screen" style={{ background: 'linear-gradient(160deg, #f0f4ff 0%, #faf5ff 40%, #fff7ed 100%)' }}>
        <div className="max-w-2xl mx-auto px-4 py-6 pb-16">

          {/* Back bar */}
          <div className="anim-fade flex items-center gap-3 mb-5">
            <button onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-2xl bg-white shadow-md flex items-center justify-center hover:bg-indigo-50 transition-all hover:shadow-lg active:scale-95">
              <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-widest">Helper Profile</p>
              <p className="text-lg font-black text-gray-900 leading-tight">{docInfo.name}</p>
            </div>
          </div>

          {/* ══ HERO CARD ══════════════════════════════════════════════ */}
          <div className="anim-fade anim-delay-1 bg-white rounded-3xl shadow-xl shadow-indigo-100/40 overflow-hidden mb-4 card-hover">
            <div className={`h-1.5 w-full bg-gradient-to-r ${meta.gradient}`} />

            <div className="p-5">
              <div className="flex gap-4">

                {/* Photo */}
                <div className="relative flex-shrink-0">
                  <div className={`p-0.5 rounded-2xl bg-gradient-to-br ${meta.gradient}`}>
                    <img src={docInfo.image} alt={docInfo.name}
                      className="w-28 h-32 rounded-2xl object-cover object-top bg-gray-100"/>
                  </div>
                  {docInfo.isVerified && (
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center verify-pulse">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                        <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                        </svg>
                      </div>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <h1 className="text-xl font-black text-gray-900 leading-tight font-display">{docInfo.name}</h1>
                      {docInfo.address && (
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                          <svg className="w-3 h-3 text-indigo-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                          </svg>
                          <span className="truncate">{docInfo.address.line1}{docInfo.address.line2 ? `, ${docInfo.address.line2}` : ''}</span>
                        </div>
                      )}
                    </div>
                    {lastUpdated && (
                      <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full flex-shrink-0">{lastUpdated}</span>
                    )}
                  </div>

                  {/* Quick stats */}
                  <div className="flex gap-2 my-2 flex-wrap text-xs">
                    <div className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2 py-1 rounded-lg font-bold">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      {docInfo.experience}
                    </div>
                    {docInfo.workingHours && (
                      <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded-lg font-bold">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                        </svg>
                        {docInfo.workingHours.start}–{docInfo.workingHours.end}
                      </div>
                    )}
                  
                  </div>

                  
                  {/* Chips */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <InfoChip className={meta.light}>{meta.icon} {docInfo.speciality}</InfoChip>
                    <InfoChip className={bgMeta.color}>{bgMeta.icon} {bgMeta.label}</InfoChip>
                   
                  </div>
                </div>
              </div>

              {/* View Phone Button */}
              <button
                onClick={() => {
                  if (!token) { toast.warning('Login to view contact'); return navigate('/login') }
                  const sub = AllUserinfo?.subscription
                  const isActive = sub && sub.status === 'active' && new Date(sub.endDate) >= new Date()
                  if (!isActive) { toast.warning('Please purchase a plan to view contact'); return navigate('/browse_plans') }
                  setShowPhone(true)
                }}
                className="phone-btn mt-4 w-full flex items-center justify-center gap-2.5 text-white font-bold py-3.5 rounded-2xl gradient-animate"
              >
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                </svg>
                <span className="text-sm tracking-wide">
                  {showPhone && docInfo?.phone ? docInfo.phone : 'View Mobile Number'}
                </span>
                {!showPhone && (
                  <svg className="w-4 h-4 opacity-70" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* ══ PROFILE DETAILS — no tab switcher, always visible ══════ */}
          <div className="space-y-4">

            {/* About */}
            <div className="anim-fade bg-white rounded-3xl border border-gray-100 shadow-sm p-5 card-hover">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                  </svg>
                </div>
                <h2 className="text-base font-black text-gray-900">About {docInfo.name}</h2>
              </div>
              <AboutRow icon="📍" label="Location"  value={docInfo.address ? `${docInfo.address.line1}${docInfo.address.line2 ? ', '+docInfo.address.line2 : ''}` : null}/>
              {age && <AboutRow icon="🎂" label="Age"      value={`${age} Years`}/>}
              <AboutRow icon="👤" label="Gender"    value={docInfo.gender}/>
              <AboutRow icon="🗣️"  label="Languages" value={docInfo.languages?.join(', ')}/>
              <AboutRow icon="📞" label="Phone"     value={showPhone ? docInfo.phone : (docInfo.phone ? '••••••••••' : null)}/>
              <AboutRow icon="🏫" label="Degree"    value={docInfo.degree}/>
              {docInfo.about && (
                <div className="mt-4 pt-4 border-t border-gray-50">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Bio</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{docInfo.about}</p>
                </div>
              )}
            </div>

            {/* Service Areas */}
            {docInfo.serviceAreas?.length > 0 && (
              <div className="anim-fade anim-delay-1 bg-white rounded-3xl border border-gray-100 shadow-sm p-5 card-hover">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                  </div>
                  <h3 className="text-sm font-black text-gray-900">Service Areas</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {docInfo.serviceAreas.map((a, i) => (
                    <span key={i} className="bg-gradient-to-r from-teal-50 to-cyan-50 text-teal-700 border border-teal-200 text-xs px-3 py-1.5 rounded-full font-bold cursor-default">
                      📍 {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Skills grid */}
            <div className="anim-fade anim-delay-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-5 card-hover">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
                  </svg>
                </div>
                <h2 className="text-base font-black text-gray-900">Services &amp; Skills</h2>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {SKILL_GRID.map((s, i) => <SkillItem key={i} icon={s.icon} label={s.label} checked={s.checked}/>)}
              </div>
            </div>

            {/* ── Collapsible speciality-specific sections ── */}
            <div className="anim-fade anim-delay-3">

              {/* 🧹 House Maid / Living Maid */}
              {showCleaningDetails && (
                <CollapsibleSection title="Cleaning Details" icon="🧹">
                  <SubItem label="Bathroom Cleaning"               value={dc.bathroomCleaning}     />
                  <SubItem label="Clothes Ironing"                 value={dc.clothesIroning}       />
                  <SubItem label="Clothes Washing (By Hand)"       value={dc.clothesWashingByHand} />
                  <SubItem label="Clothes Washing (Machine)"       value={dc.clothesWashByMachine} />
                  <SubItem label="Dusting"                         value={dc.dusting}              />
                  <SubItem label="Floor Cleaning"                  value={dc.floorCleaning}        />
                  <SubItem label="Grocery Shopping"                value={dc.groceryShopping}      />
                  <SubItem label="Vacuum Cleaning"                 value={dc.vacuumCleaning}       />
                  <SubItem label="Utensil Cleaning"                value={dc.utensilCleaning}      />
                </CollapsibleSection>
              )}

              {/* 🍳 Cook */}
              {showCookDetails && (
                <CollapsibleSection title="Cooking Details" icon="🍳">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest pt-3 pb-2">Food Type</p>
                  <SubItem label="Vegetarian"    value={ck.veg}    />
                  <SubItem label="Non-Vegetarian" value={ck.nonVeg} />
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest pt-4 pb-2">Cuisine</p>
                  <SubItem label="South Indian"  value={ck.southIndian} />
                  <SubItem label="North Indian"  value={ck.northIndian} />
                  <SubItem label="Both Cuisines" value={ck.both}        />
                  {ck.specialDishes?.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-50">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Special Dishes</p>
                      <div className="flex flex-wrap gap-2">
                        {ck.specialDishes.map((d, i) => (
                          <span key={i} className="bg-orange-50 text-orange-600 border border-orange-100 text-xs px-2.5 py-1 rounded-full font-bold">{d}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </CollapsibleSection>
              )}

              {/* 🍼 Babysitter / 👶 Newborn Baby Care */}
              {showBabyDetails && (
                <CollapsibleSection title={docInfo.speciality === 'Newborn Baby Care' ? 'Newborn Baby Care Details' : 'Baby Care Details'} icon={docInfo.speciality === 'Newborn Baby Care' ? '👶' : '🍼'}>
                  <SubItem label="Baby Bathing"             value={bs.babyBathing}           />
                  <SubItem label="Baby Massage"             value={bs.babyMassage}           />
                  <SubItem label="Changing Diaper"          value={bs.changingDiaper}        />
                  <SubItem label="Cleaning Baby Utensils"   value={bs.cleaningBabyUtensils}  />
                  <SubItem label="Feeding"                  value={bs.feeding}               />
                  <SubItem label="Mother Massage"           value={bs.motherMassage}         />
                  <SubItem label="Preparing Baby Food"      value={bs.preparingBabyFood}     />
                  <SubItem label="Preparing Baby for Sleep" value={bs.preparingBabyForSleep} />
                  <SubItem label="Taking Baby for a Walk"   value={bs.prepareBabyForWalk}    />
                  <SubItem label="Washing Baby Clothes"     value={bs.washingBabyClothes}    />
                  <SubItem label="Japa Care (Post-natal)"   value={bs.japaCare}              />
                  <SubItem label="Can Handle Twins"         value={bs.canHandleTwins}        />
                  {bs.youngestBabyAgeMonths !== undefined && (
                    <div className="mt-3 pt-3 border-t border-gray-50">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Youngest baby cared for</p>
                      <p className="text-sm font-bold text-indigo-600">{bs.youngestBabyAgeMonths} Months old</p>
                    </div>
                  )}
                </CollapsibleSection>
              )}

              {/* 🤝 Senior Citizen Care */}
              {showSeniorCareNote && (
                <CollapsibleSection title="Senior Citizen Care Details" icon="🤝">
                  <p className="text-sm text-gray-500 py-3 leading-relaxed">
                    This helper specialises in elderly and senior citizen care — companionship, mobility assistance, medical reminders, and post-surgery support. See the bio above for detailed service information.
                  </p>
                </CollapsibleSection>
              )}

              {/* 🐾 Pet Care */}
              {showPetCareNote && (
                <CollapsibleSection title="Pet Care Details" icon="🐾">
                  <p className="text-sm text-gray-500 py-3 leading-relaxed">
                    This helper offers pet care services including dog walking, grooming, feeding, sitting, and general pet companionship. Refer to the bio for specific services offered.
                  </p>
                </CollapsibleSection>
              )}

              {/* 🏥 Patient Caretaker */}
              {showPatientCareNote && (
                <CollapsibleSection title="Patient Caretaker Details" icon="🏥">
                  <p className="text-sm text-gray-500 py-3 leading-relaxed">
                    This helper specialises in patient care — post-surgery recovery, physiotherapy support, bedridden patient care, and hospital companion services. Refer to the bio and qualifications for detailed information.
                  </p>
                </CollapsibleSection>
              )}
            </div>

            {/* ══ BOOKING SECTION — inline, no tab ════════════════════════ */}
            <div className="anim-fade anim-delay-4 bg-white rounded-3xl border border-gray-100 shadow-sm p-5 card-hover">
             

          

            
            </div>

          </div>{/* end space-y-4 */}

          {/* Related helpers */}
          <div className="mt-8">
            <RelatedDoctors speciality={docInfo.speciality} docId={docId}/>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Appointment