import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

/* ══════════════════════════════════════════════════════════════════════
   SERVICE CATEGORIES
   ══════════════════════════════════════════════════════════════════════ */
const SERVICE_CATEGORIES = [
  { key: 'Cook',       label: 'Cook',         icon: '👨‍🍳', desc: 'Daily meal preparation'     },
  { key: 'Maid',       label: 'Maid',         icon: '🧹', desc: 'Home cleaning & maintenance' },
  { key: 'Babysitter', label: 'Babysitter',   icon: '👶', desc: 'Child care & supervision'    },
  { key: 'Cleaner',    label: 'Deep Cleaner', icon: '✨', desc: 'Deep cleaning & sanitizing'  },
  { key: 'ParentCare', label: 'Parent Care',  icon: '🧓', desc: 'Elderly companion & care'    },
]

/* ══════════════════════════════════════════════════════════════════════
   PLAN DATA
   ══════════════════════════════════════════════════════════════════════ */
function getFeatures(tier) {
  const base = ['Background Verified','Rated & Reviewed','Instant Booking','Cancel Anytime']
  const gold = [...base,'Priority Matching','Replacement Guarantee','Dedicated Manager']
  const prem = [...gold,'Same-day Replacement','Insurance Covered','Multiple Addresses','WhatsApp Support 24/7']
  return tier === 'Silver' ? base : tier === 'Gold' ? gold : prem
}

const buildPlan = (id, tier, billing, price, sessions, helpers, services, popular=false, saving=null) => ({
  id, tier, billing, price, popular, saving,
  sessions, helpers,
  validity: billing === 'Monthly' ? '30 Days' : '365 Days',
  services, // array of service keys
  features: getFeatures(tier),
})

const PLAN_DATA = {
  Monthly: {
    Silver: [
      buildPlan('s-m-1','Silver','Monthly', 499,'3 / Week',  1,['Cook']),
      buildPlan('s-m-2','Silver','Monthly', 699,'5 / Week',  1,['Cook','Maid']),
    ],
    Gold: [
      buildPlan('g-m-1','Gold',  'Monthly', 999,'Daily',     1,['Cook','Maid','Cleaner'],                    true),
      buildPlan('g-m-2','Gold',  'Monthly',1299,'Daily',     2,['Cook','Maid','Cleaner','Babysitter']),
    ],
    Premium: [
      buildPlan('p-m-1','Premium','Monthly',1799,'Unlimited',3,['Cook','Maid','Cleaner','Babysitter','ParentCare']),
      buildPlan('p-m-2','Premium','Monthly',2299,'Unlimited',4,['Cook','Maid','Cleaner','Babysitter','ParentCare']),
    ],
  },
  Yearly: {
    Silver: [
      buildPlan('s-y-1','Silver','Yearly', 4999,'3 / Week',  1,['Cook'],                                  false,'₹990'),
      buildPlan('s-y-2','Silver','Yearly', 6999,'5 / Week',  1,['Cook','Maid'],                           false,'₹1,390'),
    ],
    Gold: [
      buildPlan('g-y-1','Gold',  'Yearly', 9999,'Daily',     1,['Cook','Maid','Cleaner'],                  true,'₹1,990'),
      buildPlan('g-y-2','Gold',  'Yearly',12999,'Daily',     2,['Cook','Maid','Cleaner','Babysitter'],     false,'₹2,590'),
    ],
    Premium: [
      buildPlan('p-y-1','Premium','Yearly',17999,'Unlimited',3,['Cook','Maid','Cleaner','Babysitter','ParentCare'],false,'₹3,590'),
      buildPlan('p-y-2','Premium','Yearly',21999,'Unlimited',4,['Cook','Maid','Cleaner','Babysitter','ParentCare'],false,'₹5,590'),
    ],
  },
}

/* ══════════════════════════════════════════════════════════════════════
   TIER META
   ══════════════════════════════════════════════════════════════════════ */
const TIER_META = {
  Silver:  { icon:'🥈', gradient:'linear-gradient(135deg,#64748b,#94a3b8)', light:'#f1f5f9', ring:'#cbd5e1', text:'#334155', badge:'#e2e8f0', badgeText:'#475569', accent:'#64748b', tagline:'Perfect to start' },
  Gold:    { icon:'🥇', gradient:'linear-gradient(135deg,#d97706,#f59e0b)', light:'#fffbeb', ring:'#fde68a', text:'#92400e', badge:'#fef3c7', badgeText:'#b45309', accent:'#f59e0b', tagline:'Best for families' },
  Premium: { icon:'💎', gradient:'linear-gradient(135deg,#4f46e5,#7c3aed)', light:'#f5f3ff', ring:'#c4b5fd', text:'#4c1d95', badge:'#ede9fe', badgeText:'#5b21b6', accent:'#7c3aed', tagline:'Full household covered' },
}

const SIDEBAR_TABS = ['All Services','Silver','Gold','Premium']

/* ══════════════════════════════════════════════════════════════════════
   ServiceTag
   ══════════════════════════════════════════════════════════════════════ */
const ServiceTag = ({ sk, dark }) => {
  const s = SERVICE_CATEGORIES.find(c => c.key === sk)
  if (!s) return null
  return (
    <span
      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold"
      style={dark
        ? { background:'rgba(255,255,255,0.12)', color:'#e2e8f0', border:'1px solid rgba(255,255,255,0.2)' }
        : { background:'#f0f9ff', color:'#0369a1', border:'1px solid #bae6fd' }
      }
    >
      <span style={{fontSize:'11px'}}>{s.icon}</span> {s.label}
    </span>
  )
}

/* ══════════════════════════════════════════════════════════════════════
   PlanCard
   ══════════════════════════════════════════════════════════════════════ */
const PlanCard = ({ plan, onBook }) => {
  const [showFeat, setShowFeat] = useState(false)
  const meta = TIER_META[plan.tier]
  const dark = plan.popular

  return (
    <div
      className="relative rounded-2xl overflow-hidden flex flex-col
                 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1.5"
      style={{
        background: dark ? 'linear-gradient(160deg,#0f172a,#1e3a5f)' : '#fff',
        border: dark ? '2px solid #3b82f6' : `1.5px solid ${meta.ring}`,
        boxShadow: dark ? '0 16px 48px rgba(37,99,235,0.22)' : '0 2px 12px rgba(0,0,0,0.06)',
      }}
    >
      {/* Popular ribbon */}
      {dark && (
        <div className="flex items-center justify-center gap-1.5 py-2 text-xs font-black
                        tracking-widest uppercase"
          style={{ background:'linear-gradient(90deg,#f59e0b,#f97316)', color:'#fff' }}>
          ⭐ Most Popular
        </div>
      )}

      {/* Saving badge */}
      {plan.saving && (
        <div className="absolute z-10 px-2.5 py-1 rounded-full text-xs font-black"
          style={{ top: dark?'44px':'12px', right:'12px',
                   background:'#dcfce7', color:'#15803d', border:'1px solid #bbf7d0' }}>
          Save {plan.saving}
        </div>
      )}

      <div className={`p-5 flex flex-col gap-4 flex-1 ${dark?'pt-4':''}`}>

        {/* Tier badge */}
        <span className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full
                         text-xs font-black uppercase tracking-wider"
          style={{
            background: dark ? 'rgba(255,255,255,0.12)' : meta.badge,
            color: dark ? '#fff' : meta.badgeText,
            border: dark ? '1px solid rgba(255,255,255,0.2)' : `1px solid ${meta.ring}`,
          }}>
          {meta.icon} {meta.label}
        </span>

        {/* Price */}
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black"
              style={{ fontFamily:"'Sora',sans-serif", color: dark?'#fff':'#0f172a' }}>
              ₹{plan.price.toLocaleString('en-IN')}
            </span>
            <span className="text-xs font-bold"
              style={{ color: dark?'rgba(255,255,255,0.4)':'#94a3b8' }}>
              +GST
            </span>
          </div>
          <p className="text-xs mt-0.5 font-medium"
            style={{ color: dark?'rgba(255,255,255,0.4)':'#94a3b8' }}>
            {plan.billing==='Yearly'
              ? `₹${Math.round(plan.price/12).toLocaleString('en-IN')}/mo · billed annually`
              : 'Billed every month'}
          </p>
          <p className="text-xs mt-1 font-semibold italic"
            style={{ color: dark?'#93c5fd':meta.accent }}>
            {meta.tagline}
          </p>
        </div>

        {/* Specs grid */}
        <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl"
          style={{
            background: dark?'rgba(255,255,255,0.07)':meta.light,
            border: dark?'1px solid rgba(255,255,255,0.1)':`1px solid ${meta.ring}`,
          }}>
          {[
            { label:'Schedule', val:plan.sessions },
            { label:'Helpers',  val:`${plan.helpers} Pro` },
            { label:'Validity', val:plan.validity },
          ].map(({label,val}) => (
            <div key={label} className="text-center">
              <p className="text-xs font-black leading-tight"
                style={{ fontFamily:"'Sora',sans-serif", color:dark?'#fff':meta.text }}>
                {val}
              </p>
              <p className="text-[10px] mt-0.5 font-medium"
                style={{ color:dark?'rgba(255,255,255,0.4)':'#94a3b8' }}>
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Services included */}
        <div>
          <p className="text-xs font-bold mb-2"
            style={{ color:dark?'rgba(255,255,255,0.5)':'#64748b' }}>
            Services included
          </p>
          <div className="flex flex-wrap gap-1.5">
            {plan.services.map(sk => <ServiceTag key={sk} sk={sk} dark={dark} />)}
          </div>
        </div>

        {/* Feature toggle */}
        <div>
          <button onClick={() => setShowFeat(v=>!v)}
            className="flex items-center gap-1.5 text-xs font-bold transition-colors"
            style={{ color:dark?'#93c5fd':meta.accent }}>
            <span className="w-4 h-4 flex items-center justify-center rounded-full text-[10px]"
              style={{ background:dark?'rgba(147,197,253,0.2)':`${meta.accent}20` }}>
              {showFeat?'▲':'▼'}
            </span>
            {showFeat?'Hide':'Show'} all {plan.features.length} features
          </button>

          {showFeat && (
            <ul className="mt-3 flex flex-col gap-1.5">
              {plan.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-xs font-medium"
                  style={{ color:dark?'rgba(255,255,255,0.75)':'#475569' }}>
                  <span className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background:dark?'rgba(34,197,94,0.18)':'#f0fdf4',
                      border:dark?'1px solid rgba(34,197,94,0.3)':'1px solid #bbf7d0',
                    }}>
                    <svg width="8" height="8" viewBox="0 0 12 12">
                      <path d="M2 6l3 3 5-5" stroke={dark?'#4ade80':'#22c55e'}
                        strokeWidth="2.5" fill="none" strokeLinecap="round"/>
                    </svg>
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex-1"/>

        {/* CTA */}
        <button onClick={() => onBook(plan)}
          className="w-full py-3.5 rounded-xl text-sm font-black text-white
                     transition-all duration-200 active:scale-95 hover:opacity-90"
          style={{
            background: dark ? 'linear-gradient(135deg,#3b82f6,#2563eb)' : meta.gradient,
            boxShadow: `0 6px 20px ${meta.accent}50`,
          }}>
          Subscribe Now →
        </button>

        <p className="text-center text-xs"
          style={{ color:dark?'rgba(255,255,255,0.28)':'#cbd5e1' }}>
          No lock-in · Cancel anytime
        </p>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════
   AccordionGroup
   ══════════════════════════════════════════════════════════════════════ */
const AccordionGroup = ({ tier, plans, defaultOpen, onBook }) => {
  const [open, setOpen] = useState(defaultOpen)
  const meta = TIER_META[tier]

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ border:`1.5px solid ${meta.ring}`, background:'#fff' }}>

      <button onClick={() => setOpen(o=>!o)}
        className="w-full flex items-center justify-between px-5 py-4
                   hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black"
            style={{ background:meta.light, color:meta.text, border:`1.5px solid ${meta.ring}` }}>
            <span className="text-base">{meta.icon}</span>{meta.label}
          </span>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full"
            style={{ background:meta.badge, color:meta.badgeText, border:`1px solid ${meta.ring}` }}>
            {plans.length} plan{plans.length>1?'s':''}
          </span>
          <span className="hidden sm:inline text-xs text-gray-400 italic">{meta.tagline}</span>
        </div>
        <span className="w-8 h-8 flex items-center justify-center rounded-full text-lg
                         font-bold border border-gray-200 text-gray-500 flex-shrink-0"
          style={{ transition:'transform .25s', transform:open?'rotate(45deg)':'rotate(0)' }}>
          +
        </span>
      </button>

      {open && (
        <div className="px-5 pb-6 border-t border-gray-100" style={{ paddingTop:'1.25rem' }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {plans.map(plan => <PlanCard key={plan.id} plan={plan} onBook={onBook} />)}
          </div>
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════
   CompareTable
   ══════════════════════════════════════════════════════════════════════ */
const COMPARE_ROWS = [
  { label:'Background Verified',    Silver:true,  Gold:true,  Premium:true  },
  { label:'Instant Booking',        Silver:true,  Gold:true,  Premium:true  },
  { label:'Cancel Anytime',         Silver:true,  Gold:true,  Premium:true  },
  { label:'Priority Matching',      Silver:false, Gold:true,  Premium:true  },
  { label:'Replacement Guarantee',  Silver:false, Gold:true,  Premium:true  },
  { label:'Dedicated Manager',      Silver:false, Gold:true,  Premium:true  },
  { label:'Same-day Replacement',   Silver:false, Gold:false, Premium:true  },
  { label:'Insurance Covered',      Silver:false, Gold:false, Premium:true  },
  { label:'Multiple Addresses',     Silver:false, Gold:false, Premium:true  },
  { label:'WhatsApp Support 24/7',  Silver:false, Gold:false, Premium:true  },
]

const Tick = () => (
  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full"
    style={{ background:'#dcfce7' }}>
    <svg width="10" height="10" viewBox="0 0 12 12">
      <path d="M2 6l3 3 5-5" stroke="#16a34a" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    </svg>
  </span>
)
const Cross = () => (
  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full"
    style={{ background:'#f3f4f6' }}>
    <svg width="8" height="8" viewBox="0 0 12 12">
      <path d="M3 3l6 6M9 3l-6 6" stroke="#d1d5db" strokeWidth="2" fill="none" strokeLinecap="round"/>
    </svg>
  </span>
)

const CompareTable = () => (
  <div className="rounded-2xl overflow-hidden"
    style={{ border:'1.5px solid #e5e7eb', background:'#fff' }}>
    <div className="px-5 py-4 border-b border-gray-100"
      style={{ background:'linear-gradient(to right,#f8faff,#f0f4ff)' }}>
      <h3 className="text-base font-black text-gray-900"
        style={{ fontFamily:"'Sora',sans-serif" }}>
        📊 Plan Comparison
      </h3>
      <p className="text-xs text-gray-400 mt-0.5">See exactly what each tier includes</p>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm">
        <thead>
          <tr style={{ background:'#f8fafc' }}>
            <th className="text-left px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider w-1/2">
              Feature
            </th>
            {['Silver','Gold','Premium'].map(tier => {
              const m = TIER_META[tier]
              return (
                <th key={tier} className="px-3 py-3 text-center">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black"
                    style={{ background:m.badge, color:m.badgeText, border:`1px solid ${m.ring}` }}>
                    {m.icon} {tier}
                  </span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {COMPARE_ROWS.map(row => (
            <tr key={row.label} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
              <td className="px-5 py-2.5 text-xs font-semibold text-gray-700">{row.label}</td>
              {['Silver','Gold','Premium'].map(tier => (
                <td key={tier} className="px-3 py-2.5 text-center">
                  {row[tier] ? <Tick /> : <Cross />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)

/* ══════════════════════════════════════════════════════════════════════
   BrowsePlans  (main export)
   ══════════════════════════════════════════════════════════════════════ */
const BrowsePlans = () => {
  const navigate = useNavigate()

  const [billing,       setBilling]       = useState('Monthly')
  const [activeTab,     setActiveTab]     = useState('All Services')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [booked,        setBooked]        = useState(null)
  const [showCompare,   setShowCompare]   = useState(false)

  const handleBook = (plan) => {
    setBooked(plan)
    setTimeout(() => setBooked(null), 4000)
  }

  const tiers = activeTab === 'All Services'
    ? ['Silver','Gold','Premium']
    : [activeTab]

  const getPlans = (tier) => {
    const all = PLAN_DATA[billing][tier] || []
    if (serviceFilter === 'all') return all
    return all.filter(p => p.services.includes(serviceFilter))
  }

  const totalPlans = useMemo(() =>
    Object.values(PLAN_DATA[billing]).flat().length, [billing])

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Sora:wght@700;800;900&display=swap"
        rel="stylesheet"
      />

      <div className="min-h-screen"
        style={{ background:'linear-gradient(160deg,#f8faff 0%,#f0f4ff 50%,#fff 100%)' }}>

        {/* ══ SUBNAV ════════════════════════════════════════════════ */}
        <div className="sticky top-0 z-40 border-b border-gray-100"
          style={{ background:'rgba(255,255,255,0.96)', backdropFilter:'blur(14px)' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-1 overflow-x-auto py-3">
              {['Discover','Browse Plans','My Bookings','Services','Pay Bills','Help'].map(tab => (
                <button key={tab}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold
                               transition-all border ${tab==='Browse Plans'
                    ? 'text-blue-700 bg-blue-50 border-blue-200'
                    : 'text-gray-600 border-transparent hover:bg-gray-50'}`}>
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex gap-7">

          {/* ══ SIDEBAR ═══════════════════════════════════════════ */}
          <aside className="hidden lg:flex flex-col gap-2 flex-shrink-0 w-56">
            <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1 px-3">
              Plan Category
            </p>
            {SIDEBAR_TABS.map(tab => {
              const isActive = activeTab === tab
              const meta = TIER_META[tab]
              return (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm
                             font-semibold text-left transition-all"
                  style={isActive
                    ? { background:meta?meta.light:'#eff6ff', color:meta?meta.text:'#1d4ed8',
                        border:`1.5px solid ${meta?meta.ring:'#bfdbfe'}`, fontWeight:800 }
                    : { background:'#fff', color:'#6b7280', border:'1.5px solid #e5e7eb' }
                  }>
                  <span className="text-base">{meta?.icon ?? '🏠'}</span>
                  {tab}
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full"
                      style={{ background:meta?meta.accent:'#3b82f6' }} />
                  )}
                </button>
              )
            })}

            {/* Service filter */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2 px-3">
                Filter by Service
              </p>
              {[{key:'all',label:'All Services',icon:'🏠'},...SERVICE_CATEGORIES].map(s => (
                <button key={s.key} onClick={() => setServiceFilter(s.key)}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl
                             text-xs font-semibold text-left transition-all mb-1"
                  style={serviceFilter===s.key
                    ? { background:'#eff6ff', color:'#1d4ed8', border:'1.5px solid #bfdbfe', fontWeight:800 }
                    : { background:'#fff', color:'#6b7280', border:'1.5px solid #e5e7eb' }
                  }>
                  <span>{s.icon}</span>{s.label}
                </button>
              ))}
            </div>
          </aside>

          {/* ══ MAIN ══════════════════════════════════════════════ */}
          <main className="flex-1 min-w-0 flex flex-col gap-6">

            {/* Heading + billing toggle */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-tight"
                  style={{ fontFamily:"'Sora',sans-serif", letterSpacing:'-0.02em' }}>
                  {activeTab==='All Services'
                    ? 'Subscription Plans'
                    : `${TIER_META[activeTab]?.icon} ${activeTab} Plans`}
                </h1>
                <p className="text-sm text-gray-400 mt-1">
                  {billing==='Yearly'
                    ? `💰 Save up to 2 months · ${totalPlans} plans available`
                    : `✅ Flexible month-to-month · ${totalPlans} plans`}
                </p>
              </div>

              {/* Billing toggle */}
              <div className="flex items-center self-start rounded-2xl p-1.5 gap-0.5 flex-shrink-0"
                style={{ background:'#f1f5f9', border:'1.5px solid #e2e8f0' }}>
                {['Monthly','Yearly'].map(b => (
                  <button key={b} onClick={() => setBilling(b)}
                    className="relative flex items-center gap-1.5 px-5 py-2.5 rounded-xl
                               text-sm font-bold transition-all duration-200"
                    style={billing===b
                      ? { background:'linear-gradient(135deg,#3b82f6,#2563eb)', color:'#fff', boxShadow:'0 4px 12px rgba(37,99,235,.30)' }
                      : { color:'#64748b' }
                    }>
                    {b}
                    {b==='Yearly' && (
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full"
                        style={billing==='Yearly'
                          ? { background:'rgba(255,255,255,0.22)', color:'#fff' }
                          : { background:'#dcfce7', color:'#15803d' }
                        }>
                        −17%
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile category pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {SIDEBAR_TABS.map(tab => {
                const isActive = activeTab===tab
                const meta = TIER_META[tab]
                return (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl
                               text-xs font-bold transition-all border"
                    style={isActive
                      ? { background:meta?meta.gradient:'linear-gradient(135deg,#3b82f6,#2563eb)', color:'#fff', borderColor:'transparent' }
                      : { background:'#fff', color:'#6b7280', borderColor:'#e5e7eb' }
                    }>
                    {meta?.icon??'🏠'} {tab}
                  </button>
                )
              })}
            </div>

            {/* Service filter bar (mobile visible) */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[{key:'all',label:'All',icon:'🏠'},...SERVICE_CATEGORIES].map(s => (
                <button key={s.key} onClick={() => setServiceFilter(s.key)}
                  className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl
                             text-xs font-bold border transition-all"
                  style={serviceFilter===s.key
                    ? { background:'linear-gradient(135deg,#0f172a,#1e3a5f)', color:'#fff', borderColor:'transparent' }
                    : { background:'#fff', color:'#6b7280', borderColor:'#e5e7eb' }
                  }>
                  <span style={{fontSize:'13px'}}>{s.icon}</span> {s.label}
                </button>
              ))}
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { val:'2,400+', label:'Verified Helpers',     color:'#eff6ff', text:'#1d4ed8', border:'#bfdbfe' },
                { val:'98%',    label:'Satisfaction Rate',    color:'#f0fdf4', text:'#15803d', border:'#bbf7d0' },
                { val:'4.8★',   label:'Average Rating',       color:'#fffbeb', text:'#b45309', border:'#fde68a' },
              ].map(s => (
                <div key={s.label} className="rounded-2xl px-4 py-3 text-center"
                  style={{ background:s.color, border:`1.5px solid ${s.border}` }}>
                  <p className="text-2xl font-black leading-none"
                    style={{ fontFamily:"'Sora',sans-serif", color:s.text }}>{s.val}</p>
                  <p className="text-xs mt-1 font-semibold" style={{ color:s.text, opacity:.7 }}>{s.label}</p>
                </div>
              ))}
            </div>

            {/* Accordions */}
            {tiers.map(tier => {
              const plans = getPlans(tier)
              if (!plans.length) return null
              return (
                <div key={tier} className="flex flex-col gap-3">
                  {activeTab==='All Services' && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
                        style={{ background:TIER_META[tier].light, border:`1.5px solid ${TIER_META[tier].ring}` }}>
                        <span className="text-base">{TIER_META[tier].icon}</span>
                        <span className="text-sm font-black"
                          style={{ color:TIER_META[tier].text, fontFamily:"'Sora',sans-serif" }}>
                          {tier}
                        </span>
                        <span className="text-xs italic"
                          style={{ color:TIER_META[tier].accent }}>
                          · {TIER_META[tier].tagline}
                        </span>
                      </div>
                      <div className="flex-1 h-px" style={{ background:TIER_META[tier].ring }} />
                    </div>
                  )}
                  <AccordionGroup
                    tier={tier}
                    plans={plans}
                    defaultOpen={tier==='Gold' || activeTab!=='All Services'}
                    onBook={handleBook}
                  />
                </div>
              )
            })}

            {/* Empty state */}
            {tiers.every(t => !getPlans(t).length) && (
              <div className="flex flex-col items-center py-16 gap-3">
                <p className="text-5xl">🔍</p>
                <p className="text-base font-bold text-gray-500">No plans match this filter</p>
                <button onClick={() => setServiceFilter('all')}
                  className="text-sm font-bold text-blue-600 bg-blue-50 px-5 py-2
                             rounded-xl border border-blue-200 hover:bg-blue-100 transition-colors">
                  Clear filter
                </button>
              </div>
            )}

            {/* Compare toggle */}
            <div>
              <button onClick={() => setShowCompare(v=>!v)}
                className="flex items-center gap-2 text-sm font-bold text-blue-600
                           hover:text-blue-800 transition-colors mb-4">
                <span className="w-6 h-6 flex items-center justify-center rounded-lg text-xs"
                  style={{ background:'#eff6ff', border:'1px solid #bfdbfe' }}>
                  {showCompare?'▲':'▼'}
                </span>
                {showCompare?'Hide':'Show'} full plan comparison
              </button>
              {showCompare && <CompareTable />}
            </div>

          </main>
        </div>

        {/* ══ BOOKING TOAST ════════════════════════════════════════ */}
        {booked && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[999]
                          flex items-center gap-3 px-6 py-4 rounded-2xl text-white
                          font-bold text-sm shadow-2xl"
            style={{
              background:'linear-gradient(135deg,#22c55e,#16a34a)',
              minWidth:'320px', maxWidth:'90vw',
              boxShadow:'0 16px 48px rgba(22,163,74,.4)',
            }}>
            <span className="text-2xl">✅</span>
            <div className="flex-1">
              <p>{TIER_META[booked.tier].icon} {booked.tier} {booked.billing} — ₹{booked.price.toLocaleString('en-IN')}</p>
              <p className="text-green-200 text-xs font-medium mt-0.5">
                Subscription selected! Proceeding to checkout…
              </p>
            </div>
            <button onClick={() => setBooked(null)}
              className="text-green-200 hover:text-white transition-colors text-lg">✕</button>
          </div>
        )}
      </div>
    </>
  )
}

export default BrowsePlans
