import React, { useContext, useState } from 'react'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'

/* ── tiny icon components (no extra dep) ─────────────────────────────── */
const Icon = ({ d, size = 16, color = 'currentColor', ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d={d} />
  </svg>
)

const EditIcon    = () => <Icon d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" size={15} />
const SaveIcon    = () => <Icon d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2zM17 21v-8H7v8M7 3v5h8" size={15} />
const CancelIcon  = () => <Icon d="M18 6L6 18M6 6l12 12" size={15} />
const UserIcon    = () => <Icon d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" size={15} />
const PhoneIcon   = () => <Icon d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z" size={15} />
const MailIcon    = () => <Icon d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" size={15} />
const MapPinIcon  = () => <Icon d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zM12 10a1 1 0 100-2 1 1 0 000 2z" size={15} />
const CalIcon     = () => <Icon d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" size={15} />
const GenderIcon  = () => <Icon d="M12 2a5 5 0 015 5c0 2.21-1.43 4.1-3.43 4.74L13 12h2v2h-2v2h-2v-2H9v-2h2l-.57-1.26A5 5 0 1112 2z" size={15} />
const CameraIcon  = () => <Icon d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2zM12 17a4 4 0 100-8 4 4 0 000 8z" size={18} />
const CheckIcon   = () => <Icon d="M20 6L9 17l-5-5" size={14} />

/* ── FieldRow ─────────────────────────────────────────────────────────── */
const FieldRow = ({ icon, label, value, editNode, isEdit }) => (
  <div className="flex items-start gap-4 py-3.5 border-b border-gray-100 last:border-0 group">
    <div
      className="mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
      style={{ background: '#eff6ff', color: '#3b82f6' }}
    >
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
      {isEdit ? editNode : (
        <p className="text-sm font-semibold text-gray-800 leading-snug break-words">{value || '—'}</p>
      )}
    </div>
  </div>
)

/* ── SectionCard ──────────────────────────────────────────────────────── */
const SectionCard = ({ title, badge, children }) => (
  <div
    className="rounded-2xl overflow-hidden"
    style={{
      background: '#ffffff',
      border: '1.5px solid #e5e7eb',
      boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
    }}
  >
    <div
      className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100"
      style={{ background: 'linear-gradient(to right, #f8faff, #f0f4ff)' }}
    >
      <h3
        className="text-sm font-black uppercase tracking-widest"
        style={{ color: '#1e3a5f', fontFamily: "'Sora', sans-serif" }}
      >
        {title}
      </h3>
      {badge && (
        <span
          className="text-xs font-bold px-2.5 py-1 rounded-full"
          style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}
        >
          {badge}
        </span>
      )}
    </div>
    <div className="px-5">{children}</div>
  </div>
)

/* ── StyledInput ──────────────────────────────────────────────────────── */
const StyledInput = ({ type = 'text', value, onChange, placeholder, className = '' }) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    className={`w-full px-3 py-2 text-sm rounded-xl outline-none transition-all duration-200 ${className}`}
    style={{
      background: '#f8faff',
      border: '1.5px solid #e0e7ff',
      color: '#1e293b',
      fontFamily: 'inherit',
    }}
    onFocus={e => {
      e.target.style.borderColor = '#3b82f6'
      e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.12)'
    }}
    onBlur={e => {
      e.target.style.borderColor = '#e0e7ff'
      e.target.style.boxShadow = 'none'
    }}
  />
)

/* ═══════════════════════════════════════════════════════════════════════
   MyProfile
   ═══════════════════════════════════════════════════════════════════════ */
const MyProfile = () => {
  const [isEdit, setIsEdit] = useState(false)
  const [image,  setImage]  = useState(false)
  const [saving, setSaving] = useState(false)


  const { token, backendUrl, userData, setUserData, subscription, setSubscription, loadUserProfileData } = useContext(AppContext)

  /* ── save handler ── */
  const updateUserProfileData = async () => {
    setSaving(true)
    try {
      const formData = new FormData()
      formData.append('name',    userData.name)
      formData.append('phone',   userData.phone)
      formData.append('address', JSON.stringify(userData.address))
      formData.append('gender',  userData.gender)
      formData.append('dob',     userData.dob)
      if (image) formData.append('image', image)

      const { data } = await axios.post(
        backendUrl + '/api/user/update-profile',
        formData,
        { headers: { token } }
      )

      if (data.success) {
        toast.success(data.message)
        await loadUserProfileData()
        setIsEdit(false)
        setImage(false)
      } else {
        toast.error(data.message)
      }
    } catch (err) {
      console.error(err)
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => {
    setIsEdit(false)
    setImage(false)
  }

  if (!userData) return null

  const avatarSrc = image ? URL.createObjectURL(image) : userData.image

  /* ── initials fallback ── */
  const initials = (userData.name || 'U')
    .split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Sora:wght@700;800;900&display=swap"
        rel="stylesheet"
      />

      <div
        className="min-h-screen py-10 px-4"
        style={{ background: 'linear-gradient(160deg, #f8faff 0%, #f0f4ff 60%, #ffffff 100%)' }}
      >
        <div className="max-w-2xl mx-auto flex flex-col gap-6">

          {/* ── Page header ── */}
          <div className="flex items-center justify-between">
            <div>
              <h1
                className="text-2xl sm:text-3xl font-black text-gray-900"
                style={{ fontFamily: "'Sora', sans-serif", letterSpacing: '-0.02em' }}
              >
                My Profile
              </h1>
              <p className="text-sm text-gray-400 mt-0.5">
                Manage your personal information
              </p>
            </div>

            {/* Edit / Cancel / Save */}
            <div className="flex items-center gap-2">
              {isEdit ? (
                <>
                  <button
                    onClick={cancelEdit}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm
                               font-bold text-gray-600 transition-all hover:bg-gray-100
                               active:scale-95 border border-gray-200"
                  >
                    <CancelIcon />
                    Cancel
                  </button>
                  <button
                    onClick={updateUserProfileData}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm
                               font-bold text-white transition-all active:scale-95
                               disabled:opacity-60"
                    style={{ background: 'linear-gradient(135deg,#3b82f6,#2563eb)', boxShadow: '0 4px 14px rgba(37,99,235,.30)' }}
                  >
                    {saving ? (
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
                        <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                    ) : <SaveIcon />}
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEdit(true)}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm
                             font-bold text-white transition-all active:scale-95"
                  style={{ background: 'linear-gradient(135deg,#3b82f6,#2563eb)', boxShadow: '0 4px 14px rgba(37,99,235,.25)' }}
                >
                  <EditIcon />
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* ── Avatar + Name card ── */}
          <div
            className="rounded-2xl p-6 flex flex-col sm:flex-row items-center sm:items-start gap-6"
            style={{
              background: 'linear-gradient(135deg, #1e3a5f, #0f4c75)',
              boxShadow: '0 12px 40px rgba(15,76,117,0.25)',
            }}
          >
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={userData.name}
                  className="w-24 h-24 rounded-2xl object-cover"
                  style={{ border: '3px solid rgba(255,255,255,0.25)', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}
                />
              ) : (
                <div
                  className="w-24 h-24 rounded-2xl flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
                    border: '3px solid rgba(255,255,255,0.25)',
                    fontSize: '28px',
                    fontWeight: 900,
                    color: '#fff',
                    fontFamily: "'Sora', sans-serif",
                  }}
                >
                  {initials}
                </div>
              )}

              {/* Camera overlay — edit mode only */}
              {isEdit && (
                <label
                  htmlFor="avatar-upload"
                  className="absolute inset-0 rounded-2xl flex items-center justify-center
                             cursor-pointer transition-all"
                  style={{ background: 'rgba(0,0,0,0.45)' }}
                >
                  <div className="flex flex-col items-center gap-1 text-white">
                    <CameraIcon />
                    <span className="text-xs font-bold">Change</span>
                  </div>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={e => setImage(e.target.files[0])}
                  />
                </label>
              )}

              {/* Verified tick */}
              {!isEdit && (
                <div
                  className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full
                             flex items-center justify-center"
                  style={{ background: '#22c55e', border: '2px solid #fff' }}
                >
                  <CheckIcon />
                </div>
              )}
            </div>

            {/* Name + role */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              {isEdit ? (
                <input
                  type="text"
                  value={userData.name}
                  onChange={e => setUserData(prev => ({ ...prev, name: e.target.value }))}
                  className="text-2xl font-black bg-transparent border-b-2 outline-none
                             text-white w-full max-w-xs"
                  style={{ borderColor: 'rgba(255,255,255,0.4)', fontFamily: "'Sora',sans-serif", letterSpacing: '-0.02em' }}
                  placeholder="Your full name"
                />
              ) : (
                <h2
                  className="text-2xl font-black text-white leading-tight"
                  style={{ fontFamily: "'Sora',sans-serif", letterSpacing: '-0.02em' }}
                >
                  {userData.name}
                </h2>
              )}

              <p className="text-blue-200 text-sm mt-1">{userData.email}</p>

              {/* Member badge */}
              <div className="flex flex-wrap gap-2 mt-4">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full
                             text-xs font-bold"
                  style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  Active Member
                </span>
                {userData.gender && userData.gender !== 'Not Selected' && (
                  <span
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold"
                    style={{ background: 'rgba(255,255,255,0.12)', color: '#bfdbfe', border: '1px solid rgba(255,255,255,0.18)' }}
                  >
                    {userData.gender}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ── Contact Information ── */}
          <SectionCard title="Contact Information" badge="Public">
            <FieldRow
              icon={<MailIcon />}
              label="Email Address"
              value={userData.email}
              isEdit={false}     /* email is never editable */
              editNode={null}
            />
            <FieldRow
              icon={<PhoneIcon />}
              label="Phone Number"
              value={userData.phone}
              isEdit={isEdit}
              editNode={
                <StyledInput
                  type="tel"
                  value={userData.phone}
                  onChange={e => setUserData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                />
              }
            />
            <FieldRow
              icon={<MapPinIcon />}
              label="Address"
              value={
                [userData.address?.line1, userData.address?.line2]
                  .filter(Boolean).join(', ')
              }
              isEdit={isEdit}
              editNode={
                <div className="flex flex-col gap-2">
                  <StyledInput
                    value={userData.address?.line1 || ''}
                    onChange={e => setUserData(prev => ({
                      ...prev,
                      address: { ...prev.address, line1: e.target.value }
                    }))}
                    placeholder="Street / Area"
                  />
                  <StyledInput
                    value={userData.address?.line2 || ''}
                    onChange={e => setUserData(prev => ({
                      ...prev,
                      address: { ...prev.address, line2: e.target.value }
                    }))}
                    placeholder="City, State, Pincode"
                  />
                </div>
              }
            />
          </SectionCard>

          {/* ── Basic Information ── */}
          <SectionCard title="Basic Information" badge="Personal">
            <FieldRow
              icon={<GenderIcon />}
              label="Gender"
              value={userData.gender}
              isEdit={isEdit}
              editNode={
                <select
                  value={userData.gender}
                  onChange={e => setUserData(prev => ({ ...prev, gender: e.target.value }))}
                  className="w-full px-3 py-2 text-sm rounded-xl outline-none"
                  style={{
                    background: '#f8faff',
                    border: '1.5px solid #e0e7ff',
                    color: '#1e293b',
                    fontFamily: 'inherit',
                  }}
                >
                  <option value="Not Selected">Not Selected</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              }
            />
            <FieldRow
              icon={<CalIcon />}
              label="Date of Birth"
              value={userData.dob
                ? new Date(userData.dob).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })
                : '—'
              }
              isEdit={isEdit}
              editNode={
                <StyledInput
                  type="date"
                  value={userData.dob || ''}
                  onChange={e => setUserData(prev => ({ ...prev, dob: e.target.value }))}
                />
              }
            />
          </SectionCard>

          {console.log(subscription)}

          {/* ── Subscription Details ── */}
           {/* ── Subscription Details ───────────────────────────── */}
{subscription ? (
  <SectionCard
    title="Subscription Details"
    badge={
      new Date(subscription.endDate) < new Date()
        ? 'Expired'
        : subscription.status === 'active'
        ? 'Active'
        : 'Inactive'
    }
  >
    {/* Plan Info */}
    <FieldRow
      icon={<UserIcon />}
      label="Plan"
      value={subscription.tier || '—'}
      isEdit={false}
    />

    <FieldRow
      icon={<CalIcon />}
      label="Billing"
      value={subscription.billing || '—'}
      isEdit={false}
    />

    <FieldRow
      icon={<CalIcon />}
      label="Start Date"
      value={
        subscription.startDate
          ? new Date(subscription.startDate).toLocaleDateString('en-IN')
          : '—'
      }
      isEdit={false}
    />

    <FieldRow
      icon={<CalIcon />}
      label="End Date"
      value={
        subscription.endDate
          ? new Date(subscription.endDate).toLocaleDateString('en-IN')
          : '—'
      }
      isEdit={false}
    />

    {/* Payment Info */}
    <FieldRow
      icon={<CheckIcon />}
      label="Payment Status"
      value={subscription.payment ? 'Paid' : 'Pending'}
      isEdit={false}
    />

    <FieldRow
      icon={<CheckIcon />}
      label="Payment Method"
      value={subscription.paymentMethod || '—'}
      isEdit={false}
    />

    <FieldRow
      icon={<CheckIcon />}
      label="Total Amount"
      value={`₹${subscription.totalAmount || 0}`}
      isEdit={false}
    />

    {/* Auto Renew */}
    <FieldRow
      icon={<CheckIcon />}
      label="Auto Renew"
      value={subscription.autoRenew ? 'Enabled' : 'Disabled'}
      isEdit={false}
    />

    {/* ── Plan Features ── */}
    {subscription.planSnapshot && (
      <div className="py-4">

        {/* Sessions & Helpers */}
        <div className="flex flex-wrap gap-2 mb-3">
          {subscription.planSnapshot.sessions && (
            <span className="px-3 py-1 text-xs rounded-full bg-green-50 text-green-600 border border-green-200">
              {subscription.planSnapshot.sessions}
            </span>
          )}
          {subscription.planSnapshot.helpers && (
            <span className="px-3 py-1 text-xs rounded-full bg-purple-50 text-purple-600 border border-purple-200">
              {subscription.planSnapshot.helpers}
            </span>
          )}
        </div>

        {/* Services */}
        <p className="text-xs font-bold text-gray-400 mb-2 uppercase">
          Services Included
        </p>
        <div className="flex flex-wrap gap-2">
          {subscription.planSnapshot.services?.length > 0 ? (
            subscription.planSnapshot.services.map((item, index) => (
              <span
                key={index}
                className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-600 border border-blue-200"
              >
                {item}
              </span>
            ))
          ) : (
            <span className="text-sm text-gray-400">No services</span>
          )}
        </div>

        {/* Perks */}
        <p className="text-xs font-bold text-gray-400 mt-4 mb-2 uppercase">
          Perks
        </p>
        <ul className="text-sm text-gray-700 space-y-1">
          {subscription.planSnapshot.perks?.length > 0 ? (
            subscription.planSnapshot.perks.map((perk, i) => (
              <li key={i}>✔ {perk}</li>
            ))
          ) : (
            <li>No perks available</li>
          )}
        </ul>
      </div>
    )}
  </SectionCard>
) : (
  /* ── No Subscription ── */
  <SectionCard title="Subscription Details" badge="No Plan">
    <p className="text-sm text-gray-500 py-4">
      You don’t have an active subscription.
    </p>
  </SectionCard>
)}

          {/* ── Bottom action bar (mobile-friendly) ── */}
          {isEdit && (
            <div
              className="flex flex-col sm:flex-row gap-3 p-4 rounded-2xl"
              style={{ background: '#eff6ff', border: '1.5px solid #bfdbfe' }}
            >
              <button
                onClick={updateUserProfileData}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl
                           text-white font-bold text-sm transition-all active:scale-95
                           disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg,#3b82f6,#2563eb)', boxShadow: '0 4px 14px rgba(37,99,235,.30)' }}
              >
                {saving ? (
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="4" className="opacity-25" />
                    <path fill="white" d="M4 12a8 8 0 018-8v8z" className="opacity-75" />
                  </svg>
                ) : <SaveIcon />}
                {saving ? 'Saving…' : 'Save All Changes'}
              </button>
              <button
                onClick={cancelEdit}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl
                           text-gray-700 font-bold text-sm transition-all active:scale-95
                           bg-white border border-gray-200 hover:bg-gray-50"
              >
                <CancelIcon />
                Cancel
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  )
}

export default MyProfile
