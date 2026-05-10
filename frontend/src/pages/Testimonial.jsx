import React, { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────────────────────── */
const STORIES = [
  {
    name: "Shashi's Story",
    role: "Maid · 3 Years",
    location: "Koramangala, Bengaluru",
    rating: 4.9,
    reviews: 48,
    tag: "⭐ Top Helper",
    tagColor: "#f97316",
    tagBg: "rgba(249,115,22,.1)",
    tagBorder: "rgba(249,115,22,.3)",
    accentColor: "#f97316",
    gradient: "linear-gradient(135deg, #fff7ed 0%, #fef3c7 60%, #fff 100%)",
    borderColor: "#fed7aa",
    text: "Meet Shashi, a dedicated helper who truly embodies the spirit of hard work and determination. Despite experiencing a devastating loss when her mother passed away, Shashi didn't let her grief hold her back. She started working the very next day, showing her unwavering commitment to serving others. Shashi's dedication to her job is an inspiration to all of us at CookNear.",
    shortQuote: "\"Work gives me purpose and keeps me going every single day.\"",
    image: "https://broomees.com/attachments/workerStories/d0fce1ec8bdc4f10be3ffd513baa3ca1.png",
    stats: [
      { val: "3+",    label: "Years"      },
      { val: "120+",  label: "Bookings"   },
      { val: "4.9★",  label: "Rating"     },
    ],
  },
  {
    name: "Rekha's Story",
    role: "Cook · 2 Years",
    location: "Indiranagar, Bengaluru",
    rating: 4.8,
    reviews: 34,
    tag: "🍳 Verified Cook",
    tagColor: "#7c3aed",
    tagBg: "rgba(124,58,237,.1)",
    tagBorder: "rgba(124,58,237,.3)",
    accentColor: "#7c3aed",
    gradient: "linear-gradient(135deg, #f5f3ff 0%, #ede9fe 60%, #fff 100%)",
    borderColor: "#ddd6fe",
    text: "Rekha joined CookNear with the goal of supporting her family. Through her dedication and consistent work ethic, she has become one of the most trusted cooks among our customers. Her journey reflects determination and perseverance — and today she earns enough to fund her daughter's education.",
    shortQuote: "\"Every meal I cook carries love. My customers feel that difference.\"",
    image: "https://broomees.com/attachments/workerStories/08695168de9d367a8a25d155e97ade12.png",
    stats: [
      { val: "2+",   label: "Years"    },
      { val: "85+",  label: "Bookings" },
      { val: "4.8★", label: "Rating"   },
    ],
  },
  {
    name: "Anita's Story",
    role: "Babysitter · 4 Years",
    location: "Whitefield, Bengaluru",
    rating: 5.0,
    reviews: 62,
    tag: "🍼 Child Care Expert",
    tagColor: "#db2777",
    tagBg: "rgba(219,39,119,.1)",
    tagBorder: "rgba(219,39,119,.3)",
    accentColor: "#db2777",
    gradient: "linear-gradient(135deg, #fdf2f8 0%, #fce7f3 60%, #fff 100%)",
    borderColor: "#fbcfe8",
    text: "Anita has been part of CookNear for several years. Her caring nature and positive attitude have made her a favourite among the families she works with. She has cared for over 20 children across Bengaluru, and parents trust her completely. Anita believes in providing the warmth of a second mother to every child.",
    shortQuote: "\"Children deserve the best care. I treat every child as my own.\"",
    image: "https://broomees.com/attachments/workerStories/d0fce1ec8bdc4f10be3ffd513baa3ca1.png",
    stats: [
      { val: "4+",   label: "Years"    },
      { val: "200+", label: "Bookings" },
      { val: "5.0★", label: "Rating"   },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800;900&family=Lora:ital,wght@1,600&display=swap');

  .tst-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .tst-root .sora   { font-family: 'Sora', sans-serif; }
  .tst-root .lora   { font-family: 'Lora', serif; font-style: italic; }

  .tst-section {
    background: linear-gradient(180deg, #f8faff 0%, #fff 50%, #fdf4ff 100%);
  }

  /* ── Main story card ── */
  .tst-card {
    border-radius: 24px;
    border: 2px solid;
    position: relative; overflow: hidden;
    transition: box-shadow .35s ease, transform .35s cubic-bezier(.22,1,.36,1);
  }
  .tst-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 28px 60px rgba(0,0,0,.11), 0 8px 24px rgba(0,0,0,.06);
  }

  /* Grid mesh on card */
  .tst-mesh {
    position: absolute; inset: 0; pointer-events: none; opacity: .45;
    background-image:
      linear-gradient(rgba(255,255,255,.2) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.2) 1px, transparent 1px);
    background-size: 28px 28px;
  }

  /* Blob */
  .tst-blob {
    position: absolute; border-radius: 50%; pointer-events: none;
  }

  /* Image frame with gradient ring */
  .tst-img-outer {
    position: relative; flex-shrink: 0;
  }
  .tst-img-ring {
    padding: 3px; border-radius: 50%;
    display: inline-block;
  }
  .tst-img-ring img {
    width: 180px; height: 180px;
    border-radius: 50%;
    object-fit: cover; object-position: top;
    display: block;
    border: 4px solid #fff;
    transition: transform .4s ease;
  }
  .tst-card:hover .tst-img-ring img { transform: scale(1.04); }

  /* Quote marks */
  .tst-quote-mark {
    font-size: 80px; line-height: 1;
    position: absolute; top: -10px; left: -8px;
    opacity: .12; font-family: Georgia, serif;
    pointer-events: none; user-select: none;
  }

  /* Slide transition */
  @keyframes tstSlideIn {
    from { opacity:0; transform: translateX(24px); }
    to   { opacity:1; transform: translateX(0);    }
  }
  @keyframes tstSlideOut {
    from { opacity:1; transform: translateX(0);    }
    to   { opacity:0; transform: translateX(-24px); }
  }
  .tst-slide-in  { animation: tstSlideIn  .38s cubic-bezier(.22,1,.36,1) both; }

  /* Dot */
  .tst-dot {
    height: 8px; border-radius: 99px;
    cursor: pointer;
    transition: all .3s cubic-bezier(.22,1,.36,1);
    border: none; outline: none;
  }
  .tst-dot.active { width: 28px !important; }
  .tst-dot:not(.active):hover { opacity: .7; }

  /* Arrow btn */
  .tst-arrow {
    width: 40px; height: 40px; border-radius: 50%;
    background: #fff; border: 1.5px solid #e5e7eb;
    box-shadow: 0 3px 12px rgba(0,0,0,.08);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; flex-shrink: 0;
    transition: all .22s cubic-bezier(.22,1,.36,1);
  }
  .tst-arrow:hover {
    transform: scale(1.1);
    box-shadow: 0 8px 24px rgba(0,0,0,.14);
  }
  .tst-arrow:active { transform: scale(.95); }

  /* Stat chip */
  .tst-stat {
    text-align: center; padding: 10px 14px;
    background: rgba(255,255,255,.7);
    border-radius: 14px; border: 1px solid rgba(0,0,0,.07);
    backdrop-filter: blur(6px);
    transition: all .2s;
  }
  .tst-stat:hover {
    background: rgba(255,255,255,.95);
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0,0,0,.08);
  }

  /* Thumbnail */
  .tst-thumb {
    width: 52px; height: 52px; border-radius: 50%;
    object-fit: cover; object-position: top;
    border: 3px solid #fff;
    box-shadow: 0 3px 10px rgba(0,0,0,.12);
    cursor: pointer;
    transition: all .22s cubic-bezier(.22,1,.36,1);
    opacity: .6;
    flex-shrink: 0;
  }
  .tst-thumb.active {
    opacity: 1;
    transform: scale(1.15);
    box-shadow: 0 6px 20px rgba(0,0,0,.2);
  }
  .tst-thumb:not(.active):hover {
    opacity: .9; transform: scale(1.08);
  }

  /* Floating badge on image */
  @keyframes floatBadge {
    0%,100% { transform: translateY(0); }
    50%      { transform: translateY(-5px); }
  }
  .tst-float {
    position: absolute; z-index: 5;
    background: rgba(255,255,255,.96);
    border-radius: 12px;
    padding: 6px 10px;
    box-shadow: 0 6px 20px rgba(0,0,0,.15);
    animation: floatBadge 3.5s ease-in-out infinite;
    font-family: 'Nunito', sans-serif;
    white-space: nowrap;
  }

  /* Progress bar */
  .tst-progress-bg {
    height: 3px; background: rgba(0,0,0,.08); border-radius: 99px; overflow: hidden;
  }
  .tst-progress-fill {
    height: 100%; border-radius: 99px;
    transition: width .4s ease;
  }

  /* Testimonials mini strip (customer reviews) */
  .tst-review-card {
    background: #fff;
    border: 1.5px solid #e5e7eb;
    border-radius: 16px; padding: 14px 16px;
    transition: all .22s; flex-shrink: 0;
  }
  .tst-review-card:hover {
    border-color: #c7d2fe;
    box-shadow: 0 6px 20px rgba(99,102,241,.08);
    transform: translateY(-2px);
  }

  /* Scrollbar hide */
  .tst-scroll-hide { scrollbar-width: none; }
  .tst-scroll-hide::-webkit-scrollbar { display: none; }
`;

/* ─────────────────────────────────────────────────────────────────────────────
   CUSTOMER REVIEWS
───────────────────────────────────────────────────────────────────────────── */
const REVIEWS = [
  { name: "Priya S.",   text: "Shashi has been amazing! So reliable and thorough.",  rating: 5, role: "Customer · HSR Layout"   },
  { name: "Rahul M.",   text: "Rekha's cooking is outstanding. Family loves her.",    rating: 5, role: "Customer · Koramangala"  },
  { name: "Deepa K.",   text: "Anita is like a second mother to my kids. Trust her completely.", rating: 5, role: "Customer · Whitefield" },
  { name: "Sunita R.",  text: "Very professional and background-verified. Highly recommend CookNear.", rating: 5, role: "Customer · Indiranagar" },
];

/* ─────────────────────────────────────────────────────────────────────────────
   STAR
───────────────────────────────────────────────────────────────────────────── */
const Stars = ({ n = 5, size = 14 }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(s => (
      <svg key={s} width={size} height={size} fill={s <= n ? "#fbbf24" : "#e5e7eb"} viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
      </svg>
    ))}
  </div>
);

/* ─────────────────────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────────────────────── */
const Testimonial = () => {
  const [idx,      setIdx]      = useState(0);
  const [animKey,  setAnimKey]  = useState(0);
  const autoRef = useRef(null);

  const story = STORIES[idx];

  const goTo = (i) => {
    setIdx(i);
    setAnimKey(k => k + 1);
  };

  // Auto-advance every 6s
  useEffect(() => {
    autoRef.current = setInterval(() => {
      setIdx(i => (i + 1) % STORIES.length);
      setAnimKey(k => k + 1);
    }, 6000);
    return () => clearInterval(autoRef.current);
  }, []);

  const prev = () => goTo((idx - 1 + STORIES.length) % STORIES.length);
  const next = () => goTo((idx + 1) % STORIES.length);

  return (
    <section className="tst-root tst-section py-14 px-4 sm:px-6 lg:px-8">
      <style>{STYLES}</style>

      <div className="max-w-6xl mx-auto">

        {/* ── Header ── */}
        <div className="text-center mb-10">
          <span
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase mb-4"
            style={{ background: 'rgba(249,115,22,.08)', color: '#ea580c', border: '1px solid rgba(249,115,22,.22)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            Real Stories · Real People
          </span>

          <h2 className="sora text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 leading-tight mb-2">
            Humans of{" "}
            <span style={{
              background: "linear-gradient(90deg,#f97316,#ef4444,#f97316)",
              backgroundSize: "200% auto",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              animation: "shimmer 3s linear infinite",
            }}>
              CookNear
            </span>
            <style>{`@keyframes shimmer{0%{background-position:0}100%{background-position:200%}}`}</style>
          </h2>
          <p className="text-gray-500 text-sm sm:text-base font-semibold max-w-lg mx-auto">
            Behind every booking is a real person with a real story. Meet the helpers who make homes better.
          </p>
        </div>

        {/* ── Main story card ── */}
        <div
          key={animKey}
          className="tst-card tst-slide-in"
          style={{ background: story.gradient, borderColor: story.borderColor }}
        >
          <div className="tst-mesh" />
          {/* Blob */}
          <div className="tst-blob" style={{ top:'-50px', right:'-50px', width:220, height:220, background:`radial-gradient(circle,${story.accentColor}22,transparent 65%)` }} />
          <div className="tst-blob" style={{ bottom:'-40px', left:'-40px', width:180, height:180, background:'radial-gradient(circle,rgba(99,102,241,.08),transparent 65%)' }} />

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 p-6 sm:p-8 lg:p-10">

            {/* ── Image side ── */}
            <div className="tst-img-outer flex-shrink-0 flex flex-col items-center gap-4">
              {/* Gradient ring around image */}
              <div className="tst-img-ring" style={{ background: `linear-gradient(135deg, ${story.accentColor}, ${story.accentColor}88)` }}>
                <img src={story.image} alt={story.name} />
              </div>

              {/* Floating badge */}
              <div className="tst-float" style={{ top: 10, right: -10, animationDelay: '.5s' }}>
                <p className="text-xs font-black" style={{ color: story.accentColor }}>{story.tag}</p>
              </div>

              {/* Stats row */}
              <div className="flex gap-2">
                {story.stats.map(s => (
                  <div key={s.label} className="tst-stat">
                    <p className="sora text-sm font-black text-gray-900 leading-none">{s.val}</p>
                    <p className="text-xs text-gray-500 font-semibold mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Location chip */}
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                <svg className="w-3.5 h-3.5 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                </svg>
                {story.location}
              </div>
            </div>

            {/* ── Text side ── */}
            <div className="flex-1 min-w-0 relative">
              {/* Big quote mark */}
              <div className="tst-quote-mark" style={{ color: story.accentColor }}>"</div>

              {/* Name + role */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full mb-2"
                    style={{ background: story.tagBg, color: story.tagColor, border: `1.5px solid ${story.tagBorder}` }}
                  >
                    {story.tag}
                  </span>
                  <h3 className="sora text-xl sm:text-2xl font-black text-gray-900 leading-tight">
                    {story.name}
                  </h3>
                  <p className="text-sm font-bold mt-0.5" style={{ color: story.accentColor }}>{story.role}</p>
                </div>
                <Stars n={Math.round(story.rating)} />
              </div>

              {/* Short quote */}
              <p className="lora text-base sm:text-lg mb-4 leading-snug" style={{ color: story.accentColor }}>
                {story.shortQuote}
              </p>

              {/* Full story */}
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed font-semibold mb-6">
                {story.text}
              </p>

              {/* Progress bar */}
              <div className="tst-progress-bg mb-5">
                <div
                  className="tst-progress-fill"
                  style={{
                    width: `${((idx + 1) / STORIES.length) * 100}%`,
                    background: `linear-gradient(90deg, ${story.accentColor}, ${story.accentColor}88)`,
                  }}
                />
              </div>

              {/* Navigation row */}
              <div className="flex items-center justify-between flex-wrap gap-4">

                {/* Thumbnails */}
                <div className="flex items-center gap-3">
                  {STORIES.map((s, i) => (
                    <img
                      key={i}
                      src={s.image}
                      alt={s.name}
                      onClick={() => goTo(i)}
                      className={`tst-thumb ${i === idx ? 'active' : ''}`}
                      style={i === idx ? { borderColor: story.accentColor, boxShadow: `0 6px 20px ${story.accentColor}44` } : {}}
                    />
                  ))}
                </div>

                {/* Arrows + count */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-gray-400">
                    {idx + 1} / {STORIES.length}
                  </span>
                  <button className="tst-arrow" onClick={prev} aria-label="Previous"
                    onMouseEnter={e => { e.currentTarget.style.background = story.accentColor; e.currentTarget.querySelector('svg').style.color = '#fff'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.querySelector('svg').style.color = '#6b7280'; }}
                  >
                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
                    </svg>
                  </button>
                  <button className="tst-arrow" onClick={next} aria-label="Next"
                    onMouseEnter={e => { e.currentTarget.style.background = story.accentColor; e.currentTarget.querySelector('svg').style.color = '#fff'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.querySelector('svg').style.color = '#6b7280'; }}
                  >
                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Dot indicators ── */}
        <div className="flex justify-center gap-2 mt-5">
          {STORIES.map((s, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`tst-dot ${i === idx ? 'active' : ''}`}
              style={{
                width: i === idx ? 28 : 8,
                background: i === idx ? STORIES[i].accentColor : '#d1d5db',
              }}
            />
          ))}
        </div>

        {/* ── Customer Reviews strip ── */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="sora text-lg sm:text-xl font-black text-gray-900">What Families Say</p>
              <p className="text-gray-500 text-sm font-semibold">Real reviews from verified customers</p>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
              <span className="text-sm font-black text-emerald-700">4.8 avg · 500+ reviews</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {REVIEWS.map((r, i) => (
              <div key={i} className="tst-review-card">
                <div className="flex items-center gap-2 mb-2">
                  {/* Avatar initial */}
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-black flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${STORIES[i % STORIES.length].accentColor}, ${STORIES[i % STORIES.length].accentColor}88)` }}
                  >
                    {r.name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-gray-900 truncate">{r.name}</p>
                    <p className="text-xs text-gray-400 font-semibold truncate">{r.role}</p>
                  </div>
                </div>
                <Stars n={r.rating} size={12} />
                <p className="text-xs text-gray-600 font-semibold leading-relaxed mt-2 line-clamp-3">"{r.text}"</p>
                {/* Verified chip */}
                <div className="flex items-center gap-1 mt-2">
                  <svg className="w-3 h-3 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                  </svg>
                  <span className="text-xs font-bold text-blue-500">Verified Review</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default Testimonial;
