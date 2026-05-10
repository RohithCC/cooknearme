import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
 
/* ── All Bengaluru Locations ─────────────────────────────────────────────── */
const BENGALURU_LOCATIONS = [
  'Anekal','Anjanapura','Attibele','Avalahalli','Bagalur','Banashankari',
  'Banaswadi','Bannerghatta Road','Basavanagudi','Basaveshwara Nagar',
  'Bellandur','Bharat Nagar','Bidadi','Bommanahalli','Bommasandra',
  'Brigade Road','Brookefield','BTM Layout','Budigere','Carmelaram',
  'Chandapura','Chandra Layout','Channasandra','Chickpete','Cottonpet',
  'Cubbon Park','Cunningham Road','Devanahalli','Doddaballapur',
  'Doddakannelli','Domlur','Electronic City','Ejipura','Garudacharapalya',
  'Gottigere','Gunjur','HAL','HBR Layout','Hanumanthanagar','Hebbal',
  'Hebbagodi','Hennur','Hennur Road','Hoodi','Horamavu','Hoskote',
  'Hulimavu','HSR Layout','Indiranagar','ITPL','JP Nagar','Jayanagar',
  'Jakkur','Jalahalli','Jigani','Kadugodi','Kalyan Nagar','Kammanahalli',
  'Kanakapura Road','Kasavanahalli','Kasturi Nagar','Kengeri',
  'Kodihalli','Kogilu','Koramangala','KR Market','KR Puram',
  'Krishnarajapuram','Lavelle Road','Lingarajapuram','Magadi',
  'Magadi Road','Mahadevapura','Malleswaram','Marathahalli',
  'Mathikere','Medahalli','MG Road','Murugeshpalya','Mysore Road',
  'Nagarbhavi','Nagawara','Nagarabhavi','Nayandahalli','Nelamangala',
  'Old Airport Road','Old Madras Road','Padmanabhanagar','Peenya',
  'Rajajinagar','Rajarajeshwari Nagar','Ramagondanahalli','Ramamurthy Nagar',
  'Ramanagara','Residency Road','Richmond Road','RT Nagar','Sahakara Nagar',
  'Sampangi Rama Nagar','Sanjay Nagar','Sarjapur','Sarjapur Road',
  'Shivajinagar','Singasandra','Thanisandra','Thubarahalli','Tin Factory',
  'Tumkur Road','Uttarahalli','Vasanth Nagar','Vidyaranyapura',
  'Vidhana Soudha','Vijayanagar','Varthur','Whitefield','Yelahanka',
  'Yeshwanthpur',
].sort()
 
/* ── Inline Styles ──────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800;900&display=swap');
 
  .login-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .login-root .sora { font-family: 'Sora', sans-serif; }
 
  /* Animated gradient background */
  .login-bg {
    min-height: 100vh;
    background: linear-gradient(160deg, #0f172a 0%, #1a2744 45%, #0f3460 100%);
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
  }
 
  .orb1 {
    position: absolute; top: -80px; right: -80px;
    width: 380px; height: 380px; border-radius: 50%;
    background: radial-gradient(circle, rgba(249,115,22,.22), transparent 65%);
    pointer-events: none;
    animation: orbFloat 8s ease-in-out infinite;
  }
  .orb2 {
    position: absolute; bottom: -60px; left: -60px;
    width: 300px; height: 300px; border-radius: 50%;
    background: radial-gradient(circle, rgba(99,102,241,.18), transparent 65%);
    pointer-events: none;
    animation: orbFloat 10s ease-in-out infinite 3s;
  }
  .orb3 {
    position: absolute; top: 50%; left: 50%;
    width: 200px; height: 200px; border-radius: 50%;
    background: radial-gradient(circle, rgba(6,182,212,.12), transparent 65%);
    pointer-events: none;
    transform: translate(-50%, -50%);
    animation: orbFloat 12s ease-in-out infinite 1.5s;
  }
  @keyframes orbFloat {
    0%,100% { transform: scale(1) translate(0,0); opacity: 1; }
    50%      { transform: scale(1.12) translate(6px,-12px); opacity: .8; }
  }
 
  /* Grid texture */
  .login-grid {
    position: absolute; inset: 0; pointer-events: none;
    background-image:
      linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px);
    background-size: 36px 36px;
  }
 
  /* Card */
  .login-card {
    position: relative; z-index: 10;
    width: 100%; max-width: 480px;
    background: rgba(255,255,255,.97);
    border-radius: 24px;
    box-shadow: 0 32px 80px rgba(0,0,0,.35), 0 8px 24px rgba(0,0,0,.15);
    overflow: hidden;
  }
 
  /* Top accent bar */
  .login-top-bar {
    height: 4px;
    background: linear-gradient(90deg, #f97316, #ef4444, #f59e0b);
  }
 
  /* Input base */
  .login-input {
    width: 100%; padding: 11px 14px;
    border: 2px solid #e5e7eb;
    border-radius: 12px;
    font-size: 14px;
    font-family: 'Nunito', sans-serif;
    font-weight: 600;
    color: #111827;
    background: #f9fafb;
    outline: none;
    transition: border-color .2s, box-shadow .2s, background .2s;
  }
  .login-input::placeholder { color: #9ca3af; font-weight: 600; }
  .login-input:hover { border-color: #f97316; background: #fff; }
  .login-input:focus { border-color: #f97316; box-shadow: 0 0 0 3px rgba(249,115,22,.12); background: #fff; }
  .login-input.error { border-color: #ef4444; }
 
  /* Password wrapper */
  .pw-wrap { position: relative; }
  .pw-toggle {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer;
    color: #9ca3af; padding: 2px;
    transition: color .15s;
  }
  .pw-toggle:hover { color: #f97316; }
 
  /* Location dropdown */
  .loc-dropdown {
    position: absolute; z-index: 100;
    left: 0; right: 0; top: calc(100% + 4px);
    background: #fff;
    border: 2px solid #f97316;
    border-radius: 14px;
    box-shadow: 0 16px 48px rgba(0,0,0,.16);
    overflow: hidden;
    animation: dropIn .2s cubic-bezier(.22,1,.36,1);
  }
  @keyframes dropIn {
    from { opacity:0; transform: translateY(-8px) scale(.97); }
    to   { opacity:1; transform: translateY(0) scale(1); }
  }
  .loc-search {
    padding: 10px 12px;
    border-bottom: 1px solid #f3f4f6;
    display: flex; align-items: center; gap: 8px;
  }
  .loc-search input {
    flex: 1; border: none; outline: none;
    font-size: 13px; font-weight: 600;
    font-family: 'Nunito', sans-serif;
    color: #374151; background: transparent;
  }
  .loc-list { max-height: 200px; overflow-y: auto; }
  .loc-list::-webkit-scrollbar { width: 3px; }
  .loc-list::-webkit-scrollbar-thumb { background: #fed7aa; border-radius: 99px; }
  .loc-item {
    padding: 9px 14px; font-size: 13px; font-weight: 600;
    color: #374151; cursor: pointer;
    transition: background .12s;
    display: flex; align-items: center; gap: 8px;
  }
  .loc-item:hover { background: #fff7ed; color: #c2410c; }
  .loc-item.active { background: #fff7ed; color: #c2410c; font-weight: 800; }
 
  /* CTA button */
  .login-btn {
    width: 100%; padding: 13px;
    background: linear-gradient(135deg, #f97316, #ef4444);
    color: #fff; border: none; border-radius: 14px;
    font-size: 15px; font-weight: 900;
    font-family: 'Nunito', sans-serif;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    transition: all .22s ease;
    box-shadow: 0 6px 20px rgba(249,115,22,.35);
  }
  .login-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(249,115,22,.45);
  }
  .login-btn:active:not(:disabled) { transform: scale(.97); }
  .login-btn:disabled { opacity: .65; cursor: not-allowed; }
 
  /* Divider */
  .login-divider {
    display: flex; align-items: center; gap: 10px;
    color: #d1d5db; font-size: 12px; font-weight: 700;
  }
  .login-divider::before, .login-divider::after {
    content: ''; flex: 1; height: 1px; background: #e5e7eb;
  }
 
  /* Label */
  .login-label {
    display: block; font-size: 12px;
    font-weight: 800; color: #374151;
    text-transform: uppercase; letter-spacing: .06em;
    margin-bottom: 6px;
  }
 
  /* Slide transition for tab switch */
  @keyframes fadeSlide {
    from { opacity:0; transform: translateY(10px); }
    to   { opacity:1; transform: translateY(0); }
  }
  .form-body { animation: fadeSlide .3s cubic-bezier(.22,1,.36,1); }
 
  /* Spin */
  @keyframes spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }
  .spin { animation: spin .8s linear infinite; }
 
  /* Password strength bar */
  .pw-bar { height: 4px; border-radius: 99px; transition: all .3s; }
`
 
const Login = () => {
  const [state, setState]       = useState('Sign Up')
  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [location, setLocation] = useState('')     // selected Bengaluru area
  const [locQuery, setLocQuery] = useState('')
  const [locOpen, setLocOpen]   = useState(false)
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)
 
  const navigate = useNavigate()
  const { backendUrl, token, setToken } = useContext(AppContext)
 
  /* Close dropdown when clicking outside */
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest('.loc-wrap')) setLocOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])
 
  useEffect(() => { if (token) navigate('/') }, [token])
 
  /* Filter locations */
  const filteredLocs = BENGALURU_LOCATIONS.filter(l =>
    l.toLowerCase().includes(locQuery.toLowerCase())
  )
 
  /* Password strength */
  const pwStrength = (() => {
    if (!password) return { width: 0, color: '#e5e7eb', label: '' }
    if (password.length < 6) return { width: '33%', color: '#ef4444', label: 'Weak' }
    if (password.length < 10) return { width: '66%', color: '#f97316', label: 'Medium' }
    return { width: '100%', color: '#22c55e', label: 'Strong' }
  })()
 
  const onSubmitHandler = async (event) => {
    event.preventDefault()
 
    // Validation
    if (state === 'Sign Up' && !location) {
      toast.error('Please select your Bengaluru area')
      return
    }
 
    try {
      setLoading(true)
 
      if (state === 'Sign Up') {
        const { data } = await axios.post(backendUrl + '/api/user/register', {
          name,
          email,
          password,
          location,   // ← sent to backend
        })
        if (data.success) {
          localStorage.setItem('token', data.token)
          setToken(data.token)
          toast.success('Account created! Welcome 🎉')
        } else {
          toast.error(data.message)
        }
 
      } else {
        const { data } = await axios.post(backendUrl + '/api/user/login', { email, password })
        if (data.success) {
          localStorage.setItem('token', data.token)
          setToken(data.token)
        } else {
          toast.error(data.message)
        }
      }
 
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }
 
  const switchState = (s) => {
    setState(s)
    setName(''); setEmail(''); setPassword('')
    setLocation(''); setLocQuery(''); setLocOpen(false); setShowPw(false)
  }
 
  return (
    <div className="login-root login-bg">
      <style>{STYLES}</style>
      <div className="orb1"/><div className="orb2"/><div className="orb3"/>
      <div className="login-grid"/>
 
      <div className="login-card">
        <div className="login-top-bar"/>
 
        <div className="px-8 py-8">
 
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-3xl">🏠</span>
              <span className="sora text-xl font-black text-gray-900">CookNear</span>
            </div>
            <h1 className="sora text-2xl font-black text-gray-900 leading-tight">
              {state === 'Sign Up' ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="text-sm text-gray-500 font-semibold mt-1">
              {state === 'Sign Up'
                ? 'Join thousands finding trusted help in Bengaluru'
                : 'Sign in to book home helpers near you'}
            </p>
          </div>
 
          {/* Tab Toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            {['Sign Up','Login'].map(tab => (
              <button key={tab} type="button"
                onClick={() => switchState(tab)}
                className="flex-1 py-2 rounded-lg text-sm font-black transition-all"
                style={state === tab
                  ? { background: '#fff', color: '#f97316', boxShadow: '0 2px 8px rgba(0,0,0,.10)' }
                  : { background: 'transparent', color: '#9ca3af' }
                }
              >
                {tab === 'Sign Up' ? '✨ Sign Up' : '🔑 Login'}
              </button>
            ))}
          </div>
 
          {/* Form */}
          <form onSubmit={onSubmitHandler} className="form-body space-y-4" key={state}>
 
            {/* Full Name — Sign Up only */}
            {state === 'Sign Up' && (
              <div>
                <label className="login-label">Full Name</label>
                <input
                  value={name} onChange={e => setName(e.target.value)}
                  className="login-input" type="text"
                  placeholder="e.g. Priya Sharma" required
                />
              </div>
            )}
 
            {/* Email */}
            <div>
              <label className="login-label">Email Address</label>
              <input
                value={email} onChange={e => setEmail(e.target.value)}
                className="login-input" type="email"
                placeholder="you@example.com" required
              />
            </div>
 
            {/* Password */}
            <div>
              <label className="login-label">Password</label>
              <div className="pw-wrap">
                <input
                  value={password} onChange={e => setPassword(e.target.value)}
                  className="login-input" style={{ paddingRight: 44 }}
                  type={showPw ? 'text' : 'password'}
                  placeholder="Min 8 characters" required
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw(p => !p)}>
                  {showPw
                    ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                      </svg>
                    : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                      </svg>
                  }
                </button>
              </div>
              {/* Strength bar */}
              {state === 'Sign Up' && password && (
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 bg-gray-100 rounded-full h-1">
                    <div className="pw-bar" style={{ width: pwStrength.width, background: pwStrength.color }}/>
                  </div>
                  <span className="text-xs font-bold" style={{ color: pwStrength.color }}>{pwStrength.label}</span>
                </div>
              )}
            </div>
 
            {/* Bengaluru Location — Sign Up only */}
            {state === 'Sign Up' && (
              <div className="loc-wrap" style={{ position: 'relative' }}>
                <label className="login-label">
                  📍 Your Area in Bengaluru
                  <span className="ml-1 text-red-400 normal-case" style={{ letterSpacing: 0 }}>*</span>
                </label>
 
                {/* Trigger */}
                <button
                  type="button"
                  onClick={() => { setLocOpen(p => !p); setLocQuery('') }}
                  className="login-input text-left flex items-center justify-between"
                  style={{ cursor: 'pointer' }}
                >
                  <span className={location ? 'text-gray-900 font-700' : 'text-gray-400 font-600'} style={{ fontWeight: location ? 700 : 600 }}>
                    {location || 'Select your locality…'}
                  </span>
                  <svg className={`w-4 h-4 text-gray-400 transition-transform ${locOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>
 
                {/* Dropdown */}
                {locOpen && (
                  <div className="loc-dropdown">
                    <div className="loc-search">
                      <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                      </svg>
                      <input
                        type="text" autoFocus
                        value={locQuery} onChange={e => setLocQuery(e.target.value)}
                        placeholder="Type to search area…"
                      />
                      {locQuery && (
                        <button type="button" onClick={() => setLocQuery('')} className="text-gray-400 hover:text-gray-600">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                          </svg>
                        </button>
                      )}
                    </div>
                    <div className="loc-list">
                      {filteredLocs.length === 0
                        ? <div className="py-8 text-center text-sm text-gray-400">No areas found</div>
                        : filteredLocs.map(loc => (
                            <div
                              key={loc}
                              className={`loc-item ${location === loc ? 'active' : ''}`}
                              onClick={() => { setLocation(loc); setLocOpen(false); setLocQuery('') }}
                            >
                              <svg className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                              </svg>
                              {loc}
                              {location === loc && (
                                <svg className="w-4 h-4 text-orange-500 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                                </svg>
                              )}
                            </div>
                          ))
                      }
                    </div>
                    <div className="px-4 py-2 border-t border-gray-100 bg-gray-50 text-xs text-gray-400 font-semibold">
                      {filteredLocs.length} areas in Greater Bengaluru
                    </div>
                  </div>
                )}
              </div>
            )}
 
            {/* Submit */}
            <button type="submit" disabled={loading} className="login-btn" style={{ marginTop: 8 }}>
              {loading
                ? <>
                    <svg className="spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    {state === 'Sign Up' ? 'Creating Account…' : 'Logging In…'}
                  </>
                : state === 'Sign Up'
                  ? <><span>Create Account</span><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg></>
                  : <><span>Login</span><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg></>
              }
            </button>
 
          </form>
 
          {/* Switch */}
          <div className="login-divider mt-5 mb-4"><span>or</span></div>
          <p className="text-center text-sm text-gray-500 font-semibold">
            {state === 'Sign Up'
              ? <>Already have an account?{' '}
                  <button onClick={() => switchState('Login')} className="font-black underline underline-offset-2 transition-colors" style={{ color:'#f97316', background:'none', border:'none', cursor:'pointer' }}>
                    Log in
                  </button>
                </>
              : <>Don't have an account?{' '}
                  <button onClick={() => switchState('Sign Up')} className="font-black underline underline-offset-2 transition-colors" style={{ color:'#f97316', background:'none', border:'none', cursor:'pointer' }}>
                    Sign up free
                  </button>
                </>
            }
          </p>
 
          <p className="text-center text-xs text-gray-400 font-semibold mt-4">
            🔒 Secure · Your data is safe · Bengaluru's #1 home help platform
          </p>
        </div>
      </div>
    </div>
  )
}
 
export default Login
 