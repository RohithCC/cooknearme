import React, { useContext, useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'

/* ══════════════════════════════════════════════════════════
   Tiny inline SVG icons
   ══════════════════════════════════════════════════════════ */
const Ico = ({ d, size = 16, stroke = 'currentColor', fill = 'none', ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"
    fill={fill} stroke={stroke} strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d={d} />
  </svg>
)
const SearchIco   = () => <Ico d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" size={16} />
const CalIco      = () => <Ico d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" size={14} />
const ClockIco    = () => <Ico d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zM12 6v6l4 2" size={14} />
const MapIco      = () => <Ico d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0zM12 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" size={14} />
const XCircleIco  = () => <Ico d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zM15 9l-6 6M9 9l6 6" size={14} />
const CheckIco    = () => <Ico d="M20 6L9 17l-5-5" size={14} />
const ChevLeftIco = () => <Ico d="M15 18l-6-6 6-6" size={16} />
const ChevRightIco= () => <Ico d="M9 18l6-6-6-6" size={16} />
const EmptyIco    = () => <Ico d="M9 17H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v10a2 2 0 0 1-2 2h-3M9 17v4M15 17v4M9 21h6" size={48} stroke="#cbd5e1" fill="none" />

/* ══════════════════════════════════════════════════════════
   Helpers
   ══════════════════════════════════════════════════════════ */
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

const slotDateFormat = (slotDate) => {
  const [d, m, y] = slotDate.split('_')
  return `${d} ${MONTHS[Number(m)]} ${y}`
}

const getStatus = (item) => {
  if (item.cancelled)  return 'cancelled'
  if (item.isCompleted) return 'completed'
  if (item.payment)     return 'paid'
  return 'pending'
}

const STATUS_META = {
  pending:   { label: 'Pending Payment', bg: '#fffbeb', text: '#92400e', border: '#fde68a', dot: '#f59e0b' },
  paid:      { label: 'Paid',            bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', dot: '#3b82f6' },
  completed: { label: 'Completed',       bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0', dot: '#22c55e' },
  cancelled: { label: 'Cancelled',       bg: '#fef2f2', text: '#b91c1c', border: '#fecaca', dot: '#ef4444' },
}

const FILTER_TABS = [
  { key: 'all',       label: 'All' },
  { key: 'pending',   label: 'Pending' },
  { key: 'paid',      label: 'Paid' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

const PER_PAGE = 5

/* ══════════════════════════════════════════════════════════
   StatusBadge
   ══════════════════════════════════════════════════════════ */
const StatusBadge = ({ status }) => {
  const m = STATUS_META[status]
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
      style={{ background: m.bg, color: m.text, border: `1px solid ${m.border}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: m.dot }} />
      {m.label}
    </span>
  )
}

/* ══════════════════════════════════════════════════════════
   PaymentButtons
   ══════════════════════════════════════════════════════════ */
const PaymentButtons = ({ item, payment, setPayment, onStripe, onRazorpay, onCancel }) => {
  const status = getStatus(item)

  if (status === 'completed') return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
        style={{ background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0' }}>
        <CheckIco /><span>Completed</span>
      </div>
    </div>
  )

  if (status === 'cancelled') return (
    <div className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
      style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' }}>
      <XCircleIco /><span>Cancelled</span>
    </div>
  )

  if (status === 'paid') return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
        style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
        <CheckIco /><span>Payment Done</span>
      </div>
    </div>
  )

  /* pending */
  return (
    <div className="flex flex-col gap-2 min-w-[160px]">
      {payment !== item._id ? (
        <>
          <button
            onClick={() => setPayment(item._id)}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl
                       text-xs font-bold text-white transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg,#3b82f6,#2563eb)', boxShadow: '0 4px 12px rgba(37,99,235,.3)' }}
          >
            Pay Online
          </button>
          <button
            onClick={() => onCancel(item._id)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl
                       text-xs font-bold text-red-600 transition-all active:scale-95
                       hover:bg-red-50 border border-red-200"
          >
            <XCircleIco /> Cancel
          </button>
        </>
      ) : (
        <>
          <button
            onClick={() => onStripe(item._id)}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl
                       border border-gray-200 bg-white hover:bg-gray-50
                       transition-all active:scale-95"
          >
            <img src={assets.stripe_logo} alt="Stripe" className="h-5 object-contain" />
          </button>
          <button
            onClick={() => onRazorpay(item._id)}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl
                       border border-gray-200 bg-white hover:bg-gray-50
                       transition-all active:scale-95"
          >
            <img src={assets.razorpay_logo} alt="Razorpay" className="h-5 object-contain" />
          </button>
          <button
            onClick={() => setPayment('')}
            className="text-xs text-gray-400 hover:text-gray-600 text-center transition-colors"
          >
            ← Back
          </button>
        </>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════
   AppointmentCard
   ══════════════════════════════════════════════════════════ */
const AppointmentCard = ({ item, index, payment, setPayment, onStripe, onRazorpay, onCancel }) => {
  const status = getStatus(item)

  return (
    <div
      className="rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-lg"
      style={{
        background: '#fff',
        border: '1.5px solid #e5e7eb',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
        animationDelay: `${index * 60}ms`,
      }}
    >
      {/* ── Top accent strip ── */}
      <div
        className="h-1 w-full"
        style={{
          background:
            status === 'completed' ? 'linear-gradient(90deg,#22c55e,#16a34a)' :
            status === 'cancelled' ? 'linear-gradient(90deg,#ef4444,#dc2626)' :
            status === 'paid'      ? 'linear-gradient(90deg,#3b82f6,#2563eb)' :
                                     'linear-gradient(90deg,#f59e0b,#d97706)',
        }}
      />

      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">

          {/* ── Avatar ── */}
          <div className="flex-shrink-0">
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#eff6ff,#e0e7ff)' }}
            >
              <img
                src={item.docData.image}
                alt={item.docData.name}
                className="w-full h-full object-cover"
                onError={e => { e.target.style.display='none' }}
              />
            </div>
          </div>

          {/* ── Info ── */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start gap-2 justify-between mb-2">
              <div>
                <h3
                  className="text-base font-black text-gray-900 leading-tight"
                  style={{ fontFamily: "'Sora',sans-serif" }}
                >
                  {item.docData.name}
                </h3>
                <p className="text-xs font-bold text-blue-600 mt-0.5">{item.docData.speciality}</p>
              </div>
              <StatusBadge status={status} />
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-3">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="text-blue-400"><CalIco /></span>
                <span className="font-medium text-gray-700">{slotDateFormat(item.slotDate)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="text-blue-400"><ClockIco /></span>
                <span className="font-medium text-gray-700">{item.slotTime}</span>
              </div>
              {(item.docData.address?.line1 || item.docData.address?.line2) && (
                <div className="flex items-start gap-2 text-xs text-gray-500 sm:col-span-2">
                  <span className="text-blue-400 mt-0.5"><MapIco /></span>
                  <span className="line-clamp-2">
                    {[item.docData.address.line1, item.docData.address.line2].filter(Boolean).join(', ')}
                  </span>
                </div>
              )}
            </div>

            {/* Fee */}
            {item.amount && (
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full"
                style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                <span className="text-xs font-bold text-green-700">₹{item.amount}</span>
                <span className="text-xs text-green-600">booking fee</span>
              </div>
            )}
          </div>

          {/* ── Actions ── */}
          <div className="flex-shrink-0 flex flex-row sm:flex-col gap-2 items-center sm:items-stretch justify-end sm:justify-start border-t sm:border-t-0 sm:border-l border-gray-100 pt-3 sm:pt-0 sm:pl-5">
            <PaymentButtons
              item={item}
              payment={payment}
              setPayment={setPayment}
              onStripe={onStripe}
              onRazorpay={onRazorpay}
              onCancel={onCancel}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════
   Pagination
   ══════════════════════════════════════════════════════════ */
const Pagination = ({ total, perPage, page, setPage }) => {
  const pages = Math.ceil(total / perPage)
  if (pages <= 1) return null

  return (
    <div className="flex items-center justify-between mt-6">
      <p className="text-xs text-gray-400 font-medium">
        Showing {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} of {total}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200
                     text-gray-500 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600
                     disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevLeftIco />
        </button>

        {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
          <button
            key={n}
            onClick={() => setPage(n)}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold
                       transition-all border"
            style={page === n
              ? { background: 'linear-gradient(135deg,#3b82f6,#2563eb)', color: '#fff', borderColor: '#2563eb', boxShadow: '0 2px 8px rgba(37,99,235,.3)' }
              : { background: '#fff', color: '#6b7280', borderColor: '#e5e7eb' }
            }
          >
            {n}
          </button>
        ))}

        <button
          onClick={() => setPage(p => Math.min(pages, p + 1))}
          disabled={page === pages}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200
                     text-gray-500 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600
                     disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevRightIco />
        </button>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════
   MyAppointments (main)
   ══════════════════════════════════════════════════════════ */
const MyAppointments = () => {
  const { backendUrl, token } = useContext(AppContext)
  const navigate = useNavigate()

  const [appointments, setAppointments] = useState([])
  const [payment,      setPayment]      = useState('')
  const [loading,      setLoading]      = useState(true)

  /* filters */
  const [search,  setSearch]  = useState('')
  const [tab,     setTab]     = useState('all')
  const [sortBy,  setSortBy]  = useState('newest')

  /* pagination */
  const [page, setPage] = useState(1)

  /* ── fetch ── */
  const getUserAppointments = async () => {
    setLoading(true)
    try {
      const { data } = await axios.get(backendUrl + '/api/user/appointments', { headers: { token } })
      setAppointments(data.appointments.reverse())
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  /* ── cancel ── */
  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/user/cancel-appointment',
        { appointmentId }, { headers: { token } }
      )
      if (data.success) { toast.success(data.message); getUserAppointments() }
      else toast.error(data.message)
    } catch (err) { toast.error(err.message) }
  }

  /* ── razorpay ── */
  const initPay = (order) => {
    const rzp = new window.Razorpay({
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: 'Booking Payment',
      description: 'Appointment Payment',
      order_id: order.id,
      receipt: order.receipt,
      handler: async (response) => {
        try {
          const { data } = await axios.post(
            backendUrl + '/api/user/verifyRazorpay',
            response, { headers: { token } }
          )
          if (data.success) { navigate('/my-appointments'); getUserAppointments() }
        } catch (err) { toast.error(err.message) }
      },
    })
    rzp.open()
  }

  const appointmentRazorpay = async (id) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/user/payment-razorpay',
        { appointmentId: id }, { headers: { token } }
      )
      if (data.success) initPay(data.order)
      else toast.error(data.message)
    } catch (err) { toast.error(err.message) }
  }

  const appointmentStripe = async (id) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/user/payment-stripe',
        { appointmentId: id }, { headers: { token } }
      )
      if (data.success) window.location.replace(data.session_url)
      else toast.error(data.message)
    } catch (err) { toast.error(err.message) }
  }

  useEffect(() => {
    if (token) getUserAppointments()
  }, [token])

  /* ── derived data ── */
  const filtered = useMemo(() => {
    let list = [...appointments]

    // tab filter
    if (tab !== 'all') list = list.filter(a => getStatus(a) === tab)

    // search
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(a =>
        a.docData.name.toLowerCase().includes(q) ||
        a.docData.speciality?.toLowerCase().includes(q) ||
        slotDateFormat(a.slotDate).toLowerCase().includes(q)
      )
    }

    // sort
    if (sortBy === 'oldest') list.reverse()

    return list
  }, [appointments, tab, search, sortBy])

  /* reset page on filter change */
  useEffect(() => { setPage(1) }, [tab, search, sortBy])

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  /* ── tab counts ── */
  const counts = useMemo(() => {
    const c = { all: appointments.length }
    appointments.forEach(a => {
      const s = getStatus(a)
      c[s] = (c[s] || 0) + 1
    })
    return c
  }, [appointments])

  /* ══════════════════════════════════════════════════════ */
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Sora:wght@700;800;900&display=swap"
        rel="stylesheet"
      />

      <div
        className="min-h-screen py-10 px-4"
        style={{ background: 'linear-gradient(160deg,#f8faff 0%,#f0f4ff 60%,#fff 100%)' }}
      >
        <div className="max-w-4xl mx-auto flex flex-col gap-6">

          {/* ── Page header ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1
                className="text-2xl sm:text-3xl font-black text-gray-900"
                style={{ fontFamily: "'Sora',sans-serif", letterSpacing: '-0.02em' }}
              >
                My Bookings
              </h1>
              <p className="text-sm text-gray-400 mt-0.5">
                {appointments.length} total appointment{appointments.length !== 1 ? 's' : ''}
              </p>
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="text-sm font-semibold px-3 py-2 rounded-xl outline-none border border-gray-200
                         bg-white text-gray-700 cursor-pointer transition-all
                         focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          {/* ── Search bar ── */}
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-2xl"
            style={{ background: '#fff', border: '1.5px solid #e5e7eb', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}
          >
            <span className="text-gray-400"><SearchIco /></span>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, role, date…"
              className="flex-1 outline-none bg-transparent text-sm text-gray-700
                         placeholder-gray-400"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="text-gray-400 hover:text-gray-600 transition-colors text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>

          {/* ── Filter tabs ── */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {FILTER_TABS.map(({ key, label }) => {
              const isActive = tab === key
              const count    = counts[key] || 0
              return (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl
                             text-xs font-bold transition-all active:scale-95 border"
                  style={isActive
                    ? { background: 'linear-gradient(135deg,#3b82f6,#2563eb)', color: '#fff', borderColor: '#2563eb', boxShadow: '0 4px 12px rgba(37,99,235,.25)' }
                    : { background: '#fff', color: '#6b7280', borderColor: '#e5e7eb' }
                  }
                >
                  {label}
                  {count > 0 && (
                    <span
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-black"
                      style={isActive
                        ? { background: 'rgba(255,255,255,0.25)', color: '#fff' }
                        : { background: '#f1f5f9', color: '#64748b' }
                      }
                    >
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* ── Stats row ── */}
          {!loading && appointments.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: 'pending',   label: 'Pending' },
                { key: 'paid',      label: 'Paid' },
                { key: 'completed', label: 'Completed' },
                { key: 'cancelled', label: 'Cancelled' },
              ].map(({ key, label }) => {
                const m = STATUS_META[key]
                return (
                  <div
                    key={key}
                    className="rounded-2xl px-4 py-3 cursor-pointer transition-all hover:shadow-md"
                    style={{ background: m.bg, border: `1.5px solid ${m.border}` }}
                    onClick={() => setTab(key)}
                  >
                    <p className="text-2xl font-black" style={{ color: m.dot, fontFamily: "'Sora',sans-serif" }}>
                      {counts[key] || 0}
                    </p>
                    <p className="text-xs font-bold mt-0.5" style={{ color: m.text }}>{label}</p>
                  </div>
                )
              })}
            </div>
          )}

          {/* ── List ── */}
          {loading ? (
            /* skeleton */
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="rounded-2xl overflow-hidden border border-gray-100">
                  <div className="h-1 w-full animate-shimmer" />
                  <div className="p-5 flex gap-4">
                    <div className="w-24 h-24 rounded-2xl animate-shimmer" />
                    <div className="flex-1 flex flex-col gap-2.5">
                      <div className="h-4 w-1/3 rounded-lg animate-shimmer" />
                      <div className="h-3 w-1/4 rounded-lg animate-shimmer" />
                      <div className="h-3 w-1/2 rounded-lg animate-shimmer" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : paginated.length === 0 ? (
            /* empty state */
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <EmptyIco />
              <div className="text-center">
                <p className="text-base font-bold text-gray-500">No appointments found</p>
                <p className="text-sm text-gray-400 mt-1">
                  {search ? 'Try a different search term' : 'Try a different filter'}
                </p>
              </div>
              {(search || tab !== 'all') && (
                <button
                  onClick={() => { setSearch(''); setTab('all') }}
                  className="px-5 py-2 rounded-xl text-sm font-bold text-blue-600
                             bg-blue-50 hover:bg-blue-100 transition-colors border border-blue-200"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {paginated.map((item, index) => (
                <AppointmentCard
                  key={item._id || index}
                  item={item}
                  index={index}
                  payment={payment}
                  setPayment={setPayment}
                  onStripe={appointmentStripe}
                  onRazorpay={appointmentRazorpay}
                  onCancel={cancelAppointment}
                />
              ))}
            </div>
          )}

          {/* ── Pagination ── */}
          <Pagination
            total={filtered.length}
            perPage={PER_PAGE}
            page={page}
            setPage={setPage}
          />

        </div>
      </div>
    </>
  )
}

export default MyAppointments
