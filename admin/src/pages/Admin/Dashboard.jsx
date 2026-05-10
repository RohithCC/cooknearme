import React, { useContext, useEffect, useState } from 'react'
import { AdminContext } from '../../context/AdminContext'
import axios from 'axios'

const ROWS_PER_PAGE = 8

// ── Pagination ────────────────────────────────────────────────────────────
const Pagination = ({ currentPage, totalPages, total, onPageChange }) => {
  if (totalPages <= 1) return null
  const getPages = () => {
    const pages = []
    let start = Math.max(1, currentPage - 2)
    let end   = Math.min(totalPages, start + 4)
    if (end - start < 4) start = Math.max(1, end - 4)
    for (let i = start; i <= end; i++) pages.push(i)
    return pages
  }
  const from = (currentPage - 1) * ROWS_PER_PAGE + 1
  const to   = Math.min(currentPage * ROWS_PER_PAGE, total)
  return (
    <div className='flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-3 border-t border-gray-100 bg-gray-50'>
      <p className='text-xs text-gray-400'>
        Showing <span className='font-semibold text-gray-600'>{from}</span>–
        <span className='font-semibold text-gray-600'>{to}</span> of{' '}
        <span className='font-semibold text-gray-600'>{total}</span>
      </p>
      <div className='flex items-center gap-1'>
        <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}
          className='w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-white hover:shadow-sm disabled:opacity-30 disabled:cursor-not-allowed transition-all'>
          <svg className='w-4 h-4' fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        {getPages().map(page => (
          <button key={page} onClick={() => onPageChange(page)}
            className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-all
              ${page === currentPage ? 'bg-blue-500 text-white shadow-sm' : 'text-gray-600 hover:bg-white hover:shadow-sm'}`}>
            {page}
          </button>
        ))}
        <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}
          className='w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-white hover:shadow-sm disabled:opacity-30 disabled:cursor-not-allowed transition-all'>
          <svg className='w-4 h-4' fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ── Dashboard ─────────────────────────────────────────────────────────────
const Dashboard = () => {

  const { aToken, backendUrl, getDashData, dashData, doctors, getAllDoctors } = useContext(AdminContext)

  const [users,        setUsers]        = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [activeTab,    setActiveTab]    = useState('cooks')
  const [searchCook,   setSearchCook]   = useState('')
  const [searchCust,   setSearchCust]   = useState('')
  const [cookPage,     setCookPage]     = useState(1)
  const [custPage,     setCustPage]     = useState(1)

  // ── Fetch customers: try /api/admin/all-users first,
  //    fallback to extracting unique patients from appointments ───────────
  const fetchAllUsers = async () => {
    setUsersLoading(true)
    try {
      // Primary: dedicated all-users endpoint
      const { data } = await axios.get(backendUrl + '/api/admin/all-users', {
        headers: { aToken }
      })
      if (data.success && Array.isArray(data.users) && data.users.length > 0) {
        setUsers(data.users)
        setUsersLoading(false)
        return
      }
    } catch (e) { /* fallback below */ }

    try {
      // Fallback: extract unique patients from appointments list
      const { data } = await axios.get(backendUrl + '/api/admin/appointments', {
        headers: { aToken }
      })
      if (data.success && Array.isArray(data.appointments)) {
        // Deduplicate by userId
        const seen = new Set()
        const patients = []
        data.appointments.forEach(appt => {
          const uid = appt.userData?._id || appt.userId
          if (uid && !seen.has(uid)) {
            seen.add(uid)
            patients.push({
              _id:     uid,
              name:    appt.userData?.name    || '—',
              email:   appt.userData?.email   || '—',
              phone:   appt.userData?.phone   || '—',
              image:   appt.userData?.image   || '',
              gender:  appt.userData?.gender  || '—',
              dob:     appt.userData?.dob     || '',
              address: appt.userData?.address || null,
            })
          }
        })
        setUsers(patients)
      }
    } catch (e) {
      console.error('Could not load customers:', e.message)
    }
    setUsersLoading(false)
  }

  useEffect(() => {
    if (aToken) {
      getDashData()
      getAllDoctors()
      fetchAllUsers()
    }
  }, [aToken])

  useEffect(() => { setCookPage(1) }, [searchCook])
  useEffect(() => { setCustPage(1) }, [searchCust])

  if (!dashData) return (
    <div className='w-full min-h-screen bg-gray-50 flex items-center justify-center'>
      <div className='flex flex-col items-center gap-3 text-gray-400'>
        <svg className='animate-spin w-8 h-8 text-blue-400' xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className='opacity-25' cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className='opacity-75' fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
        <p className='text-sm font-medium'>Loading dashboard...</p>
      </div>
    </div>
  )

  // ── Filter ────────────────────────────────────────────────────────────
  const cookFiltered = (doctors || []).filter(d =>
    d.name?.toLowerCase().includes(searchCook.toLowerCase()) ||
    d.speciality?.toLowerCase().includes(searchCook.toLowerCase()) ||
    d.email?.toLowerCase().includes(searchCook.toLowerCase())
  )
  const custFiltered = users.filter(u =>
    (u.name  || '').toLowerCase().includes(searchCust.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchCust.toLowerCase()) ||
    (u.phone || '').toLowerCase().includes(searchCust.toLowerCase())
  )

  // ── Paginate ──────────────────────────────────────────────────────────
  const cookTotalPages = Math.ceil(cookFiltered.length / ROWS_PER_PAGE) || 1
  const cookRows       = cookFiltered.slice((cookPage - 1) * ROWS_PER_PAGE, cookPage * ROWS_PER_PAGE)
  const custTotalPages = Math.ceil(custFiltered.length / ROWS_PER_PAGE) || 1
  const custRows       = custFiltered.slice((custPage - 1) * ROWS_PER_PAGE, custPage * ROWS_PER_PAGE)

  const stats = [
    {
      label: 'Total Cooks',
      value: dashData.doctors ?? cookFiltered.length,
      tab: 'cooks', bg: 'from-blue-500 to-blue-600',
      light: 'bg-blue-50', text: 'text-blue-600', ring: 'ring-blue-200',
      icon: (
        <svg className='w-6 h-6' fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Total Customers',
      value: users.length > 0 ? users.length : (dashData.patients ?? 0),
      tab: 'customers', bg: 'from-violet-500 to-violet-600',
      light: 'bg-violet-50', text: 'text-violet-600', ring: 'ring-violet-200',
      icon: (
        <svg className='w-6 h-6' fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ]

  console.log(cookFiltered.length)
  console.log(users)

  const EmptyState = ({ message, hint }) => (
    <div className='flex flex-col items-center justify-center py-16 text-gray-400'>
      <svg className='w-12 h-12 mb-3 text-gray-200' fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
          d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p className='text-sm font-medium text-gray-500'>{message}</p>
      {hint && <p className='text-xs text-gray-400 mt-1'>{hint}</p>}
    </div>
  )

  return (
    <div className='w-full min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8'>

      {/* Header */}
      <div className='flex items-center gap-3 mb-7'>
        <div className='w-1 h-8 bg-blue-500 rounded-full'></div>
        <div>
          <h1 className='text-xl sm:text-2xl font-bold text-gray-800'>Admin Dashboard</h1>
          <p className='text-gray-400 text-xs sm:text-sm mt-0.5'>Manage your cooks and customers</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7 max-w-2xl'>
        {stats.map((s, i) => (
          <button key={i} onClick={() => setActiveTab(s.tab)}
            className={`bg-white rounded-2xl border shadow-sm p-5 flex items-center gap-4
              hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-left
              ${activeTab === s.tab ? `ring-2 ${s.ring} border-transparent` : 'border-gray-100'}`}>
            <div className={`${s.light} ${s.text} p-3.5 rounded-xl flex-shrink-0`}>{s.icon}</div>
            <div>
              <p className='text-3xl font-bold text-gray-800'>{s.value}</p>
              <p className='text-sm text-gray-400 font-medium mt-0.5'>{s.label}</p>
            </div>
            <div className={`ml-auto w-1.5 h-12 rounded-full bg-gradient-to-b ${s.bg} opacity-40`}></div>
          </button>
        ))}
      </div>

      {/* Tab Switcher */}
      <div className='flex gap-2 mb-5'>
        {['cooks', 'customers'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-150 capitalize
              ${activeTab === tab ? 'bg-blue-500 text-white shadow-sm' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* ══ COOKS TABLE ══════════════════════════════════════════════════ */}
      {activeTab === 'cooks' && (
        <div className='bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden'>
          <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-6 py-4 border-b border-gray-100'>
            <div className='flex items-center gap-2.5'>
              <div className='w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center'>
                <svg className='w-4 h-4 text-blue-500' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <p className='font-semibold text-gray-800 text-sm'>All Cooks</p>
                <p className='text-xs text-gray-400'>{cookFiltered.length} total · page {cookPage} of {cookTotalPages}</p>
              </div>
            </div>
            <div className='relative w-full sm:w-60'>
              <svg className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
              </svg>
              <input type="text" value={searchCook} onChange={e => setSearchCook(e.target.value)}
                placeholder="Search cooks..."
                className='w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-gray-50' />
            </div>
          </div>

          <div className='hidden sm:grid grid-cols-[2.5fr_2fr_2fr_1.5fr_1.2fr_1.2fr] px-6 py-2.5 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wide'>
            <p>Cook</p><p>Speciality</p><p>Email</p><p>Experience</p><p>Status</p>
          </div>

          {cookRows.length === 0 ? <EmptyState message="No cooks found" /> : (
            <div className='divide-y divide-gray-50'>
              {cookRows.map((cook, i) => (
                <div key={cook._id || i}
                  className='flex flex-col sm:grid sm:grid-cols-[2.5fr_2fr_2fr_1.5fr_1.2fr_1.2fr]
                    items-start sm:items-center gap-3 sm:gap-0 px-6 py-4 hover:bg-blue-50/30 transition-colors'>
                  <div className='flex items-center gap-3'>
                    <img src={cook.image} alt={cook.name}
                      className='w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm bg-gray-100 flex-shrink-0' />
                    <div>
                      <p className='text-sm font-semibold text-gray-800 leading-tight'>{cook.name}</p>
                      <p className='text-xs text-gray-400'>{cook.degree || 'Cook'}</p>
                    </div>
                  </div>
                  <p className='text-sm text-gray-600'>{cook.speciality || '—'}</p>
                  <p className='text-sm text-gray-500 truncate'>{cook.email || '—'}</p>
                  <p className='text-sm text-gray-600'>{cook.experience || '—'}</p>
                  
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
                    ${cook.available !== false ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cook.available !== false ? 'bg-green-500' : 'bg-red-400'}`}></span>
                    {cook.available !== false ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Pagination currentPage={cookPage} totalPages={cookTotalPages} total={cookFiltered.length} onPageChange={setCookPage} />
        </div>
      )}

      {/* ══ CUSTOMERS TABLE ══════════════════════════════════════════════ */}
      {activeTab === 'customers' && (
        <div className='bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden'>
          <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-6 py-4 border-b border-gray-100'>
            <div className='flex items-center gap-2.5'>
              <div className='w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center'>
                <svg className='w-4 h-4 text-violet-500' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <p className='font-semibold text-gray-800 text-sm'>All Customers</p>
                <p className='text-xs text-gray-400'>
                  {usersLoading
                    ? 'Loading...'
                    : `${custFiltered.length} total · page ${custPage} of ${custTotalPages}`}
                </p>
              </div>
            </div>
            <div className='relative w-full sm:w-60'>
              <svg className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
              </svg>
              <input type="text" value={searchCust} onChange={e => setSearchCust(e.target.value)}
                placeholder="Search customers..."
                className='w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-200 bg-gray-50' />
            </div>
          </div>

          {/* Column headers */}
          <div className='hidden sm:grid grid-cols-[2.5fr_2fr_1.8fr_2fr_1.5fr] px-6 py-2.5 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wide'>
            <p>Customer</p><p>Email</p><p>Phone</p><p>Address</p><p>Gender / DOB</p>
          </div>

          {/* Loading */}
          {usersLoading ? (
            <div className='flex items-center justify-center py-16 gap-2 text-gray-400'>
              <svg className='animate-spin w-5 h-5 text-violet-400' fill="none" viewBox="0 0 24 24">
                <circle className='opacity-25' cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className='opacity-75' fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              <span className='text-sm'>Loading customers...</span>
            </div>

          ) : custRows.length === 0 ? (
            <EmptyState message="No customers found"
              hint="Make sure backend is running and /api/admin/all-users route exists" />

          ) : (
            <div className='divide-y divide-gray-50'>
              {custRows.map((user, i) => (
                <div key={user._id || i}
                  className='flex flex-col sm:grid sm:grid-cols-[2.5fr_2fr_1.8fr_2fr_1.5fr]
                    items-start sm:items-center gap-3 sm:gap-0 px-6 py-4 hover:bg-violet-50/30 transition-colors'>

                  {/* Avatar + Name */}
                  <div className='flex items-center gap-3'>
                    {user.image
                      ? <img src={user.image} alt={user.name}
                          className='w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm bg-gray-100 flex-shrink-0' />
                      : <div className='w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0 border-2 border-white shadow-sm'>
                          <span className='text-violet-600 font-bold text-sm'>
                            {(user.name || '?')[0].toUpperCase()}
                          </span>
                        </div>
                    }
                    <div>
                      <p className='text-sm font-semibold text-gray-800 leading-tight'>{user.name || '—'}</p>
                      <p className='text-xs text-gray-400'>Customer</p>
                    </div>
                  </div>

                  {/* Email */}
                  <p className='text-sm text-gray-500 truncate'>{user.email || '—'}</p>

                  {/* Phone */}
                  <p className='text-sm text-gray-600'>{user.phone || '—'}</p>

                  {/* Address */}
                  <p className='text-sm text-gray-500 truncate'>
                    {user.address
                      ? [user.address.line1, user.address.line2].filter(Boolean).join(', ')
                      : '—'}
                  </p>

                  {/* Gender / DOB */}
                  <div>
                    <p className='text-sm text-gray-600 capitalize'>{user.gender || '—'}</p>
                    <p className='text-xs text-gray-400'>{user.dob || ''}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination currentPage={custPage} totalPages={custTotalPages} total={custFiltered.length} onPageChange={setCustPage} />
        </div>
      )}

    </div>
  )
}

export default Dashboard