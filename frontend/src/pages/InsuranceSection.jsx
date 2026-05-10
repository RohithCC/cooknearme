import React, { useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800;900&display=swap');

  .ins-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .ins-root .sora { font-family: 'Sora', sans-serif; }

  .ins-section {
    background: linear-gradient(180deg, #f8faff 0%, #fff 50%, #fdf4ff 100%);
  }

  /* ── Card base ── */
  .ins-card {
    position: relative;
    border-radius: 20px;
    overflow: hidden;
    border: 1.5px solid rgba(0,0,0,.07);
    transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s ease;
    cursor: default;
  }
  .ins-card:hover {
    transform: translateY(-6px);
    box-shadow: 0 24px 52px rgba(0,0,0,.13), 0 6px 18px rgba(0,0,0,.07);
  }

  /* Shimmer stripe on top */
  .ins-card::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0;
    height: 3px;
    border-radius: 20px 20px 0 0;
  }
  .ins-card-orange::before { background: linear-gradient(90deg, #f97316, #fbbf24); }
  .ins-card-cyan::before   { background: linear-gradient(90deg, #06b6d4, #3b82f6); }
  .ins-card-red::before    { background: linear-gradient(90deg, #ef4444, #f97316); }

  /* Mesh bg on each card */
  .ins-card .ins-mesh {
    position: absolute; inset: 0; pointer-events: none; opacity: .5;
    background-image:
      linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px);
    background-size: 28px 28px;
  }

  /* Blob on card */
  .ins-blob {
    position: absolute; border-radius: 50%; pointer-events: none;
    transition: all .4s ease;
  }

  /* ── CTA button ── */
  .ins-btn {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 11px 22px; border-radius: 99px;
    font-size: 13px; font-weight: 900;
    border: none; cursor: pointer;
    transition: all .25s cubic-bezier(.22,1,.36,1);
    white-space: nowrap;
    font-family: 'Nunito', sans-serif;
  }
  .ins-btn:hover { transform: translateY(-2px); }
  .ins-btn:active { transform: scale(.97); }

  .ins-btn-orange {
    background: linear-gradient(135deg, #f97316, #ef4444);
    color: #fff;
    box-shadow: 0 6px 20px rgba(249,115,22,.35);
  }
  .ins-btn-orange:hover { box-shadow: 0 12px 30px rgba(249,115,22,.45); }

  .ins-btn-cyan {
    background: linear-gradient(135deg, #06b6d4, #3b82f6);
    color: #fff;
    box-shadow: 0 6px 20px rgba(6,182,212,.35);
  }
  .ins-btn-cyan:hover { box-shadow: 0 12px 30px rgba(6,182,212,.45); }

  .ins-btn-red {
    background: linear-gradient(135deg, #ef4444, #db2777);
    color: #fff;
    box-shadow: 0 6px 20px rgba(239,68,68,.35);
  }
  .ins-btn-red:hover { box-shadow: 0 12px 30px rgba(239,68,68,.45); }

  /* ── Image frame ── */
  .ins-img-frame {
    position: relative; flex-shrink: 0;
    border-radius: 16px; overflow: hidden;
  }
  .ins-img-frame img {
    width: 100%; height: 100%;
    object-fit: cover;
    transition: transform .4s ease;
  }
  .ins-card:hover .ins-img-frame img { transform: scale(1.06); }

  /* ── Badge chip ── */
  .ins-badge {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 10.5px; font-weight: 900;
    padding: 3px 10px; border-radius: 99px;
    border: 1.5px solid;
    text-transform: uppercase; letter-spacing: .05em;
    margin-bottom: 10px;
  }

  /* Feature tick rows */
  .ins-feature {
    display: flex; align-items: center; gap: 7px;
    font-size: 12.5px; font-weight: 700; color: #4b5563;
    padding: 2px 0;
  }
  .ins-feature .tick {
    width: 18px; height: 18px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 9px; flex-shrink: 0;
  }

  /* Stagger */
  @keyframes insCardIn {
    from { opacity:0; transform: translateY(22px); }
    to   { opacity:1; transform: translateY(0); }
  }
  .ins-card-anim-1 { animation: insCardIn .5s .05s cubic-bezier(.22,1,.36,1) both; }
  .ins-card-anim-2 { animation: insCardIn .5s .15s cubic-bezier(.22,1,.36,1) both; }
  .ins-card-anim-3 { animation: insCardIn .5s .25s cubic-bezier(.22,1,.36,1) both; }

  /* Floating stat on image */
  @keyframes floatStat {
    0%,100% { transform: translateY(0); }
    50%      { transform: translateY(-5px); }
  }
  .ins-float-stat {
    position: absolute; z-index: 5;
    background: rgba(255,255,255,.95);
    border-radius: 12px;
    padding: 6px 10px;
    box-shadow: 0 6px 20px rgba(0,0,0,.18);
    animation: floatStat 3.5s ease-in-out infinite;
    font-family: 'Nunito', sans-serif;
  }

  /* Right col full-height */
  @media(min-width: 1024px) {
    .ins-right-col { grid-row: span 2; }
  }
`;

/* ─────────────────────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────────────────────── */
const InsuranceSection = () => {
  const [form, setForm]   = useState({ name: "", phone: "", service: "health" });
  const [sent, setSent]   = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.name && form.phone) setSent(true);
  };

  return (
    <section className="ins-root ins-section py-14 px-4 sm:px-6 lg:px-8">
      <style>{STYLES}</style>

      <div className="max-w-7xl mx-auto">

        {/* ── Section header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span
              className="inline-flex items-center gap-2 text-xs font-black tracking-widest uppercase px-3 py-1 rounded-full mb-3"
              style={{ background: 'rgba(249,115,22,.08)', color: '#ea580c', border: '1px solid rgba(249,115,22,.2)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
              Exclusive Benefits
            </span>
            <h2 className="sora text-2xl sm:text-3xl font-black text-gray-900 leading-tight">
              More Than Just a Booking Platform
            </h2>
            <p className="text-gray-500 text-sm mt-1 font-semibold">
              Insurance, referrals and helper registration — all in one place.
            </p>
          </div>
        </div>

        {/* ── 2-col grid ── */}
        <div className="grid lg:grid-cols-2 gap-5">

          {/* ── LEFT COLUMN: two stacked cards ── */}
          <div className="flex flex-col gap-5">

            {/* ── Card 1: Health Insurance ── */}
            <div
              className="ins-card ins-card-orange ins-card-anim-1"
              style={{ background: 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%)' }}
            >
              <div className="ins-mesh" />
              {/* Blob */}
              <div className="ins-blob" style={{ top:'-40px', right:'-40px', width:180, height:180, background:'radial-gradient(circle,rgba(249,115,22,.15),transparent 65%)' }} />

              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 p-6 sm:p-7">
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <span
                    className="ins-badge"
                    style={{ background:'rgba(249,115,22,.1)', color:'#ea580c', borderColor:'rgba(249,115,22,.3)' }}
                  >
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"/>
                    </svg>
                    Health Cover
                  </span>
                  <h3 className="sora text-xl sm:text-2xl font-black text-gray-900 leading-tight mb-2">
                    Get Health Insurance
                    <br />
                    <span style={{ color: '#f97316' }}>for Your Helper</span>
                  </h3>
                  <p className="text-gray-600 text-sm font-semibold leading-relaxed mb-4">
                    Partner with us to secure your worker's health &amp; future with the most affordable health insurance plans.
                  </p>

                  {/* Features */}
                  <div className="space-y-1 mb-5">
                    {[
                      "Cashless hospitalisation",
                      "Starting from ₹299/month",
                      "Family floater plans available",
                    ].map(f => (
                      <div key={f} className="ins-feature">
                        <span className="tick" style={{ background:'#fff7ed', color:'#f97316' }}>✓</span>
                        {f}
                      </div>
                    ))}
                  </div>

                  <button className="ins-btn ins-btn-orange">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                    </svg>
                    Fill Your Details
                  </button>
                </div>

                {/* Image */}
                <div className="ins-img-frame flex-shrink-0 w-36 h-36 sm:w-40 sm:h-44 relative">
                  <img
                    src="https://broomees.com/assets/images/refer1.jpg"
                    alt="Health Insurance"
                  />
                  {/* Floating stat */}
                  <div className="ins-float-stat" style={{ bottom: 8, left: -12, animationDelay: '0s' }}>
                    <p className="text-xs font-black text-gray-900 leading-none">₹299/mo</p>
                    <p className="text-xs text-gray-500 font-semibold">Starting from</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Card 2: Refer a Worker ── */}
            <div
              className="ins-card ins-card-cyan ins-card-anim-2"
              style={{ background: 'linear-gradient(135deg, #ecfeff 0%, #eff6ff 100%)' }}
            >
              <div className="ins-mesh" />
              <div className="ins-blob" style={{ top:'-40px', right:'-40px', width:180, height:180, background:'radial-gradient(circle,rgba(6,182,212,.15),transparent 65%)' }} />

              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 p-6 sm:p-7">
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <span
                    className="ins-badge"
                    style={{ background:'rgba(6,182,212,.1)', color:'#0891b2', borderColor:'rgba(6,182,212,.3)' }}
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
                    </svg>
                    Refer & Earn
                  </span>
                  <h3 className="sora text-xl sm:text-2xl font-black text-gray-900 leading-tight mb-2">
                    Refer a Worker
                    <br />
                    <span style={{ color: '#0891b2' }}>Earn up to ₹100</span>
                  </h3>
                  <p className="text-gray-600 text-sm font-semibold leading-relaxed mb-4">
                    Know someone looking for work? Help them register as a verified helper and earn rewards instantly.
                  </p>

                  {/* Features */}
                  <div className="space-y-1 mb-5">
                    {[
                      "Instant ₹100 reward on successful hire",
                      "No limit on referrals",
                      "Track your referrals in real-time",
                    ].map(f => (
                      <div key={f} className="ins-feature">
                        <span className="tick" style={{ background:'#ecfeff', color:'#0891b2' }}>✓</span>
                        {f}
                      </div>
                    ))}
                  </div>

                  <button className="ins-btn ins-btn-cyan">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
                    </svg>
                    Refer Now
                  </button>
                </div>

                {/* Image */}
                <div className="ins-img-frame flex-shrink-0 w-36 h-36 sm:w-40 sm:h-44 relative">
                  <img
                    src="https://broomees.com/assets/images/refer1.jpg"
                    alt="Refer a worker"
                  />
                  <div className="ins-float-stat" style={{ bottom: 8, left: -12, animationDelay: '1s' }}>
                    <p className="text-xs font-black text-gray-900 leading-none">₹100</p>
                    <p className="text-xs text-gray-500 font-semibold">Per referral</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* ── RIGHT COLUMN: Register card (full height) ── */}
          <div className="ins-right-col">
            <div
              className="ins-card ins-card-red ins-card-anim-3 h-full"
              style={{ background: 'linear-gradient(160deg, #fff1f2 0%, #fdf2f8 50%, #f5f3ff 100%)' }}
            >
              <div className="ins-mesh" />
              <div className="ins-blob" style={{ top:'-60px', right:'-60px', width:260, height:260, background:'radial-gradient(circle,rgba(239,68,68,.12),transparent 65%)' }} />
              <div className="ins-blob" style={{ bottom:'-40px', left:'-40px', width:200, height:200, background:'radial-gradient(circle,rgba(168,85,247,.1),transparent 65%)' }} />

              <div className="relative z-10 flex flex-col h-full p-6 sm:p-8">

                {/* Top: text content */}
                <div className="flex-1">
                  <span
                    className="ins-badge"
                    style={{ background:'rgba(239,68,68,.1)', color:'#dc2626', borderColor:'rgba(239,68,68,.3)' }}
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                    Join as Helper
                  </span>

                  <h3 className="sora text-2xl sm:text-3xl font-black text-gray-900 leading-tight mb-3">
                    Register as a
                    <br />
                    <span style={{ color: '#dc2626' }}>Verified Helper</span>
                  </h3>

                  <p className="text-gray-600 text-sm font-semibold leading-relaxed mb-5">
                    Join thousands of verified helpers earning well. Register once and start receiving bookings from trusted families near you.
                  </p>

                  {/* Feature list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6">
                    {[
                      { icon: "💰", text: "Earn ₹6k–₹20k/month" },
                      { icon: "📍", text: "Work near your home" },
                      { icon: "🔒", text: "Safe & verified clients" },
                      { icon: "⭐", text: "Build your reputation" },
                      { icon: "📱", text: "Manage via app" },
                      { icon: "🆓", text: "Free registration" },
                    ].map(f => (
                      <div key={f.text} className="ins-feature">
                        <span className="text-base">{f.icon}</span>
                        {f.text}
                      </div>
                    ))}
                  </div>

                  {/* Inline form */}
                  {!sent ? (
                    <form onSubmit={handleSubmit} className="space-y-3">
                      <div>
                        <input
                          type="text"
                          placeholder="Your full name"
                          value={form.name}
                          onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                          required
                          className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 text-sm font-bold text-gray-800 placeholder-gray-400 outline-none transition-all"
                          style={{ fontFamily: 'Nunito, sans-serif' }}
                          onFocus={e => e.target.style.borderColor = '#ef4444'}
                          onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div>
                        <input
                          type="tel"
                          placeholder="Mobile number"
                          value={form.phone}
                          onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                          required
                          className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 text-sm font-bold text-gray-800 placeholder-gray-400 outline-none transition-all"
                          style={{ fontFamily: 'Nunito, sans-serif' }}
                          onFocus={e => e.target.style.borderColor = '#ef4444'}
                          onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div>
                        <select
                          value={form.service}
                          onChange={e => setForm(p => ({ ...p, service: e.target.value }))}
                          className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 text-sm font-bold text-gray-700 outline-none transition-all appearance-none"
                          style={{ fontFamily: 'Nunito, sans-serif' }}
                        >
                          <option value="cook">🍳 Cook</option>
                          <option value="maid">🧹 Maid</option>
                          <option value="babysitter">🍼 Babysitter</option>
                          <option value="deep-cleaner">✨ Deep Cleaner</option>
                          <option value="parent-care">🤝 Parent Care</option>
                        </select>
                      </div>
                      <button type="submit" className="ins-btn ins-btn-red w-full justify-center">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        Register Now — It's Free
                      </button>
                    </form>
                  ) : (
                    <div
                      className="flex flex-col items-center justify-center p-6 rounded-2xl text-center"
                      style={{ background: 'rgba(16,185,129,.1)', border: '1.5px solid rgba(16,185,129,.25)' }}
                    >
                      <span className="text-4xl mb-2">🎉</span>
                      <p className="font-black text-emerald-700 text-base">Registration Submitted!</p>
                      <p className="text-emerald-600 text-sm font-semibold mt-1">Our team will call you within 24 hours.</p>
                    </div>
                  )}
                </div>

                {/* Bottom: image strip */}
                <div className="mt-6 rounded-2xl overflow-hidden h-40 relative">
                  <img
                    src="https://broomees.com/assets/images/refer2.jpg"
                    alt="Register as worker"
                    className="w-full h-full object-cover transition-transform duration-500"
                    style={{ objectPosition: 'center 20%' }}
                  />
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                    <div>
                      <p className="text-white font-black text-sm leading-none">500+ Helpers</p>
                      <p className="text-white/70 text-xs font-semibold">joined this month</p>
                    </div>
                    <div className="flex -space-x-2">
                      {["🧑‍🍳","👩","🧑","👩‍🍳"].map((e, i) => (
                        <div key={i} className="w-8 h-8 rounded-full bg-white/20 border-2 border-white flex items-center justify-center text-sm">
                          {e}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>

        {/* ── Bottom trust bar ── */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 py-5 px-6 rounded-2xl"
          style={{ background: 'rgba(99,102,241,.05)', border: '1px solid rgba(99,102,241,.12)' }}>
          {[
            { icon: "🔒", val: "100%",         label: "Verified Helpers"       },
            { icon: "🚀", val: "24h",           label: "Onboarding Time"        },
            { icon: "💰", val: "₹100",          label: "Referral Reward"        },
            { icon: "⭐", val: "4.8★",          label: "Helper Satisfaction"    },
            { icon: "🏠", val: "10,000+",       label: "Families Served"        },
          ].map(t => (
            <div key={t.label} className="flex items-center gap-2.5 text-center">
              <span className="text-xl">{t.icon}</span>
              <div>
                <p className="sora text-base font-black text-gray-900 leading-none">{t.val}</p>
                <p className="text-xs text-gray-500 font-semibold mt-0.5">{t.label}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default InsuranceSection;
