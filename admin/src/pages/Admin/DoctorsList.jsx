import React, { useContext, useEffect, useState, useCallback } from 'react'
import { toast } from 'react-toastify'
import axios from 'axios'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import EditDoctor from './Editdoctor'

const SPECIALITIES = ['All','Cook','House Maid','Babysitter','Living Maid','Senior Citizen Care','Pet Care','Patient Caretaker','Newborn Baby Care']
const SPEC = {
  'Cook':                { icon: '🍳', hex: '#ea580c', light: '#fff7ed', border: '#fed7aa' },
  'House Maid':          { icon: '🧹', hex: '#7c3aed', light: '#f5f3ff', border: '#ddd6fe' },
  'Babysitter':          { icon: '🍼', hex: '#db2777', light: '#fdf2f8', border: '#fbcfe8' },
  'Living Maid':         { icon: '🛏️', hex: '#0284c7', light: '#f0f9ff', border: '#bae6fd' },
  'Senior Citizen Care': { icon: '🤝', hex: '#059669', light: '#f0fdf4', border: '#a7f3d0' },
  'Pet Care':            { icon: '🐾', hex: '#d97706', light: '#fffbeb', border: '#fde68a' },
  'Patient Caretaker':   { icon: '🏥', hex: '#dc2626', light: '#fef2f2', border: '#fecaca' },
  'Newborn Baby Care':   { icon: '👶', hex: '#7c3aed', light: '#faf5ff', border: '#e9d5ff' },
}
const PLAN = {
  Free:    { label: 'Free',   bg: '#f3f4f6', color: '#6b7280' },
  Basic:   { label: 'Basic',  bg: '#dbeafe', color: '#1d4ed8' },
  Premium: { label: '⭐ Pro', bg: '#fef3c7', color: '#92400e' },
}
const BG = {
  Cleared: { icon: '✅', bg: '#d1fae5', color: '#065f46', border: '#6ee7b7' },
  Pending: { icon: '⏳', bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
  Failed:  { icon: '❌', bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
}
const AREA_PINCODES = {
  'MG Road':'560001','Brigade Road':'560001','Residency Road':'560025','Lavelle Road':'560001','Richmond Road':'560025','Shivajinagar':'560001','Vasanth Nagar':'560052','Cunningham Road':'560052','Sampangi Rama Nagar':'560027','Cubbon Park':'560001','Vidhana Soudha':'560001','Majestic':'560009','KR Market':'560002','Chickpete':'560053','Cottonpet':'560053','Jayanagar':'560041','JP Nagar':'560078','Banashankari':'560070','Basavanagudi':'560004','Hanumanthanagar':'560019','Padmanabhanagar':'560070','Kanakapura Road':'560062','BTM Layout':'560076','Koramangala':'560034','HSR Layout':'560102','Bellandur':'560103','Sarjapur Road':'560035','Electronic City':'560100','Bommanahalli':'560068','Begur':'560068','Gottigere':'560083','Hulimavu':'560076','Arekere':'560076','Hongasandra':'560068','Singasandra':'560068','Harlur':'560102','Carmelaram':'560035','Kasavanahalli':'560035','Doddakannelli':'560035','Gunjur':'560087','Varthur':'560087','Whitefield':'560066','Marathahalli':'560037','Domlur':'560071','Ejipura':'560047','Indiranagar':'560038','HAL':'560017','Old Airport Road':'560017','Murugeshpalya':'560017','Kodihalli':'560008','Hebbal':'560024','Yelahanka':'560064','Sahakara Nagar':'560092','Devanahalli':'562110','Thanisandra':'560077','Kogilu':'560064','Jakkur':'560064','Bagalur':'562149','Doddaballapur Road':'560073','HBR Layout':'560043','Ramamurthy Nagar':'560016','Banaswadi':'560043','Kalyan Nagar':'560043','Hennur':'560043','Lingarajapuram':'560084','Kammanahalli':'560084','Horamavu':'560043','Kasturi Nagar':'560043','Nagawara':'560045','Vidyaranyapura':'560097','Sanjay Nagar':'560094','RT Nagar':'560032','Malleshwaram':'560003','Rajajinagar':'560010','Basaveshwara Nagar':'560079','Yeshwanthpur':'560022','Peenya':'560058','Jalahalli':'560013','Mathikere':'560054','Bharat Nagar':'560026','Chandra Layout':'560040','Magadi Road':'560023','Nagarbhavi':'560072','Vijayanagar':'560040','Uttarahalli':'560061','Kengeri':'560060','Nayandahalli':'560039','Rajarajeshwari Nagar':'560098','Mysore Road':'560026','Channasandra':'560091','KR Puram':'560036','Mahadevapura':'560048','Brookefield':'560037','ITPL':'560066','Hoodi':'560048','Kadugodi':'560067','Thubarahalli':'560066','Ramagondanahalli':'560066','Medahalli':'560049','Garudacharapalya':'560048','Krishnarajapuram':'560036','Tin Factory':'560036','Old Madras Road':'560016','Bannerghatta Road':'560076','Nagarabhavi':'560072','Tumkur Road':'560073','Hennur Road':'560043','Sarjapur':'562125','Attibele':'562107','Anekal':'562106','Chandapura':'560099','Bommasandra':'560099','Jigani':'560105','Hebbagodi':'560099','Hoskote':'562114','Nelamangala':'562123','Doddaballapur':'561203','Bidadi':'562109','Ramanagara':'562159','Magadi':'562120','Kolar Road':'560047','Budigere':'560087','Avalahalli':'560083','Anjanapura':'560083',
}
const ITEMS_PER_PAGE = 8

const religionIcon = (r) => ({ Hindu:'🕉️', Muslim:'☪️', Christian:'✝️', Sikh:'🪯', Jain:'🙏', Buddhist:'☸️', Parsi:'🔥', Jewish:'✡️' }[r] || '🙏')

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700;800&display=swap');
  .dl-root{font-family:'DM Sans',sans-serif;box-sizing:border-box}
  .dl-root *,.dl-root *::before,.dl-root *::after{box-sizing:inherit}
  .dl-serif{font-family:'Playfair Display',serif}
  .dl-card{position:relative;border-radius:14px;overflow:hidden;background:#fff;border:1.5px solid #f0f0f0;box-shadow:0 1px 4px rgba(0,0,0,.06),0 4px 16px rgba(0,0,0,.06);transition:transform .3s cubic-bezier(.22,1,.36,1),box-shadow .3s ease}
  @media(min-width:640px){.dl-card{border-radius:20px}.dl-card:hover{transform:translateY(-6px);box-shadow:0 20px 50px rgba(0,0,0,.14),0 6px 16px rgba(0,0,0,.08)}.dl-card:hover .dl-img{transform:scale(1.07)}}
  .dl-img-wrap{position:relative;width:100%;height:190px;overflow:hidden;background:#0f172a}
  @media(min-width:640px){.dl-img-wrap{height:240px}}
  .dl-img{width:100%;height:100%;object-fit:cover;object-position:center 5%;transition:transform .5s ease;display:block}
  .dl-img-overlay{position:absolute;inset:0;background:linear-gradient(to bottom,transparent 30%,rgba(0,0,0,.18) 60%,rgba(0,0,0,.72) 100%);z-index:1}
  .dl-img-name{position:absolute;bottom:0;left:0;right:0;padding:10px 12px 8px;z-index:2}
  .dl-badge-img{position:absolute;z-index:3;display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:700;padding:3px 8px;border-radius:99px;backdrop-filter:blur(6px);white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.15)}
  .dl-body{padding:9px 11px 11px}
  @media(min-width:640px){.dl-body{padding:12px 14px 14px}}
  .dl-tag{display:inline-flex;align-items:center;font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;white-space:nowrap}
  .dl-toggle{position:relative;width:40px;height:22px;flex-shrink:0}
  .dl-toggle input{opacity:0;width:0;height:0;position:absolute}
  .dl-toggle-track{position:absolute;inset:0;background:#d1d5db;border-radius:99px;transition:background .2s;cursor:pointer}
  .dl-toggle input:checked + .dl-toggle-track{background:#3b82f6}
  .dl-toggle-thumb{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transition:transform .2s;pointer-events:none}
  .dl-toggle input:checked ~ .dl-toggle-thumb{transform:translateX(18px)}
  .dl-search{width:100%;padding:9px 36px;border:1.5px solid #e5e7eb;border-radius:11px;font-size:13px;font-family:'DM Sans',sans-serif;background:#fafafa;outline:none;transition:border-color .2s,box-shadow .2s}
  .dl-search:focus{border-color:#3b82f6;box-shadow:0 0 0 3px rgba(59,130,246,.12);background:#fff}
  .dl-pill{display:inline-flex;align-items:center;gap:4px;padding:5px 10px;border-radius:99px;border:1.5px solid;font-size:11px;font-weight:700;cursor:pointer;transition:all .18s ease;white-space:nowrap;flex-shrink:0;font-family:'DM Sans',sans-serif;background:none}
  .dl-grid{display:grid;gap:12px;grid-template-columns:1fr}
  @media(min-width:480px){.dl-grid{grid-template-columns:repeat(2,1fr);gap:14px}}
  @media(min-width:1024px){.dl-grid{grid-template-columns:repeat(3,1fr);gap:18px}}
  @media(min-width:1280px){.dl-grid{grid-template-columns:repeat(4,1fr)}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  .dl-card-anim{animation:fadeUp .35s cubic-bezier(.22,1,.36,1) both}
  .dl-card-actions{position:absolute;top:8px;right:8px;z-index:4;display:flex;gap:4px}
  @media(min-width:640px){.dl-card-actions{opacity:0;transform:translateY(-4px);transition:opacity .2s ease,transform .2s ease;right:46px}.dl-card:hover .dl-card-actions{opacity:1;transform:translateY(0)}}
  .dl-action-btn{width:27px;height:27px;border-radius:7px;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s;backdrop-filter:blur(8px)}
  .dl-edit-btn{background:rgba(255,255,255,.92);color:#4f46e5}
  .dl-edit-btn:hover{background:#4f46e5;color:#fff}
  .dl-del-btn{background:rgba(255,255,255,.92);color:#dc2626}
  .dl-del-btn:hover{background:#dc2626;color:#fff}
  .dl-modal-bg{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.65);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:10px;animation:modalBgIn .2s ease both}
  @keyframes modalBgIn{from{opacity:0}to{opacity:1}}
  .dl-modal{background:#fff;border-radius:14px;width:100%;max-width:860px;max-height:94vh;overflow-y:auto;box-shadow:0 32px 80px rgba(0,0,0,.3);animation:modalIn .28s cubic-bezier(.22,1,.36,1) both;scrollbar-width:thin;scrollbar-color:#e5e7eb transparent;position:relative}
  @media(min-width:640px){.dl-modal{border-radius:24px;max-height:92vh}}
  .dl-modal::-webkit-scrollbar{width:5px}
  .dl-modal::-webkit-scrollbar-thumb{background:#e5e7eb;border-radius:99px}
  @keyframes modalIn{from{opacity:0;transform:scale(.94) translateY(16px)}to{opacity:1;transform:scale(1) translateY(0)}}
  .dl-modal-img-wrap{position:relative;width:100%;border-radius:14px 14px 0 0;background:#0f172a;overflow:hidden;flex-shrink:0}
  @media(min-width:640px){.dl-modal-img-wrap{border-radius:24px 24px 0 0}}
  .dl-modal-img{width:100%;height:auto;max-height:52vw;object-fit:cover;object-position:center top;display:block}
  @media(min-width:640px){.dl-modal-img{max-height:400px}}
  .dl-modal-img-overlay{position:absolute;inset:0;pointer-events:none;background:linear-gradient(to bottom,rgba(0,0,0,.15) 0%,transparent 30%,transparent 50%,rgba(0,0,0,.72) 100%)}
  .dl-modal-img-name{position:absolute;bottom:0;left:0;right:0;padding:14px 16px;z-index:2}
  @media(min-width:640px){.dl-modal-img-name{padding:20px 24px}}
  .dl-close{position:absolute;top:9px;right:9px;z-index:10;width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.9);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.2);transition:background .15s,transform .15s}
  @media(min-width:640px){.dl-close{top:14px;right:14px;width:36px;height:36px}}
  .dl-close:hover{background:#fff;transform:scale(1.08)}
  .dl-modal-action{position:absolute;top:9px;z-index:10;padding:4px 9px;border-radius:8px;border:none;cursor:pointer;font-size:10px;font-weight:700;display:flex;align-items:center;gap:4px;box-shadow:0 2px 8px rgba(0,0,0,.15);transition:all .15s}
  @media(min-width:640px){.dl-modal-action{top:14px;padding:6px 14px;font-size:12px}}
  .dl-modal-edit{right:48px;background:rgba(255,255,255,.92);color:#4f46e5}
  .dl-modal-del{right:100px;background:rgba(255,255,255,.92);color:#dc2626}
  @media(min-width:640px){.dl-modal-edit{right:58px}.dl-modal-del{right:118px}}
  .dl-modal-edit:hover{background:#4f46e5;color:#fff}
  .dl-modal-del:hover{background:#dc2626;color:#fff}
  .dl-section-title{font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#9ca3af;margin-bottom:8px}
  .dl-stat-box{text-align:center;padding:7px 4px;background:#f9fafb;border-radius:9px}
  @keyframes fadeUp2{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
  .dl-modal-body{animation:fadeUp2 .25s .1s ease both}
  .dl-confirm-modal{background:#fff;border-radius:14px;padding:22px 18px;width:100%;max-width:340px;box-shadow:0 32px 80px rgba(0,0,0,.3);animation:modalIn .25s cubic-bezier(.22,1,.36,1) both;text-align:center}
  @media(min-width:640px){.dl-confirm-modal{border-radius:20px;padding:30px 26px;max-width:380px}}
  .dl-scroll-x{display:flex;gap:6px;overflow-x:auto;padding-bottom:3px;scrollbar-width:none;-ms-overflow-style:none}
  .dl-scroll-x::-webkit-scrollbar{display:none}
`

const toArray = (val) => { if(!val)return[]; if(Array.isArray(val))return val; try{const p=JSON.parse(val);return Array.isArray(p)?p:[val]}catch{return[val]} }
const getPrimary = (s) => SPEC[toArray(s)[0]] || { icon:'👤', hex:'#6b7280', light:'#f9fafb', border:'#e5e7eb' }
const Chip = ({ children, bg, color, border }) => <span style={{ display:'inline-flex',alignItems:'center',gap:4,fontSize:11,fontWeight:800,padding:'4px 10px',borderRadius:99,background:bg,color,border:`1.5px solid ${border}`,whiteSpace:'nowrap' }}>{children}</span>

/* ── Delete Confirm ── */
const DeleteConfirmModal = ({ doctor, onConfirm, onCancel, loading }) => (
  <div className='dl-modal-bg dl-root' onClick={e => e.target===e.currentTarget && onCancel()}>
    <div className='dl-confirm-modal'>
      <div style={{ width:50,height:50,borderRadius:'50%',background:'#fee2e2',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 12px' }}>
        <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="#dc2626" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
      </div>
      <h2 style={{ fontSize:16,fontWeight:800,color:'#111827',margin:'0 0 6px' }}>Delete Helper?</h2>
      <p style={{ fontSize:13,color:'#6b7280',margin:'0 0 4px' }}>Permanently delete</p>
      <p style={{ fontSize:14,fontWeight:700,color:'#374151',margin:'0 0 14px' }}>"{doctor?.name}"</p>
      <p style={{ fontSize:11,color:'#9ca3af',margin:'0 0 18px' }}>This also removes their Cloudinary image. Cannot be undone.</p>
      <div style={{ display:'flex',gap:8 }}>
        <button onClick={onCancel} disabled={loading} style={{ flex:1,padding:'10px',borderRadius:9,border:'1.5px solid #e5e7eb',background:'#fff',color:'#374151',fontSize:13,fontWeight:700,cursor:'pointer' }}>Cancel</button>
        <button onClick={onConfirm} disabled={loading} style={{ flex:1,padding:'10px',borderRadius:9,border:'none',background:loading?'#fca5a5':'#dc2626',color:'#fff',fontSize:13,fontWeight:700,cursor:loading?'not-allowed':'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:6 }}>
          {loading ? 'Deleting…' : '🗑️ Yes, Delete'}
        </button>
      </div>
    </div>
  </div>
)

/* ── Detail Modal ── */
const HelperModal = ({ item, onClose, onToggle, onEdit, onDelete }) => {
  const specArr = toArray(item.speciality)
  const meta    = getPrimary(item.speciality)
  const bgMeta  = BG[item.backgroundCheck] || BG.Pending
  const planMeta = PLAN[item.plan] || PLAN.Free
  const ck = item.cookDetails || {}
  const dc = item.deepCleaningDetails || {}
  const bs = item.babySitterDetails || {}
  const age = item.dob ? Math.floor((Date.now()-new Date(item.dob))/(365.25*24*3600*1000)) : null

  useEffect(() => {
    const esc = e => { if(e.key==='Escape') onClose() }
    document.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [onClose])

  const IR = ({ icon, color, children }) => (
    <div style={{ display:'flex',alignItems:'flex-start',gap:7,marginBottom:7 }}>
      <span style={{ color,flexShrink:0,marginTop:1 }}>{icon}</span>
      <span style={{ fontSize:12.5,color:'#374151',fontWeight:500,lineHeight:1.5 }}>{children}</span>
    </div>
  )
  const SB = ({ title, children }) => <div style={{ marginBottom:16 }}><p className='dl-section-title'>{title}</p>{children}</div>

  return (
    <div className='dl-modal-bg dl-root' onClick={e => e.target===e.currentTarget && onClose()}>
      <div className='dl-modal'>
        {/* Image */}
        <div className='dl-modal-img-wrap'>
          <img className='dl-modal-img' src={item.image} alt={item.name} />
          <div className='dl-modal-img-overlay' />
          <button className='dl-close' onClick={onClose}><svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#374151" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>
          <button className='dl-modal-action dl-modal-edit' onClick={() => { onClose(); onEdit(item) }}>
            <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            Edit
          </button>
          <button className='dl-modal-action dl-modal-del' onClick={() => { onClose(); onDelete(item) }}>
            <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            Delete
          </button>
          <div className='dl-badge-img' style={{ top:10,left:10,background:item.available?'rgba(16,185,129,.9)':'rgba(239,68,68,.85)',color:'#fff' }}>
            <span style={{ width:5,height:5,borderRadius:'50%',background:'#fff',display:'inline-block' }} />
            {item.available ? 'Available' : 'Unavailable'}
          </div>
          {item.plan && item.plan !== 'Free' && <div className='dl-badge-img' style={{ bottom:60,right:12,background:item.plan==='Premium'?'rgba(245,158,11,.9)':'rgba(99,102,241,.85)',color:'#fff' }}>{item.plan==='Premium'?'⭐':'🔵'} {item.plan}</div>}
          {item.isVerified && <div className='dl-badge-img' style={{ bottom:60,left:12,background:'rgba(255,255,255,.95)',color:'#1d4ed8' }}>✅ Verified</div>}
          <div className='dl-modal-img-name'>
            <h2 className='dl-serif' style={{ color:'#fff',fontSize:20,fontWeight:800,textShadow:'0 2px 8px rgba(0,0,0,.5)',margin:0,lineHeight:1.2 }}>{item.name}</h2>
            {item.degree && <p style={{ color:'rgba(255,255,255,.8)',fontSize:12,fontWeight:600,margin:'3px 0 0' }}>{item.degree}</p>}
          </div>
        </div>

        {/* Body */}
        <div className='dl-modal-body' style={{ padding:'14px 14px 18px' }}>

          {/* Chips */}
          <div style={{ display:'flex',flexWrap:'wrap',gap:5,marginBottom:14 }}>
            {specArr.map(s => { const m=SPEC[s]||{icon:'👤',hex:'#6b7280',light:'#f9fafb',border:'#e5e7eb'}; return <Chip key={s} bg={m.light} color={m.hex} border={m.border}>{m.icon} {s}</Chip> })}
            <Chip bg={bgMeta.bg} color={bgMeta.color} border={bgMeta.border}>{bgMeta.icon} {item.backgroundCheck||'Pending'}</Chip>
            <Chip bg={planMeta.bg} color={planMeta.color} border={planMeta.bg}>{planMeta.label}</Chip>
          </div>

          {/* ✅ Stats — Religion shown, Rating REMOVED */}
          <div style={{ display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:7,marginBottom:16 }}>
            {[
              { label:'Experience', value:item.experience||'—',  icon:'⏱️' },
              { label:'Age',        value:age?`${age} yrs`:'—', icon:'🎂' },
              { label:'Work Hours', value:item.workingHours?`${item.workingHours.start}–${item.workingHours.end}`:'—', icon:'🕐' },
              { label:'Religion',   value:item.religion?`${religionIcon(item.religion)} ${item.religion}`:'—', icon:null },
            ].map(s => (
              <div key={s.label} className='dl-stat-box'>
                {s.icon && <p style={{ fontSize:14,margin:0 }}>{s.icon}</p>}
                <p style={{ fontSize:11,fontWeight:800,color:'#111827',margin:s.icon?'3px 0 1px':'0 0 1px',lineHeight:1.3 }}>{s.value}</p>
                <p style={{ fontSize:9.5,color:'#9ca3af',fontWeight:600,margin:0 }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Two-col content */}
          <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:16 }}>
            <div>
              <SB title="Contact & Personal">
                {item.phone    && <IR icon="📞" color="#60a5fa"><strong>Phone:</strong> {item.phone}</IR>}
                {item.email    && <IR icon="📧" color="#818cf8"><strong>Email:</strong> {item.email}</IR>}
                {item.gender   && <IR icon="👤" color="#f472b6"><strong>Gender:</strong> {item.gender}</IR>}
                {item.dob      && <IR icon="🎂" color="#fb923c"><strong>DOB:</strong> {item.dob}{age?` (${age} yrs)`:''}</IR>}
                {/* ✅ Religion with icon */}
                {item.religion && <IR icon={religionIcon(item.religion)} color="#a78bfa"><strong>Religion:</strong> {item.religion}</IR>}
              </SB>
              <SB title="Location">
                {item.address && <IR icon="🏠" color="#f87171">{item.address.line1}{item.address.line2?`, ${item.address.line2}`:''}</IR>}
              </SB>
              {item.languages?.length > 0 && (
                <SB title="Languages">
                  <div style={{ display:'flex',flexWrap:'wrap',gap:4 }}>
                    {item.languages.map((l,i) => <span key={i} style={{ fontSize:11,fontWeight:700,padding:'3px 9px',borderRadius:99,background:'#ede9fe',color:'#5b21b6' }}>🗣 {l}</span>)}
                  </div>
                </SB>
              )}
            </div>
            <div>
              {item.serviceAreas?.length > 0 && (
                <SB title={`Service Areas (${item.serviceAreas.length})`}>
                  <div style={{ display:'flex',flexWrap:'wrap',gap:4 }}>
                    {item.serviceAreas.map((a,i) => { const pin=AREA_PINCODES[a]; return <span key={i} style={{ fontSize:10.5,fontWeight:700,padding:'3px 9px',borderRadius:99,background:meta.light,color:meta.hex,border:`1px solid ${meta.border}` }}>📍 {a}{pin?<span style={{ fontSize:9,opacity:.7,marginLeft:3 }}>({pin})</span>:''}</span> })}
                  </div>
                </SB>
              )}
              {specArr.includes('Cook') && (ck.veg||ck.nonVeg||ck.southIndian||ck.northIndian||ck.specialDishes?.length>0) && (
                <SB title="Cook Specialities">
                  <div style={{ display:'flex',flexWrap:'wrap',gap:4,marginBottom:5 }}>
                    {ck.veg && <span className='dl-tag' style={{ background:'#f0fdf4',color:'#166534' }}>🥦 Veg</span>}
                    {ck.nonVeg && <span className='dl-tag' style={{ background:'#fff1f2',color:'#9f1239' }}>🍗 Non-Veg</span>}
                    {ck.southIndian && <span className='dl-tag' style={{ background:'#fff7ed',color:'#9a3412' }}>🌴 South Indian</span>}
                    {ck.northIndian && <span className='dl-tag' style={{ background:'#fef9c3',color:'#713f12' }}>🌾 North Indian</span>}
                    {ck.both && <span className='dl-tag' style={{ background:'#f5f3ff',color:'#4c1d95' }}>🍽 Both</span>}
                  </div>
                  {ck.specialDishes?.length>0 && <p style={{ fontSize:11.5,color:'#ea580c',fontWeight:600,margin:0 }}>Special: {ck.specialDishes.join(', ')}</p>}
                </SB>
              )}
              {specArr.some(s => ['House Maid','Living Maid'].includes(s)) && Object.values(dc).some(Boolean) && (
                <SB title="Cleaning Services">
                  <div style={{ display:'flex',flexWrap:'wrap',gap:4 }}>
                    {dc.bathroomCleaning && <span className='dl-tag' style={{ background:'#f0f9ff',color:'#0369a1' }}>🚿 Bathroom</span>}
                    {dc.clothesIroning && <span className='dl-tag' style={{ background:'#f5f3ff',color:'#5b21b6' }}>👔 Ironing</span>}
                    {dc.clothesWashingByHand && <span className='dl-tag' style={{ background:'#fdf2f8',color:'#9d174d' }}>🤲 Hand Wash</span>}
                    {dc.clothesWashByMachine && <span className='dl-tag' style={{ background:'#f5f3ff',color:'#5b21b6' }}>🫧 Machine</span>}
                    {dc.dusting && <span className='dl-tag' style={{ background:'#fef3c7',color:'#92400e' }}>🪟 Dusting</span>}
                    {dc.floorCleaning && <span className='dl-tag' style={{ background:'#f0fdf4',color:'#166534' }}>🧺 Floor</span>}
                    {dc.groceryShopping && <span className='dl-tag' style={{ background:'#fff7ed',color:'#9a3412' }}>🛒 Grocery</span>}
                    {dc.vacuumCleaning && <span className='dl-tag' style={{ background:'#eff6ff',color:'#1d4ed8' }}>🌀 Vacuum</span>}
                    {dc.utensilCleaning && <span className='dl-tag' style={{ background:'#fff7ed',color:'#9a3412' }}>🍳 Utensils</span>}
                  </div>
                </SB>
              )}
              {specArr.some(s => ['Babysitter','Newborn Baby Care'].includes(s)) && Object.entries(bs).some(([,v]) => v===true) && (
                <SB title="Baby Care">
                  <div style={{ display:'flex',flexWrap:'wrap',gap:4,marginBottom:5 }}>
                    {bs.babyBathing && <span className='dl-tag' style={{ background:'#fdf2f8',color:'#9d174d' }}>🛁 Bathing</span>}
                    {bs.babyMassage && <span className='dl-tag' style={{ background:'#fdf2f8',color:'#9d174d' }}>💆 Massage</span>}
                    {bs.changingDiaper && <span className='dl-tag' style={{ background:'#fff1f2',color:'#9f1239' }}>🩹 Diaper</span>}
                    {bs.feeding && <span className='dl-tag' style={{ background:'#fff7ed',color:'#9a3412' }}>🍼 Feeding</span>}
                    {bs.preparingBabyFood && <span className='dl-tag' style={{ background:'#f0fdf4',color:'#166534' }}>🍲 Baby Food</span>}
                    {bs.preparingBabyForSleep && <span className='dl-tag' style={{ background:'#f5f3ff',color:'#5b21b6' }}>😴 Sleep</span>}
                    {bs.prepareBabyForWalk && <span className='dl-tag' style={{ background:'#eff6ff',color:'#1d4ed8' }}>🚶 Walk</span>}
                    {bs.washingBabyClothes && <span className='dl-tag' style={{ background:'#fdf2f8',color:'#9d174d' }}>👕 Clothes</span>}
                    {bs.cleaningBabyUtensils && <span className='dl-tag' style={{ background:'#f0fdf4',color:'#166534' }}>🫙 Utensils</span>}
                    {bs.motherMassage && <span className='dl-tag' style={{ background:'#fdf2f8',color:'#9d174d' }}>💆‍♀️ Mother</span>}
                    {bs.japaCare && <span className='dl-tag' style={{ background:'#fef9c3',color:'#713f12' }}>🌸 Japa</span>}
                    {bs.canHandleTwins && <span className='dl-tag' style={{ background:'#f0fdf4',color:'#166534' }}>👶👶 Twins</span>}
                  </div>
                  {bs.youngestBabyAgeMonths!=null && <p style={{ fontSize:11.5,color:'#6b7280',fontWeight:600,margin:0 }}>Min age: <strong>{bs.youngestBabyAgeMonths} months</strong></p>}
                </SB>
              )}
            </div>
          </div>

          {item.about && <div style={{ marginBottom:14 }}><p className='dl-section-title'>About</p><p style={{ fontSize:13,color:'#4b5563',lineHeight:1.7,fontWeight:500,padding:'10px 12px',background:'#f9fafb',borderRadius:10,margin:0 }}>{item.about}</p></div>}

          {/* Availability toggle */}
          <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'11px 13px',background:'#f9fafb',borderRadius:11,border:'1.5px solid #f0f0f0',marginBottom:10 }}>
            <div>
              <p style={{ fontSize:13,fontWeight:700,color:'#111827',margin:0 }}>Availability</p>
              <p style={{ fontSize:11,color:'#9ca3af',margin:'1px 0 0' }}>Currently {item.available?'available':'unavailable'}</p>
            </div>
            <label className='dl-toggle'>
              <input type="checkbox" checked={item.available} onChange={() => onToggle(item._id)} />
              <div className='dl-toggle-track' /><div className='dl-toggle-thumb' />
            </label>
          </div>

          {/* Footer */}
          <div style={{ display:'flex',gap:8 }}>
            <button onClick={() => { onClose(); onEdit(item) }} style={{ flex:1,padding:'10px',borderRadius:9,border:'1.5px solid #e0e7ff',background:'#eef2ff',color:'#4f46e5',fontSize:13,fontWeight:700,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:5 }}>✏️ Edit</button>
            <button onClick={() => { onClose(); onDelete(item) }} style={{ flex:1,padding:'10px',borderRadius:9,border:'1.5px solid #fee2e2',background:'#fef2f2',color:'#dc2626',fontSize:13,fontWeight:700,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:5 }}>🗑️ Delete</button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Card ── */
const HelperCard = ({ item, idx, onToggle, onClick, onEdit, onDelete }) => {
  const specArr = toArray(item.speciality)
  const meta    = getPrimary(item.speciality)
  const bgMeta  = BG[item.backgroundCheck] || BG.Pending
  const ck = item.cookDetails || {}
  const dc = item.deepCleaningDetails || {}
  const bs = item.babySitterDetails || {}
  const skillTags = []
  if (specArr.includes('Cook')) { if(ck.veg) skillTags.push('🥦 Veg'); if(ck.nonVeg) skillTags.push('🍗 Non-Veg'); if(ck.southIndian) skillTags.push('🌴 S.Indian'); if(ck.northIndian) skillTags.push('🌾 N.Indian'); if(ck.specialDishes?.length) skillTags.push(`🍽 ${ck.specialDishes.length}`) }
  if (specArr.some(s => ['House Maid','Living Maid'].includes(s))) { if(dc.floorCleaning) skillTags.push('🧺'); if(dc.utensilCleaning) skillTags.push('🍳'); if(dc.clothesIroning) skillTags.push('👔'); if(dc.bathroomCleaning) skillTags.push('🚿'); if(dc.vacuumCleaning) skillTags.push('🌀') }
  if (specArr.some(s => ['Babysitter','Newborn Baby Care'].includes(s))) { if(bs.feeding) skillTags.push('🍼'); if(bs.babyMassage) skillTags.push('💆'); if(bs.japaCare) skillTags.push('🌸'); if(bs.canHandleTwins) skillTags.push('👶👶') }

  return (
    <div className='dl-card dl-card-anim' style={{ animationDelay:`${idx*.04}s`,cursor:'pointer' }} onClick={onClick}>
      {/* Edit/Delete — always visible on mobile (positioned top-right of image), hover on desktop */}
      <div className='dl-card-actions' onClick={e => e.stopPropagation()}>
        <button className='dl-action-btn dl-edit-btn' title="Edit" onClick={() => onEdit(item)}><svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>
        <button className='dl-action-btn dl-del-btn'  title="Delete" onClick={() => onDelete(item)}><svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>
      </div>

      <div className='dl-img-wrap'>
        <img className='dl-img' src={item.image} alt={item.name} loading="lazy" />
        <div className='dl-img-overlay' />
        <div className='dl-badge-img' style={{ top:8,right:8,background:item.available?'rgba(16,185,129,.9)':'rgba(239,68,68,.85)',color:'#fff' }}>
          <span style={{ width:4,height:4,borderRadius:'50%',background:'#fff',display:'inline-block' }} />{item.available?'Available':'Unavailable'}
        </div>
        {item.plan && item.plan!=='Free' && <div className='dl-badge-img' style={{ top:8,left:8,background:item.plan==='Premium'?'rgba(245,158,11,.9)':'rgba(99,102,241,.85)',color:'#fff' }}>{item.plan==='Premium'?'⭐':'🔵'} {item.plan}</div>}
        {item.isVerified && <div className='dl-badge-img' style={{ bottom:40,left:8,background:'rgba(255,255,255,.95)',color:'#1d4ed8' }}>✅ Verified</div>}
        <div className='dl-img-name'>
          <p className='dl-serif' style={{ color:'#fff',fontSize:14,fontWeight:800,textShadow:'0 1px 4px rgba(0,0,0,.5)',margin:0,lineHeight:1.2 }}>{item.name}</p>
          {item.degree && <p style={{ color:'rgba(255,255,255,.72)',fontSize:9.5,fontWeight:600,margin:'1px 0 0' }}>{item.degree}</p>}
        </div>
      </div>

      <div className='dl-body'>
        <div style={{ display:'flex',flexWrap:'wrap',gap:3,marginBottom:6 }}>
          {specArr.map(s => { const m=SPEC[s]||{icon:'👤',hex:'#6b7280',light:'#f9fafb',border:'#e5e7eb'}; return <span key={s} style={{ display:'inline-flex',alignItems:'center',gap:3,fontSize:9,fontWeight:800,padding:'2px 6px',borderRadius:99,background:m.light,color:m.hex,border:`1.5px solid ${m.border}` }}>{m.icon} {s}</span> })}
        </div>
        <div style={{ display:'flex',justifyContent:'flex-end',marginBottom:6 }}>
          <span style={{ fontSize:9,fontWeight:700,padding:'2px 6px',borderRadius:99,background:bgMeta.bg,color:bgMeta.color,border:`1px solid ${bgMeta.border}` }}>{bgMeta.icon} {item.backgroundCheck||'Pending'}</span>
        </div>

        {/* ✅ Stats: Religion shown, Rating REMOVED */}
        <div style={{ display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:4,marginBottom:6 }}>
          {[
            { l:'Experience', v:item.experience||'—' },
            { l:'Phone',      v:item.phone||'—' },
            { l:'Gender',     v:item.gender||'—' },
            { l:'Religion',   v:item.religion?`${religionIcon(item.religion)} ${item.religion}`:'—' },
          ].map(s => (
            <div key={s.l} style={{ textAlign:'center',background:'#f9fafb',borderRadius:6,padding:'4px 2px' }}>
              <p style={{ fontSize:9,fontWeight:800,color:'#111827',margin:0,lineHeight:1.2,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{s.v}</p>
              <p style={{ fontSize:7.5,color:'#9ca3af',fontWeight:600,margin:'1px 0 0' }}>{s.l}</p>
            </div>
          ))}
        </div>

        {skillTags.length > 0 && (
          <div style={{ display:'flex',flexWrap:'wrap',gap:3,marginBottom:6 }}>
            {skillTags.slice(0,4).map((t,i) => <span key={i} className='dl-tag' style={{ background:meta.light,color:meta.hex,fontSize:9 }}>{t}</span>)}
            {skillTags.length > 4 && <span className='dl-tag' style={{ fontSize:9,background:'#f3f4f6',color:'#6b7280' }}>+{skillTags.length-4}</span>}
          </div>
        )}

        {item.serviceAreas?.length > 0 && (
          <p style={{ fontSize:9.5,color:'#0d9488',fontWeight:600,margin:'0 0 6px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>
            📍 {item.serviceAreas.slice(0,2).map(a => { const p=AREA_PINCODES[a]; return p?`${a}(${p})`:a }).join(', ')}{item.serviceAreas.length>2?` +${item.serviceAreas.length-2}`:''}
          </p>
        )}

        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',paddingTop:7,borderTop:'1px solid #f3f4f6' }} onClick={e => e.stopPropagation()}>
          <span style={{ fontSize:10.5,fontWeight:600,color:'#6b7280' }}>Availability</span>
          <label className='dl-toggle'>
            <input type="checkbox" checked={item.available} onChange={() => onToggle(item._id)} />
            <div className='dl-toggle-track' /><div className='dl-toggle-thumb' />
          </label>
        </div>
      </div>
    </div>
  )
}

/* ── Main ── */
const DoctorsList = () => {
  const { doctors, changeAvailability, aToken, getAllDoctors } = useContext(AdminContext)
  const { backendUrl } = useContext(AppContext)

  const [search,       setSearch]       = useState('')
  const [spec,         setSpec]         = useState('All')
  const [bgFilter,     setBgFilter]     = useState('All')
  const [genderFilter, setGenderFilter] = useState('All')
  const [availFilter,  setAvailFilter]  = useState('All')
  const [page,         setPage]         = useState(1)
  const [selected,     setSelected]     = useState(null)
  const [editing,      setEditing]      = useState(null)
  const [delTarget,    setDelTarget]    = useState(null)
  const [delLoading,   setDelLoading]   = useState(false)
  const [showFilters,  setShowFilters]  = useState(false)

  useEffect(() => { if (aToken) getAllDoctors() }, [aToken])
  useEffect(() => { setPage(1) }, [search, spec, bgFilter, genderFilter, availFilter])

  const filtered = (doctors || []).filter(doc => {
    const arr = toArray(doc.speciality)
    const matchSearch = doc.name.toLowerCase().includes(search.toLowerCase()) || arr.join(' ').toLowerCase().includes(search.toLowerCase()) || (doc.phone||'').includes(search) || (doc.serviceAreas||[]).some(a => a.toLowerCase().includes(search.toLowerCase())) || (doc.email||'').toLowerCase().includes(search.toLowerCase())
    const matchSpec   = spec==='All' || arr.includes(spec)
    const matchBg     = bgFilter==='All' || (doc.backgroundCheck||'Pending')===bgFilter
    const matchGender = genderFilter==='All' || (doc.gender||'')===genderFilter
    const matchAvail  = availFilter==='All' || (availFilter==='Available' ? doc.available : !doc.available)
    return matchSearch && matchSpec && matchBg && matchGender && matchAvail
  })

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1
  const paginated  = filtered.slice((page-1)*ITEMS_PER_PAGE, page*ITEMS_PER_PAGE)

  const getPages = () => {
    let s=Math.max(1,page-1), e=Math.min(totalPages,s+3)
    if(e-s<3) s=Math.max(1,e-3)
    return Array.from({length:e-s+1},(_,i)=>s+i)
  }

  const closeModal = useCallback(() => setSelected(null), [])
  const handleToggle = (id) => { changeAvailability(id); if(selected?._id===id) setSelected(p => ({...p,available:!p.available})) }
  const handleDeleteConfirm = async () => {
    if (!delTarget) return
    try {
      setDelLoading(true)
      const { data } = await axios.delete(`${backendUrl}/api/admin/delete-doctor/${delTarget._id}`, { headers:{ aToken } })
      if (data.success) { toast.success(data.message); getAllDoctors(); setDelTarget(null) }
      else toast.error(data.message)
    } catch(err) { toast.error(err.message) }
    finally { setDelLoading(false) }
  }

  const activeFilters = [bgFilter, genderFilter, availFilter].filter(f => f!=='All').length

  if (editing) return <EditDoctor doctor={editing} onSuccess={() => { getAllDoctors(); setEditing(null) }} onCancel={() => setEditing(null)} />

  return (
    <div className='dl-root' style={{ minHeight:'100vh',background:'#f8fafc',padding:'14px 10px 40px' }}>
      <style>{STYLES}</style>

      {selected  && <HelperModal item={selected} onClose={closeModal} onToggle={handleToggle} onEdit={d => setEditing(d)} onDelete={d => setDelTarget(d)} />}
      {delTarget && <DeleteConfirmModal doctor={delTarget} onConfirm={handleDeleteConfirm} onCancel={() => setDelTarget(null)} loading={delLoading} />}

      {/* Header */}
      <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:14 }}>
        <div style={{ width:4,height:26,background:'#3b82f6',borderRadius:99,flexShrink:0 }} />
        <div style={{ flex:1,minWidth:0 }}>
          <h1 className='dl-serif' style={{ fontSize:17,fontWeight:800,color:'#111827',margin:0 }}>All Helpers</h1>
          <p style={{ fontSize:10.5,color:'#9ca3af',fontWeight:500,margin:'1px 0 0' }}>{filtered.length} helper{filtered.length!==1?'s':''} · page {page}/{totalPages}</p>
        </div>
      </div>

      {/* Search + filters */}
      <div style={{ background:'#fff',borderRadius:12,border:'1.5px solid #f0f0f0',boxShadow:'0 1px 4px rgba(0,0,0,.05)',padding:'11px 12px',marginBottom:14 }}>

        {/* Search */}
        <div style={{ position:'relative',marginBottom:9 }}>
          <svg style={{ position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'#9ca3af' }} width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <input className='dl-search' value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone, area…" />
          {search && <button onClick={() => setSearch('')} style={{ position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#9ca3af',padding:0,display:'flex' }}><svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>}
        </div>

        {/* Speciality pills — scroll on mobile */}
        <div className='dl-scroll-x' style={{ marginBottom:8 }}>
          {SPECIALITIES.map(s => {
            const m=SPEC[s]; const active=spec===s
            return <button key={s} className='dl-pill' onClick={() => setSpec(s)} style={active?{background:m?.hex??'#3b82f6',borderColor:m?.hex??'#3b82f6',color:'#fff',boxShadow:`0 3px 10px ${m?.hex??'#3b82f6'}44`}:{background:'#f9fafb',borderColor:'#e5e7eb',color:'#6b7280'}}>{m?.icon && <span>{m.icon}</span>}{s==='All'?'🏠 All':s}</button>
          })}
        </div>

        {/* Toggle more filters */}
        <button onClick={() => setShowFilters(p=>!p)} style={{ display:'flex',alignItems:'center',gap:5,background:'none',border:'none',cursor:'pointer',fontSize:11,fontWeight:700,color:'#6b7280',padding:'1px 0',marginBottom:showFilters?8:0 }}>
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M6 10h12M9 16h6"/></svg>
          {showFilters ? 'Hide Filters' : 'More Filters'}
          {activeFilters > 0 && <span style={{ background:'#3b82f6',color:'#fff',borderRadius:99,fontSize:9,fontWeight:800,padding:'1px 5px' }}>{activeFilters}</span>}
        </button>

        {showFilters && (
          <div style={{ display:'flex',flexDirection:'column',gap:8,paddingTop:4 }}>
            {[
              { title:'Availability', opts:['All','Available','Unavailable'], val:availFilter, set:setAvailFilter, activeColor:'#10b981',
                label: f => f==='Available'?'🟢 Available':f==='Unavailable'?'🔴 Unavailable':'All' },
              { title:'Background Check', opts:['All','Cleared','Pending','Failed'], val:bgFilter, set:setBgFilter,
                activeColor: f => f==='Cleared'?'#059669':f==='Failed'?'#dc2626':'#d97706',
                label: f => f==='Cleared'?'✅ Cleared':f==='Failed'?'❌ Failed':f==='Pending'?'⏳ Pending':'All' },
              { title:'Gender', opts:['All','Male','Female','Other'], val:genderFilter, set:setGenderFilter, activeColor:'#8b5cf6',
                label: f => f==='Male'?'👨 Male':f==='Female'?'👩 Female':f==='Other'?'🧑 Other':'All' },
            ].map(({ title, opts, val, set, activeColor, label }) => (
              <div key={title}>
                <p style={{ fontSize:9.5,fontWeight:700,color:'#9ca3af',textTransform:'uppercase',letterSpacing:'.05em',margin:'0 0 4px' }}>{title}</p>
                <div className='dl-scroll-x'>
                  {opts.map(f => {
                    const ac = typeof activeColor === 'function' ? activeColor(f) : activeColor
                    return <button key={f} onClick={() => set(f)} className='dl-pill' style={val===f?{background:ac,borderColor:ac,color:'#fff'}:{background:'#f9fafb',borderColor:'#e5e7eb',color:'#6b7280'}}>{label(f)}</button>
                  })}
                </div>
              </div>
            ))}
            {activeFilters > 0 && (
              <button onClick={() => { setBgFilter('All'); setGenderFilter('All'); setAvailFilter('All') }} style={{ alignSelf:'flex-start',padding:'4px 10px',borderRadius:99,border:'1.5px solid #fca5a5',background:'#fee2e2',color:'#dc2626',fontSize:10.5,fontWeight:700,cursor:'pointer' }}>
                ✕ Clear ({activeFilters})
              </button>
            )}
          </div>
        )}
      </div>

      {/* Cards */}
      {paginated.length === 0 ? (
        <div style={{ display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'50px 20px',gap:10,textAlign:'center' }}>
          <span style={{ fontSize:40 }}>🔍</span>
          <p className='dl-serif' style={{ fontSize:16,fontWeight:800,color:'#374151',margin:0 }}>No helpers found</p>
          <p style={{ fontSize:12,color:'#9ca3af',margin:0 }}>Try adjusting your search or filters</p>
          <button onClick={() => { setSearch('');setSpec('All');setBgFilter('All');setGenderFilter('All');setAvailFilter('All') }} style={{ marginTop:8,padding:'8px 16px',borderRadius:9,border:'none',background:'#3b82f6',color:'#fff',fontSize:12,fontWeight:700,cursor:'pointer' }}>Clear All</button>
        </div>
      ) : (
        <div className='dl-grid'>
          {paginated.map((item,i) => <HelperCard key={item._id} item={item} idx={i} onToggle={handleToggle} onClick={() => setSelected(item)} onEdit={d => setEditing(d)} onDelete={d => setDelTarget(d)} />)}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display:'flex',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:8,marginTop:16,background:'#fff',borderRadius:11,border:'1.5px solid #f0f0f0',padding:'9px 12px',boxShadow:'0 1px 4px rgba(0,0,0,.05)' }}>
          <p style={{ fontSize:11,color:'#9ca3af',fontWeight:500,margin:0 }}>
            <strong style={{ color:'#374151' }}>{(page-1)*ITEMS_PER_PAGE+1}</strong>–<strong style={{ color:'#374151' }}>{Math.min(page*ITEMS_PER_PAGE,filtered.length)}</strong> of <strong style={{ color:'#374151' }}>{filtered.length}</strong>
          </p>
          <div style={{ display:'flex',alignItems:'center',gap:3 }}>
            <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid #e5e7eb',background:'#fff',cursor:page===1?'not-allowed':'pointer',display:'flex',alignItems:'center',justifyContent:'center',opacity:page===1?.35:1 }}>
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#6b7280" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
            </button>
            {getPages().map(p => (
              <button key={p} onClick={() => setPage(p)} style={{ width:28,height:28,borderRadius:7,cursor:'pointer',fontSize:12,fontWeight:700,background:p===page?'#3b82f6':'#fff',color:p===page?'#fff':'#6b7280',border:`1.5px solid ${p===page?'#3b82f6':'#e5e7eb'}`,boxShadow:p===page?'0 3px 8px rgba(59,130,246,.3)':'none' }}>{p}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages} style={{ width:28,height:28,borderRadius:7,border:'1.5px solid #e5e7eb',background:'#fff',cursor:page===totalPages?'not-allowed':'pointer',display:'flex',alignItems:'center',justifyContent:'center',opacity:page===totalPages?.35:1 }}>
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="#6b7280" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DoctorsList