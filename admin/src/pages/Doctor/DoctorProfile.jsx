import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'
import axios from 'axios'

// ── Metadata ─────────────────────────────────────────────────────
const SPECIALITY_META = {
    'Cook':         { icon: '🍳', color: 'bg-orange-50 text-orange-600 border-orange-200' },
    'Maid':         { icon: '🧹', color: 'bg-purple-50 text-purple-600 border-purple-200' },
    'Babysitter':   { icon: '🍼', color: 'bg-pink-50   text-pink-600   border-pink-200'   },
    'Deep Cleaner': { icon: '✨', color: 'bg-cyan-50   text-cyan-600   border-cyan-200'   },
    'Parent Care':  { icon: '🤝', color: 'bg-green-50  text-green-600  border-green-200'  },
}
const BG_META = {
    'Cleared': { label: '✅ Background Cleared',   color: 'text-green-600 bg-green-50 border-green-200'    },
    'Pending': { label: '⏳ Verification Pending',  color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
    'Failed':  { label: '❌ Check Failed',          color: 'text-red-500 bg-red-50 border-red-200'          },
}
const PLAN_META = {
    'Premium': { label: '⭐ Premium', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    'Basic':   { label: '🔵 Basic',   color: 'bg-blue-50   text-blue-700   border-blue-200'   },
    'Free':    { label: 'Free',       color: 'bg-gray-100  text-gray-500   border-gray-200'   },
}

// ── Reusable field ───────────────────────────────────────────────
const inputCls = 'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 bg-gray-50 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
const SectionHead = ({ num, title }) => (
    <div className='flex items-center gap-2 mb-4'>
        <span className='w-6 h-6 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-bold flex-shrink-0'>{num}</span>
        <h3 className='text-sm font-bold text-gray-600 uppercase tracking-wide'>{title}</h3>
        <div className='flex-1 h-px bg-gray-100' />
    </div>
)

const DoctorProfile = () => {

    const { dToken, profileData, setProfileData, getProfileData } = useContext(DoctorContext)
    const { currency, backendUrl } = useContext(AppContext)
    const [isEdit, setIsEdit]     = useState(false)
    const [saving, setSaving]     = useState(false)

    const set = (field, value) =>
        setProfileData(prev => ({ ...prev, [field]: value }))

    const setAddr = (key, value) =>
        setProfileData(prev => ({ ...prev, address: { ...prev.address, [key]: value } }))

    const setWorkHours = (key, value) =>
        setProfileData(prev => ({ ...prev, workingHours: { ...(prev.workingHours || {}), [key]: value } }))

    const updateProfile = async () => {
        try {
            setSaving(true)
            const updateData = {
                address:        profileData.address,
                fees:           profileData.fees,
                about:          profileData.about,
                available:      profileData.available,
                // ✅ NEW fields
                phone:          profileData.phone,
                gender:         profileData.gender,
                dob:            profileData.dob,
                workingHours:   profileData.workingHours,
                languages:      profileData.languages,
                serviceAreas:   profileData.serviceAreas,
                backgroundCheck: profileData.backgroundCheck,
                plan:           profileData.plan,
            }
            const { data } = await axios.post(
                backendUrl + '/api/doctor/update-profile',
                updateData,
                { headers: { dToken } }
            )
            if (data.success) {
                toast.success(data.message)
                setIsEdit(false)
                getProfileData()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
            console.log(error)
        } finally {
            setSaving(false)
        }
    }

    useEffect(() => {
        if (dToken) getProfileData()
    }, [dToken])

    if (!profileData) return (
        <div className='flex items-center justify-center min-h-64'>
            <div className='w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin' />
        </div>
    )

    const meta   = SPECIALITY_META[profileData.speciality] || { icon: '👤', color: 'bg-gray-50 text-gray-600 border-gray-200' }
    const bgMeta = BG_META[profileData.backgroundCheck]    || BG_META['Pending']
    const plMeta = PLAN_META[profileData.plan]             || PLAN_META['Free']

    const languages  = Array.isArray(profileData.languages)  ? profileData.languages.join(', ')  : (profileData.languages  || '')
    const serviceAreas = Array.isArray(profileData.serviceAreas) ? profileData.serviceAreas.join(', ') : (profileData.serviceAreas || '')

    return (
        <div className='w-full min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8'>

            {/* ── Page Header ── */}
            <div className='flex items-center gap-3 mb-6'>
                <div className='w-1 h-8 bg-blue-500 rounded-full' />
                <div>
                    <h1 className='text-xl sm:text-2xl font-bold text-gray-800'>My Profile</h1>
                    <p className='text-gray-400 text-xs mt-0.5'>View and manage your helper profile</p>
                </div>
                <div className='ml-auto'>
                    {isEdit ? (
                        <div className='flex gap-2'>
                            <button
                                onClick={() => { setIsEdit(false); getProfileData() }}
                                className='px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-100 transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={updateProfile}
                                disabled={saving}
                                className='inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 rounded-xl transition-all shadow-sm'
                            >
                                {saving ? (
                                    <><svg className='w-4 h-4 animate-spin' fill='none' viewBox='0 0 24 24'><circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'/><path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8v8z'/></svg>Saving...</>
                                ) : (
                                    <><svg className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7'/></svg>Save Changes</>
                                )}
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setIsEdit(true)}
                            className='inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-blue-600 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-xl transition-all'
                        >
                            <svg className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'/></svg>
                            Edit Profile
                        </button>
                    )}
                </div>
            </div>

            {/* ── Profile Banner Card ── */}
            <div className='bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden mb-6'>
                {/* Banner */}
                <div className='h-20 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600' />

                <div className='px-5 sm:px-8 pb-6'>
                    <div className='flex flex-col sm:flex-row gap-5 -mt-12'>
                        {/* Avatar */}
                        <div className='relative flex-shrink-0'>
                            <img
                                src={profileData.image}
                                alt={profileData.name}
                                className='w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover object-top border-4 border-white shadow-md'
                            />
                            <span className={`absolute -bottom-1.5 -right-1.5 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border shadow-sm ${
                                profileData.available ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-600 border-red-200'
                            }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${profileData.available ? 'bg-green-500' : 'bg-red-500'}`} />
                                {profileData.available ? 'Available' : 'Unavailable'}
                            </span>
                        </div>

                        {/* Name + badges */}
                        <div className='flex-1 pt-2 sm:pt-14'>
                            <div className='flex flex-wrap items-start justify-between gap-3'>
                                <div>
                                    <h2 className='text-xl sm:text-2xl font-bold text-gray-800'>{profileData.name}</h2>
                                    {profileData.degree && (
                                        <p className='text-sm text-gray-400 mt-0.5'>{profileData.degree}</p>
                                    )}
                                </div>
                                <div className='flex flex-wrap gap-1.5'>
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.color}`}>
                                        {meta.icon} {profileData.speciality}
                                    </span>
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${plMeta.color}`}>
                                        {plMeta.label}
                                    </span>
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${bgMeta.color}`}>
                                        {bgMeta.label}
                                    </span>
                                    {profileData.isVerified && (
                                        <span className='flex items-center gap-1 bg-blue-50 text-blue-600 text-xs font-semibold px-2.5 py-1 rounded-full border border-blue-200'>
                                            <svg className='w-3 h-3' fill='currentColor' viewBox='0 0 20 20'><path fillRule='evenodd' d='M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z' clipRule='evenodd'/></svg>
                                            Verified
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Edit Form ── */}
            <div className='bg-white border border-gray-100 rounded-3xl shadow-sm p-5 sm:p-8 space-y-10'>

                {/* ── 1. Personal Info ── */}
                <div>
                    <SectionHead num='1' title='Personal Information' />
                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>

                        {/* Phone */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>📞 Phone</label>
                            {isEdit
                                ? <input className={inputCls} type='tel' value={profileData.phone || ''} onChange={e => set('phone', e.target.value)} placeholder='+91-9876543210' />
                                : <p className='text-sm text-gray-700 py-2'>{profileData.phone || '—'}</p>
                            }
                        </div>

                        {/* Gender */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>👤 Gender</label>
                            {isEdit
                                ? (
                                    <select className={inputCls + ' cursor-pointer'} value={profileData.gender || ''} onChange={e => set('gender', e.target.value)}>
                                        <option value=''>Select</option>
                                        <option>Male</option><option>Female</option><option>Other</option>
                                    </select>
                                )
                                : <p className='text-sm text-gray-700 py-2'>{profileData.gender || '—'}</p>
                            }
                        </div>

                        {/* DOB */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>🎂 Date of Birth</label>
                            {isEdit
                                ? <input className={inputCls} type='date' value={profileData.dob || ''} onChange={e => set('dob', e.target.value)} />
                                : <p className='text-sm text-gray-700 py-2'>{profileData.dob || '—'}</p>
                            }
                        </div>
                    </div>
                </div>

                {/* ── 2. Professional Details ── */}
                <div>
                    <SectionHead num='2' title='Professional Details' />
                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>

                        {/* Fees */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>💰 Service Fee ({currency})</label>
                            {isEdit
                                ? <input className={inputCls} type='number' value={profileData.fees} onChange={e => set('fees', e.target.value)} placeholder='e.g. 500' />
                                : <p className='text-sm font-semibold text-green-600 py-2'>{currency}{profileData.fees}/visit</p>
                            }
                        </div>

                        {/* Experience (read-only) */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>⏱ Experience</label>
                            <p className='text-sm text-gray-700 py-2'>{profileData.experience}</p>
                        </div>

                        {/* Availability toggle */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>🟢 Availability</label>
                            <label className='inline-flex items-center gap-3 cursor-pointer mt-1'>
                                <div
                                    onClick={() => isEdit && set('available', !profileData.available)}
                                    className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${profileData.available ? 'bg-blue-500' : 'bg-gray-200'} ${!isEdit ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${profileData.available ? 'translate-x-7' : 'translate-x-1'}`} />
                                </div>
                                <span className={`text-sm font-medium ${profileData.available ? 'text-green-600' : 'text-gray-400'}`}>
                                    {profileData.available ? 'Available for Bookings' : 'Not Available'}
                                </span>
                            </label>
                        </div>

                        {/* Background Check */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>🔍 Background Check</label>
                            {isEdit
                                ? (
                                    <select className={inputCls + ' cursor-pointer'} value={profileData.backgroundCheck || 'Pending'} onChange={e => set('backgroundCheck', e.target.value)}>
                                        <option value='Pending'>⏳ Pending</option>
                                        <option value='Cleared'>✅ Cleared</option>
                                        <option value='Failed'>❌ Failed</option>
                                    </select>
                                )
                                : <p className={`text-sm font-semibold py-2 ${bgMeta.color.split(' ')[0]}`}>{bgMeta.label}</p>
                            }
                        </div>

                        {/* Plan */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>📋 Subscription Plan</label>
                            {isEdit
                                ? (
                                    <select className={inputCls + ' cursor-pointer'} value={profileData.plan || 'Free'} onChange={e => set('plan', e.target.value)}>
                                        <option value='Free'>Free</option>
                                        <option value='Basic'>Basic</option>
                                        <option value='Premium'>Premium</option>
                                    </select>
                                )
                                : <p className={`text-sm font-semibold py-2 inline-flex items-center px-3 rounded-full border text-xs ${plMeta.color}`}>{plMeta.label}</p>
                            }
                        </div>
                    </div>
                </div>

                {/* ── 3. Service Preferences ── */}
                <div>
                    <SectionHead num='3' title='Service Preferences' />
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>

                        {/* Working Hours */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>🕐 Working Hours — Start</label>
                            {isEdit
                                ? <input className={inputCls} type='time' value={profileData.workingHours?.start || '08:00'} onChange={e => setWorkHours('start', e.target.value)} />
                                : <p className='text-sm text-gray-700 py-2'>{profileData.workingHours?.start || '08:00'}</p>
                            }
                        </div>
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>🕐 Working Hours — End</label>
                            {isEdit
                                ? <input className={inputCls} type='time' value={profileData.workingHours?.end || '20:00'} onChange={e => setWorkHours('end', e.target.value)} />
                                : <p className='text-sm text-gray-700 py-2'>{profileData.workingHours?.end || '20:00'}</p>
                            }
                        </div>

                        {/* Languages */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>🗣 Languages Spoken</label>
                            {isEdit
                                ? (
                                    <>
                                        <input className={inputCls} type='text' value={languages}
                                            onChange={e => set('languages', e.target.value.split(',').map(l => l.trim()).filter(Boolean))}
                                            placeholder='e.g. Kannada, Hindi, English' />
                                        <p className='text-xs text-gray-400 mt-1'>Separate with commas</p>
                                    </>
                                )
                                : (
                                    <div className='flex flex-wrap gap-1.5 py-2'>
                                        {(profileData.languages || []).length > 0
                                            ? profileData.languages.map((l, i) => (
                                                <span key={i} className='bg-indigo-50 text-indigo-600 border border-indigo-100 text-xs px-2.5 py-1 rounded-full'>{l}</span>
                                            ))
                                            : <span className='text-sm text-gray-400'>—</span>
                                        }
                                    </div>
                                )
                            }
                        </div>

                        {/* Service Areas */}
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>📍 Service Areas</label>
                            {isEdit
                                ? (
                                    <>
                                        <input className={inputCls} type='text' value={serviceAreas}
                                            onChange={e => set('serviceAreas', e.target.value.split(',').map(a => a.trim()).filter(Boolean))}
                                            placeholder='e.g. Koramangala, Indiranagar' />
                                        <p className='text-xs text-gray-400 mt-1'>Separate with commas</p>
                                    </>
                                )
                                : (
                                    <div className='flex flex-wrap gap-1.5 py-2'>
                                        {(profileData.serviceAreas || []).length > 0
                                            ? profileData.serviceAreas.map((a, i) => (
                                                <span key={i} className='bg-teal-50 text-teal-600 border border-teal-100 text-xs px-2.5 py-1 rounded-full'>📍 {a}</span>
                                            ))
                                            : <span className='text-sm text-gray-400'>—</span>
                                        }
                                    </div>
                                )
                            }
                        </div>
                    </div>
                </div>

                {/* ── 4. Address ── */}
                <div>
                    <SectionHead num='4' title='Service Address' />
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>Address Line 1</label>
                            {isEdit
                                ? <input className={inputCls} type='text' value={profileData.address?.line1 || ''} onChange={e => setAddr('line1', e.target.value)} placeholder='Street, Building No.' />
                                : <p className='text-sm text-gray-700 py-2'>{profileData.address?.line1 || '—'}</p>
                            }
                        </div>
                        <div>
                            <label className='block text-xs font-semibold text-gray-500 mb-1.5'>Address Line 2</label>
                            {isEdit
                                ? <input className={inputCls} type='text' value={profileData.address?.line2 || ''} onChange={e => setAddr('line2', e.target.value)} placeholder='City, State, ZIP' />
                                : <p className='text-sm text-gray-700 py-2'>{profileData.address?.line2 || '—'}</p>
                            }
                        </div>
                    </div>
                </div>

                {/* ── 5. About / Bio ── */}
                <div>
                    <SectionHead num='5' title='About / Bio' />
                    {isEdit
                        ? <textarea className={`${inputCls} resize-none`} rows={5} value={profileData.about || ''} onChange={e => set('about', e.target.value)} placeholder='Describe your skills, experience, and work style...' />
                        : <p className='text-sm text-gray-600 leading-relaxed'>{profileData.about || '—'}</p>
                    }
                </div>

                {/* ── Save / Cancel (bottom) ── */}
                {isEdit && (
                    <div className='flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-100'>
                        <p className='text-xs text-gray-400'>Changes are saved to your profile immediately.</p>
                        <div className='flex gap-3'>
                            <button
                                onClick={() => { setIsEdit(false); getProfileData() }}
                                className='px-6 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-100 transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={updateProfile} disabled={saving}
                                className='inline-flex items-center gap-2 px-8 py-2.5 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 rounded-xl transition-all shadow-sm'
                            >
                                {saving
                                    ? <><svg className='w-4 h-4 animate-spin' fill='none' viewBox='0 0 24 24'><circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'/><path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8v8z'/></svg>Saving...</>
                                    : <><svg className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7'/></svg>Save Changes</>
                                }
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default DoctorProfile
