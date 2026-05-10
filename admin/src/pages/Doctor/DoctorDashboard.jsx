import React, { useContext, useEffect } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'

const DoctorDashboard = () => {

    const { dToken, dashData, getDashData, cancelAppointment, completeAppointment } = useContext(DoctorContext)
    const { slotDateFormat, currency } = useContext(AppContext)

    useEffect(() => {
        if (dToken) getDashData()
    }, [dToken])

    if (!dashData) return (
        <div className='flex items-center justify-center min-h-64'>
            <div className='w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin' />
        </div>
    )

    const STATS = [
        {
            label:   'Total Earnings',
            value:   `${currency}${dashData.earnings}`,
            icon:    '💰',
            color:   'bg-green-50 text-green-600 border-green-100',
            bgCard:  'border-green-100',
            sub:     'All time revenue',
        },
        {
            label:   'Total Bookings',
            value:   dashData.appointments,
            icon:    '📅',
            color:   'bg-blue-50 text-blue-600 border-blue-100',
            bgCard:  'border-blue-100',
            sub:     'Appointments received',
        },
        {
            label:   'Total Customers',
            value:   dashData.patients,
            icon:    '👥',
            color:   'bg-purple-50 text-purple-600 border-purple-100',
            bgCard:  'border-purple-100',
            sub:     'Unique customers served',
        },
    ]

    return (
        <div className='w-full min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8'>

            {/* ── Header ── */}
            <div className='flex items-center gap-3 mb-6'>
                <div className='w-1 h-8 bg-blue-500 rounded-full' />
                <div>
                    <h1 className='text-xl sm:text-2xl font-bold text-gray-800'>Dashboard</h1>
                    <p className='text-gray-400 text-xs mt-0.5'>Overview of your bookings and earnings</p>
                </div>
                <div className='ml-auto'>
                    <button
                        onClick={() => getDashData()}
                        className='inline-flex items-center gap-2 text-xs font-medium text-gray-500 bg-white border border-gray-200 hover:bg-gray-50 px-3 py-2 rounded-lg transition-all'
                    >
                        <svg className='w-3.5 h-3.5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'/>
                        </svg>
                        Refresh
                    </button>
                </div>
            </div>

            {/* ── Stat Cards ── */}
            <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8'>
                {STATS.map((s, i) => (
                    <div
                        key={i}
                        className={`bg-white border-2 ${s.bgCard} rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer`}
                    >
                        <div className='flex items-start justify-between'>
                            <div>
                                <p className='text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1'>{s.label}</p>
                                <p className='text-2xl sm:text-3xl font-extrabold text-gray-800'>{s.value}</p>
                                <p className='text-xs text-gray-400 mt-1'>{s.sub}</p>
                            </div>
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border ${s.color}`}>
                                {s.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Latest Bookings ── */}
            <div className='bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden'>

                {/* Table Header */}
                <div className='flex items-center justify-between px-5 py-4 border-b border-gray-100'>
                    <div className='flex items-center gap-2'>
                        <span className='text-lg'>📋</span>
                        <p className='font-bold text-gray-800'>Latest Bookings</p>
                        <span className='bg-blue-100 text-blue-600 text-xs font-bold px-2 py-0.5 rounded-full'>
                            {dashData.latestAppointments?.length || 0}
                        </span>
                    </div>
                </div>

                {/* Table */}
                <div className='overflow-x-auto'>
                    <table className='w-full text-sm'>
                        <thead>
                            <tr className='bg-gray-50 text-xs text-gray-400 uppercase tracking-wide'>
                                <th className='px-5 py-3 text-left font-semibold'>#</th>
                                <th className='px-5 py-3 text-left font-semibold'>Customer</th>
                                <th className='px-5 py-3 text-left font-semibold hidden sm:table-cell'>Booking Date</th>
                                <th className='px-5 py-3 text-left font-semibold hidden md:table-cell'>Time Slot</th>
                                <th className='px-5 py-3 text-left font-semibold hidden lg:table-cell'>Amount</th>
                                <th className='px-5 py-3 text-left font-semibold'>Status</th>
                                <th className='px-5 py-3 text-center font-semibold'>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dashData.latestAppointments.slice(0, 5).map((item, index) => (
                                <tr key={index} className='border-t border-gray-100 hover:bg-gray-50 transition-colors'>

                                    {/* # */}
                                    <td className='px-5 py-3.5 text-gray-400 font-medium'>{index + 1}</td>

                                    {/* Customer */}
                                    <td className='px-5 py-3.5'>
                                        <div className='flex items-center gap-3'>
                                            <img
                                                src={item.userData.image}
                                                alt={item.userData.name}
                                                className='w-9 h-9 rounded-xl object-cover flex-shrink-0'
                                            />
                                            <div>
                                                <p className='font-semibold text-gray-800 leading-tight'>{item.userData.name}</p>
                                                {item.userData.email && (
                                                    <p className='text-xs text-gray-400 mt-0.5 hidden sm:block'>{item.userData.email}</p>
                                                )}
                                            </div>
                                        </div>
                                    </td>

                                    {/* Date */}
                                    <td className='px-5 py-3.5 hidden sm:table-cell'>
                                        <p className='text-gray-700'>{slotDateFormat(item.slotDate)}</p>
                                    </td>

                                    {/* Time */}
                                    <td className='px-5 py-3.5 hidden md:table-cell'>
                                        <span className='inline-flex items-center gap-1 bg-blue-50 text-blue-600 text-xs font-semibold px-2.5 py-1 rounded-full'>
                                            🕐 {item.slotTime}
                                        </span>
                                    </td>

                                    {/* Amount */}
                                    <td className='px-5 py-3.5 hidden lg:table-cell'>
                                        {item.amount ? (
                                            <span className='font-bold text-green-600'>{currency}{item.amount}</span>
                                        ) : (
                                            <span className='text-gray-400'>—</span>
                                        )}
                                    </td>

                                    {/* Status */}
                                    <td className='px-5 py-3.5'>
                                        {item.cancelled ? (
                                            <span className='inline-flex items-center gap-1 bg-red-50 text-red-500 text-xs font-semibold px-2.5 py-1 rounded-full border border-red-100'>
                                                ❌ Cancelled
                                            </span>
                                        ) : item.isCompleted ? (
                                            <span className='inline-flex items-center gap-1 bg-green-50 text-green-600 text-xs font-semibold px-2.5 py-1 rounded-full border border-green-100'>
                                                ✅ Completed
                                            </span>
                                        ) : (
                                            <span className='inline-flex items-center gap-1 bg-yellow-50 text-yellow-600 text-xs font-semibold px-2.5 py-1 rounded-full border border-yellow-100'>
                                                ⏳ Pending
                                            </span>
                                        )}
                                    </td>

                                    {/* Actions */}
                                    <td className='px-5 py-3.5'>
                                        {item.cancelled || item.isCompleted ? (
                                            <span className='text-gray-300 text-xs text-center block'>—</span>
                                        ) : (
                                            <div className='flex items-center justify-center gap-2'>
                                                {/* Complete */}
                                                <button
                                                    onClick={() => completeAppointment(item._id)}
                                                    title='Mark as Completed'
                                                    className='w-8 h-8 flex items-center justify-center bg-green-50 hover:bg-green-500 text-green-600 hover:text-white rounded-lg transition-all duration-200 border border-green-100'
                                                >
                                                    <svg className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                                                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2.5} d='M5 13l4 4L19 7'/>
                                                    </svg>
                                                </button>
                                                {/* Cancel */}
                                                <button
                                                    onClick={() => cancelAppointment(item._id)}
                                                    title='Cancel Booking'
                                                    className='w-8 h-8 flex items-center justify-center bg-red-50 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all duration-200 border border-red-100'
                                                >
                                                    <svg className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                                                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2.5} d='M6 18L18 6M6 6l12 12'/>
                                                    </svg>
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}

                            {dashData.latestAppointments.length === 0 && (
                                <tr>
                                    <td colSpan={7} className='py-16 text-center text-gray-400'>
                                        <div className='flex flex-col items-center gap-2'>
                                            <svg className='w-12 h-12 text-gray-200' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                                                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1} d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'/>
                                            </svg>
                                            <p className='text-sm font-medium text-gray-500'>No bookings yet</p>
                                            <p className='text-xs'>Your recent bookings will appear here</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    )
}

export default DoctorDashboard
