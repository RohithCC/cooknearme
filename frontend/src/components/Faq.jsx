import React, { useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   FAQ DATA
───────────────────────────────────────────────────────────────────────────── */
const FAQ_DATA = [
  {
    category: "Getting Started",
    icon: "🚀",
    question: "How can I hire a cook / maid / babysitter from CookNear?",
    answer: `It's simple and takes just 3 steps:\n\n1. Choose your desired service (Cook, Maid, Babysitter, Deep Cleaner, Parent Care) and browse verified profiles near you.\n\n2. Pick a helper, view their full profile including skills, experience, background check status, and ratings.\n\n3. Click "Book Now", select a slot, and confirm. Our relationship manager will coordinate the rest.`,
  },
  {
    category: "Service Quality",
    icon: "⭐",
    question: "What if I'm not satisfied with the services?",
    answer: `We offer a 100% Replacement Guarantee. If you are not satisfied with a helper:\n\n• Raise a concern via the app or call support.\n• Our team will assign a replacement within 24–48 hours.\n• No extra charge for the replacement during your active subscription period.`,
  },
  {
    category: "Pricing",
    icon: "💰",
    question: "How much will a cook / maid / babysitter cost in Bengaluru?",
    answer: `Pricing is transparent and depends on:\n\n• Service type (cook, maid, babysitter, etc.)\n• Working hours (part-time 4–6 hrs or full-time 8+ hrs)\n• Location and distance\n\nTypical ranges: Part-time maid ₹6,000–₹10,000/mo · Cook ₹8,000–₹20,000/mo · Babysitter ₹10,000–₹22,000/mo. View exact pricing on each helper's profile.`,
  },
  {
    category: "Pricing",
    icon: "💡",
    question: "Why do your services seem more expensive than other helpers in the market?",
    answer: `Our pricing reflects the quality and safety of our helpers:\n\n• Government ID & Aadhar verification\n• Police background check\n• Skill assessment and training\n• Ongoing quality monitoring\n• Replacement guarantee included\n\nYou pay for peace of mind, not just a service.`,
  },
  {
    category: "Safety & Trust",
    icon: "🔒",
    question: "Are helpers from CookNear reliable and safe?",
    answer: `Absolutely. Every helper goes through a rigorous 5-step verification:\n\n✅ Government ID verification (Aadhar/PAN)\n✅ Police background check\n✅ Address verification\n✅ Skill & experience assessment\n✅ Reference check from previous employers\n\nAll profiles display the verification status clearly.`,
  },
  {
    category: "Safety & Trust",
    icon: "🏥",
    question: "What hygiene and health protocols do helpers follow?",
    answer: `All CookNear helpers are required to:\n\n• Maintain personal hygiene and present clean records\n• Undergo periodic health checks\n• Follow household hygiene norms (mask, gloves where applicable)\n• Report any health issues immediately to our team\n\nYour family's safety is our top priority.`,
  },
  {
    category: "Booking & Plans",
    icon: "📋",
    question: "What subscription plans does CookNear offer?",
    answer: `We offer 3 plans tailored to your needs:\n\n🔵 Basic Plan — Access helper profiles, limited contact views\n⭐ Premium Plan — Unlimited contact views, priority booking, dedicated relationship manager\n🆓 Free Plan — Browse profiles only\n\nVisit Browse Plans to compare and upgrade.`,
  },
  {
    category: "Booking & Plans",
    icon: "📞",
    question: "Can I see a helper's phone number before booking?",
    answer: `Helper contact details are available to users with an active Basic or Premium subscription.\n\nThis policy protects both helpers and clients, ensuring all interactions happen within our verified platform.\n\nUpgrade your plan to unlock direct contact with any verified helper near you.`,
  },
];

const CATEGORIES = ["All", ...Array.from(new Set(FAQ_DATA.map(f => f.category)))];

/* ─────────────────────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800&display=swap');

  .faq-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
  .faq-root .sora { font-family: 'Sora', sans-serif; }

  /* Section bg */
  .faq-section {
    background: linear-gradient(180deg, #f8faff 0%, #ffffff 50%, #fdf4ff 100%);
  }

  /* Category filter tab */
  .faq-cat-tab {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 7px 18px; border-radius: 99px;
    font-size: 12.5px; font-weight: 800;
    border: 2px solid #e5e7eb;
    color: #6b7280; background: #fff;
    cursor: pointer; white-space: nowrap;
    transition: all .2s cubic-bezier(.22,1,.36,1);
    flex-shrink: 0;
  }
  .faq-cat-tab:hover {
    border-color: #6366f1;
    color: #4f46e5;
    background: #eff6ff;
    transform: translateY(-1px);
  }
  .faq-cat-tab.active {
    background: linear-gradient(135deg, #4f46e5, #7c3aed);
    border-color: transparent;
    color: #fff;
    box-shadow: 0 4px 14px rgba(79,70,229,.3);
    transform: translateY(-1px);
  }

  /* FAQ item card */
  .faq-item {
    background: #fff;
    border: 1.5px solid #e5e7eb;
    border-radius: 16px;
    overflow: hidden;
    transition: border-color .2s, box-shadow .2s, transform .2s;
    margin-bottom: 10px;
  }
  .faq-item:hover {
    border-color: #c7d2fe;
    box-shadow: 0 4px 20px rgba(99,102,241,.08);
  }
  .faq-item.open {
    border-color: #6366f1;
    box-shadow: 0 6px 28px rgba(99,102,241,.12);
  }

  /* Question button */
  .faq-q-btn {
    width: 100%;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 18px 20px;
    background: transparent; border: none;
    text-align: left; cursor: pointer;
    transition: background .18s;
  }
  .faq-q-btn:hover { background: #f8f9ff; }
  .faq-item.open .faq-q-btn { background: linear-gradient(135deg, #eff6ff, #f5f3ff); }

  /* Icon circle */
  .faq-icon-circle {
    width: 40px; height: 40px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; flex-shrink: 0;
    transition: transform .25s;
  }
  .faq-item.open .faq-icon-circle { transform: scale(1.08); }

  /* Q text */
  .faq-q-text {
    flex: 1; min-width: 0;
    font-size: 14.5px; font-weight: 800;
    color: #111827; line-height: 1.45;
    text-align: left;
    transition: color .18s;
  }
  .faq-item.open .faq-q-text { color: #4f46e5; }

  /* Toggle icon */
  .faq-toggle {
    width: 28px; height: 28px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    transition: all .3s cubic-bezier(.22,1,.36,1);
    border: 1.5px solid #e5e7eb;
    background: #fff;
  }
  .faq-item.open .faq-toggle {
    background: linear-gradient(135deg, #4f46e5, #7c3aed);
    border-color: transparent;
    transform: rotate(180deg);
    box-shadow: 0 4px 12px rgba(79,70,229,.3);
  }
  .faq-item.open .faq-toggle svg { color: #fff !important; }

  /* Answer panel */
  .faq-answer {
    overflow: hidden;
    transition: max-height .4s cubic-bezier(.22,1,.36,1), opacity .3s ease;
    opacity: 0; max-height: 0;
  }
  .faq-answer.open {
    opacity: 1;
  }
  .faq-answer-inner {
    padding: 0 20px 20px;
    border-top: 1px solid #e0e7ff;
    padding-top: 14px;
  }

  /* Answer text formatting */
  .faq-answer-text {
    font-size: 13.5px; font-weight: 600;
    color: #4b5563; line-height: 1.75;
    white-space: pre-line;
  }

  /* Category chip on answer */
  .faq-cat-chip {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 10.5px; font-weight: 800;
    padding: 2px 9px; border-radius: 99px;
    background: #eff6ff; color: #4f46e5;
    border: 1px solid #c7d2fe;
    margin-bottom: 10px;
  }

  /* Stagger entrance */
  @keyframes faqFadeUp {
    from { opacity:0; transform: translateY(14px); }
    to   { opacity:1; transform: translateY(0); }
  }
  .faq-item-anim { animation: faqFadeUp .4s cubic-bezier(.22,1,.36,1) both; }

  /* Still-have-questions box */
  .faq-cta-box {
    background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0f4c75 100%);
    border-radius: 20px;
    position: relative; overflow: hidden;
  }
  .faq-cta-blob {
    position: absolute; border-radius: 50%; pointer-events: none;
  }

  /* Support btn */
  .faq-support-btn {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 11px 24px; border-radius: 99px;
    font-size: 13px; font-weight: 900;
    border: none; cursor: pointer;
    transition: all .25s ease;
    text-decoration: none;
  }
  .faq-support-btn.primary {
    background: linear-gradient(135deg, #f97316, #ef4444);
    color: #fff;
    box-shadow: 0 6px 20px rgba(249,115,22,.35);
  }
  .faq-support-btn.primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 30px rgba(249,115,22,.45);
  }
  .faq-support-btn.ghost {
    background: rgba(255,255,255,.1);
    color: #fff;
    border: 2px solid rgba(255,255,255,.25);
    backdrop-filter: blur(8px);
  }
  .faq-support-btn.ghost:hover {
    background: rgba(255,255,255,.18);
    border-color: rgba(255,255,255,.45);
    transform: translateY(-2px);
  }

  /* Tabs scroll */
  .faq-tabs-scroll { scrollbar-width: none; }
  .faq-tabs-scroll::-webkit-scrollbar { display: none; }

  /* Count badge */
  .faq-count {
    display: inline-flex; align-items: center; justify-content: center;
    width: 20px; height: 20px; border-radius: 50%;
    font-size: 10px; font-weight: 900;
    background: rgba(99,102,241,.15); color: #4f46e5;
  }
  .active .faq-count {
    background: rgba(255,255,255,.25); color: #fff;
  }
`;

/* ─────────────────────────────────────────────────────────────────────────────
   ICON BG per category
───────────────────────────────────────────────────────────────────────────── */
const CAT_ICON_BG = {
  "Getting Started": { bg: "#fff7ed", border: "#fed7aa" },
  "Service Quality":  { bg: "#fdf2f8", border: "#fbcfe8" },
  "Pricing":          { bg: "#f0fdf4", border: "#a7f3d0" },
  "Safety & Trust":   { bg: "#eff6ff", border: "#bfdbfe" },
  "Booking & Plans":  { bg: "#f5f3ff", border: "#ddd6fe" },
};

/* ─────────────────────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────────────────────── */
const Faq = () => {
  const [openIndex,    setOpenIndex]    = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = activeCategory === "All"
    ? FAQ_DATA
    : FAQ_DATA.filter(f => f.category === activeCategory);

  const toggle = (i) => setOpenIndex(openIndex === i ? null : i);

  const catCount = (cat) =>
    cat === "All" ? FAQ_DATA.length : FAQ_DATA.filter(f => f.category === cat).length;

  return (
    <section className="faq-root faq-section py-14 px-4 sm:px-6 lg:px-8">
      <style>{STYLES}</style>

      <div className="max-w-4xl mx-auto">

        {/* ── Header ── */}
        <div className="text-center mb-10">
          <span
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase mb-4"
            style={{ background: 'rgba(79,70,229,.08)', color: '#4f46e5', border: '1px solid rgba(79,70,229,.2)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            Got Questions?
          </span>

          <h2 className="sora text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 leading-tight mb-3">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-500 text-sm sm:text-base font-semibold max-w-xl mx-auto">
            Everything you need to know about finding and booking trusted home helpers on CookNear.
          </p>
        </div>

        {/* ── Category filters ── */}
        <div className="faq-tabs-scroll flex gap-2 overflow-x-auto pb-2 mb-8 justify-start sm:justify-center">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setOpenIndex(null); }}
              className={`faq-cat-tab ${activeCategory === cat ? 'active' : ''}`}
            >
              {cat === "All" ? "🗂️" :
               cat === "Getting Started" ? "🚀" :
               cat === "Service Quality"  ? "⭐" :
               cat === "Pricing"          ? "💰" :
               cat === "Safety & Trust"   ? "🔒" : "📋"}
              {cat}
              <span className="faq-count">{catCount(cat)}</span>
            </button>
          ))}
        </div>

        {/* ── FAQ Items ── */}
        <div className="space-y-0">
          {filtered.map((faq, i) => {
            const isOpen = openIndex === i;
            const iconStyle = CAT_ICON_BG[faq.category] || { bg: '#f3f4f6', border: '#e5e7eb' };

            return (
              <div
                key={i}
                className={`faq-item faq-item-anim ${isOpen ? 'open' : ''}`}
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                {/* Question row */}
                <button className="faq-q-btn" onClick={() => toggle(i)}>
                  {/* Icon */}
                  <div
                    className="faq-icon-circle"
                    style={{ background: iconStyle.bg, border: `1.5px solid ${iconStyle.border}` }}
                  >
                    {faq.icon}
                  </div>

                  {/* Text */}
                  <span className="faq-q-text">{faq.question}</span>

                  {/* Toggle */}
                  <div className="faq-toggle">
                    <svg
                      className="w-3.5 h-3.5 text-gray-500 transition-none"
                      fill="none" viewBox="0 0 24 24"
                      stroke="currentColor" strokeWidth={2.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </div>
                </button>

                {/* Answer */}
                <div
                  className={`faq-answer ${isOpen ? 'open' : ''}`}
                  style={{ maxHeight: isOpen ? '600px' : '0' }}
                >
                  <div className="faq-answer-inner">
                    {/* Category chip */}
                    <div className="faq-cat-chip">
                      {faq.icon} {faq.category}
                    </div>
                    <p className="faq-answer-text">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Still have questions CTA ── */}
        <div className="faq-cta-box mt-10 p-7 sm:p-10">
          {/* Blobs */}
          <div className="faq-cta-blob" style={{ top:'-40px', right:'-40px', width:'200px', height:'200px', background:'radial-gradient(circle,rgba(99,102,241,.2),transparent 65%)' }} />
          <div className="faq-cta-blob" style={{ bottom:'-30px', left:'-30px', width:'160px', height:'160px', background:'radial-gradient(circle,rgba(249,115,22,.15),transparent 65%)' }} />

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="sora text-xl sm:text-2xl font-black text-white mb-2">
                Still have questions?
              </h3>
              <p className="text-blue-300 text-sm font-semibold leading-relaxed max-w-sm">
                Our support team is available 7 days a week.
                We're happy to help you find the right helper.
              </p>
              <div className="flex flex-wrap gap-4 mt-3">
                <a href="tel:+919878712121" className="flex items-center gap-1.5 text-sm font-bold text-emerald-400 hover:text-emerald-300 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  +91 98787 12121
                </a>
                <a href="mailto:puneeth@gmail.com" className="flex items-center gap-1.5 text-sm font-bold text-indigo-300 hover:text-indigo-200 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                  puneeth@gmail.com
                </a>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <button className="faq-support-btn primary">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                </svg>
                Chat with Us
              </button>
              <button className="faq-support-btn ghost">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                </svg>
                Call Support
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Faq;
