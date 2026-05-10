import React, { useEffect, useState } from 'react'
import { useContext } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'

const ITEMS_PER_PAGE = 10

const STATUS_FILTERS = ['All', 'Pending', 'Completed', 'Cancelled']

const AllAppointments = () => {

  const { aToken, appointments, cancelAppointment, getAllAppointments } = useContext(AdminContext)
  const { slotDateFormat, calculateAge, currency } = useContext(AppContext)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    if (aToken) {
      getAllAppointments()
    }
  }, [aToken])

  useEffect(() => {
    setCurrentPage(1)
  }, [search, statusFilter])

  // ── Filtering ──
  const filtered = appointments.filter(item => {
    const matchSearch =
      item.userData.name.toLowerCase().includes(search.toLowerCase()) ||
      item.docData.name.toLowerCase().includes(search.toLowerCase()) ||
      item.slotDate.toLowerCase().includes(search.toLowerCase())

    const status = item.cancelled ? 'Cancelled' : item.isCompleted ? 'Completed' : 'Pending'
    const matchStatus = statusFilter === 'All' || status === statusFilter

    return matchSearch && matchStatus
  })

  // ── Pagination ──
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
  }

  const getPageNumbers = () => {
    const pages = []
    let start = Math.max(1, currentPage - 2)
    let end = Math.min(totalPages, start + 4)
    if (end - start < 4) start = Math.max(1, end - 4)
    for (let i = start; i <= end; i++) pages.push(i)
    return pages
  }

  // ── Stats ──
  const total = appointments.length
  const completed = appointments.filter(a => a.isCompleted).length
  const cancelled = appointments.filter(a => a.cancelled).length
  const pending = appointments.filter(a => !a.isCompleted && !a.cancelled).length

  return (
    <div className='w-full min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8'>

      {/* ── Page Header ── */}
      <div className='flex items-center gap-3 mb-6'>
        <div className='w-1 h-8 bg-blue-500 rounded-full'></div>
        <div>
          <h1 className='text-xl sm:text-2xl font-bold text-gray-800'>All Appointments</h1>
          <p className='text-gray-400 text-xs sm:text-sm mt-0.5'>{filtered.length} appointment{filtered.length !== 1 ? 's' : ''} found</p>
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
        {[
          { label: 'Total', value: total, color: 'bg-blue-500', light: 'bg-blue-50 text-blue-600', icon: (
            <svg className='w-5 h-5' fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          )},
          { label: 'Pending', value: pending, color: 'bg-yellow-400', light: 'bg-yellow-50 text-yellow-600', icon: (
            <svg className='w-5 h-5' fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          )},
          { label: 'Completed', value: completed, color: 'bg-green-500', light: 'bg-green-50 text-green-600', icon: (
            <svg className='w-5 h-5' fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          )},
          { label: 'Cancelled', value: cancelled, color: 'bg-red-400', light: 'bg-red-50 text-red-500', icon: (
            <svg className='w-5 h-5' fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          )},
        ].map((s, i) => (
          <div key={i} className='bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3'>
            <div className={`${s.light} p-2.5 rounded-xl`}>{s.icon}</div>
            <div>
              <p className='text-2xl font-bold text-gray-800'>{s.value}</p>
              <p className='text-xs text-gray-400 font-medium'>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Search + Filter Bar ── */}
      <div className='bg-white rounded-2xl border border-gray-100 shadow-sm px-4 sm:px-6 py-4 mb-5'>
        <div className='flex flex-col sm:flex-row gap-3'>

          {/* Search */}
          <div className='relative flex-1'>
            <svg className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400' fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder='Search patient, doctor...'
              className='w-full pl-9 pr-9 py-2.5 text-sm border border-gray-200 rounded-lg bg-gray-50 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
            />
            {search && (
              <button onClick={() => setSearch('')} className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600'>
                <svg className='w-4 h-4' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Status Filter Pills */}
          <div className='flex gap-2 flex-wrap'>
            {STATUS_FILTERS.map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
                  statusFilter === s
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-500'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Table ── */}
      <div className='bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden'>

        {/* Table Header */}
        <div className='hidden md:grid grid-cols-[0.4fr_2fr_0.6fr_2fr_2fr_0.8fr_0.8fr_1.2fr] items-center py-3 px-6 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide'>
          <p>#</p>
          <p>customer</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>cook</p>
          <p>Fees</p>
          <p>Status</p>
          <p>Action</p>
        </div>

        {/* Empty State */}
        {paginated.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-20 text-gray-400'>
            <svg className='w-14 h-14 mb-4 text-gray-200' fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className='font-semibold text-gray-500'>No appointments found</p>
            <p className='text-sm mt-1'>Try adjusting your search or filter</p>
            <button
              onClick={() => { setSearch(''); setStatusFilter('All') }}
              className='mt-4 px-5 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors'
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className='divide-y divide-gray-50'>
            {paginated.map((item, index) => {

              const globalIndex = (currentPage - 1) * ITEMS_PER_PAGE + index + 1
              const isCancelled = item.cancelled
              const isCompleted = item.isCompleted
              const isPending = !isCancelled && !isCompleted

              return (
                <div
                  key={index}
                  className='flex flex-col md:grid md:grid-cols-[0.4fr_2fr_0.6fr_2fr_2fr_0.8fr_0.8fr_1.2fr] items-start md:items-center gap-2 md:gap-0 py-4 px-6 hover:bg-blue-50/30 transition-colors duration-150'
                >
                  {/* # */}
                  <p className='hidden md:block text-sm text-gray-400 font-medium'>{globalIndex}</p>

                  {/* Patient */}
                  <div className='flex items-center gap-2.5'>
                    <img
                      src={item.userData.image}
                      className='w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm flex-shrink-0'
                      alt={item.userData.name}
                    />
                    <div>
                      <p className='text-sm font-semibold text-gray-800 leading-tight'>{item.userData.name}</p>
                      <p className='text-xs text-gray-400 md:hidden'>Age: {calculateAge(item.userData.dob)}</p>
                    </div>
                  </div>

                  {/* Age */}
                  <p className='hidden md:block text-sm text-gray-500'>{calculateAge(item.userData.dob)} yrs</p>

                  {/* Date & Time */}
                  <div>
                    <p className='text-sm text-gray-700 font-medium'>{slotDateFormat(item.slotDate)}</p>
                    <p className='text-xs text-gray-400'>{item.slotTime}</p>
                  </div>

                  {/* Doctor */}
                  <div className='flex items-center gap-2.5'>
                    <img
                      src={item.docData.image}
                      className='w-9 h-9 rounded-full object-cover bg-gray-100 border-2 border-white shadow-sm flex-shrink-0'
                      alt={item.docData.name}
                    />
                    <div>
                      <p className='text-sm font-semibold text-gray-800 leading-tight'>{item.docData.name}</p>
                      <p className='text-xs text-gray-400'>{item.docData.speciality}</p>
                    </div>
                  </div>

                  {/* Fees */}
                  <p className='text-sm font-semibold text-gray-800'>{currency}{item.amount}</p>

                  {/* Status Badge */}
                  <div>
                    {isCancelled ? (
                      <span className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-500'>
                        <span className='w-1.5 h-1.5 rounded-full bg-red-400'></span>
                        Cancelled
                      </span>
                    ) : isCompleted ? (
                      <span className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-600'>
                        <span className='w-1.5 h-1.5 rounded-full bg-green-500'></span>
                        Completed
                      </span>
                    ) : (
                      <span className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-600'>
                        <span className='w-1.5 h-1.5 rounded-full bg-yellow-400'></span>
                        Pending
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className='flex items-center gap-2'>
                    {isPending ? (
                      <>
                        {/* Approve */}
                        <button
                          onClick={() => cancelAppointment(item._id, 'approve')}
                          title='Approve Appointment'
                          className='w-8 h-8 flex items-center justify-center rounded-lg bg-green-50 text-green-600 hover:bg-green-500 hover:text-white transition-all duration-200 shadow-sm'
                        >
                          <svg className='w-4 h-4' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                        {/* Cancel */}
                        <button
                          onClick={() => cancelAppointment(item._id)}
                          title='Cancel Appointment'
                          className='w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-200 shadow-sm'
                        >
                          <svg className='w-4 h-4' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </>
                    ) : (
                      <span className='text-xs text-gray-300 italic'>No actions</span>
                    )}
                  </div>

                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className='flex flex-col sm:flex-row items-center justify-between gap-4 mt-5 bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-3'>
          <p className='text-xs text-gray-400'>
            Showing{' '}
            <span className='font-semibold text-gray-600'>{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span>
            {' '}–{' '}
            <span className='font-semibold text-gray-600'>{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)}</span>
            {' '}of{' '}
            <span className='font-semibold text-gray-600'>{filtered.length}</span> appointments
          </p>

          <div className='flex items-center gap-1'>
            <button
              onClick={() => goToPage(1)}
              disabled={currentPage === 1}
              className='w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
            >
              <svg className='w-3.5 h-3.5' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            </button>

            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className='w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
            >
              <svg className='w-4 h-4' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {getPageNumbers().map(page => (
              <button
                key={page}
                onClick={() => goToPage(page)}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-all duration-150 ${
                  page === currentPage
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className='w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
            >
              <svg className='w-4 h-4' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <button
              onClick={() => goToPage(totalPages)}
              disabled={currentPage === totalPages}
              className='w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
            >
              <svg className='w-3.5 h-3.5' fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default AllAppointments
