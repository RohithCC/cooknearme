import React, { useContext, useEffect, useState, useMemo } from 'react'
import { AppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { useSearch } from '../context/SearchContext'
 
/* ─── Constants ──────────────────────────────────────────────────────────── */
const SPECIALITY_META = {
  'Cook':                { icon:'🍳', color:'bg-orange-50 text-orange-600 border-orange-200', accent:'#ea580c' },
  'House Maid':          { icon:'🧹', color:'bg-purple-50 text-purple-600 border-purple-200', accent:'#7c3aed' },
  'Babysitter':          { icon:'🍼', color:'bg-pink-50 text-pink-600 border-pink-200',       accent:'#db2777' },
  'Living Maid':         { icon:'🛏️', color:'bg-sky-50 text-sky-600 border-sky-200',          accent:'#0284c7' },
  'Senior Citizen Care': { icon:'🤝', color:'bg-green-50 text-green-600 border-green-200',    accent:'#059669' },
  'Pet Care':            { icon:'🐾', color:'bg-amber-50 text-amber-600 border-amber-200',    accent:'#d97706' },
  'Patient Caretaker':   { icon:'🏥', color:'bg-red-50 text-red-600 border-red-200',          accent:'#dc2626' },
  'Newborn Baby Care':   { icon:'👶', color:'bg-violet-50 text-violet-600 border-violet-200', accent:'#7c3aed' },
}
 
const BG_META = {
  'Cleared': { label:'✅ BG Verified', color:'text-green-700 bg-green-50 border-green-200' },
  'Pending': { label:'⏳ BG Pending',  color:'text-amber-700 bg-amber-50 border-amber-200' },
  'Failed':  { label:'❌ Not Cleared', color:'text-red-600 bg-red-50 border-red-200'        },
}
const PLAN_META = {
  'Premium': { label:'⭐ Premium', color:'bg-yellow-50 text-yellow-700 border-yellow-200' },
  'Basic':   { label:'🔵 Basic',   color:'bg-blue-50 text-blue-700 border-blue-200'       },
  'Free':    { label:'Free',       color:'bg-gray-100 text-gray-500 border-gray-200'      },
}
 
const SERVICES = [
  'All','Cook','House Maid','Babysitter','Living Maid',
  'Senior Citizen Care','Pet Care','Patient Caretaker','Newborn Baby Care',
]
const GENDERS     = ['All','Female','Male','Other']
const EXPERIENCES = ['All','1 Year','2 Year','3 Year','4 Year','5 Year','6 Year','7 Year','8 Year','9 Year','10 Year']
const CUISINES    = ['All','South Indian','North Indian','Both']
const LANGUAGES   = ['All','Kannada','Hindi','English','Tamil','Telugu','Malayalam','Marathi','Tulu']
 
const SORT_OPTIONS = [
  { value:'default',     label:'Default'           },
  { value:'fees_asc',    label:'Price: Low → High'  },
  { value:'fees_desc',   label:'Price: High → Low'  },
  { value:'rating_desc', label:'Top Rated'           },
  { value:'exp_desc',    label:'Most Experienced'    },
]
const ITEMS_PER_PAGE = 6
 
/* ─── CSS ────────────────────────────────────────────────────────────────── */
const STYLES = `
.doc-root * { font-family: 'Nunito', sans-serif; box-sizing: border-box; }
 
@keyframes noticeIn { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
.search-notice { animation: noticeIn .35s cubic-bezier(.22,1,.36,1); }
 
@keyframes noResultIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
.no-result-box { animation: noResultIn .4s cubic-bezier(.22,1,.36,1); }
 
.doc-card { transition: transform .28s cubic-bezier(.22,1,.36,1), box-shadow .28s ease; }
.doc-card:hover { transform: translateY(-4px); box-shadow: 0 20px 48px rgba(0,0,0,.10), 0 4px 16px rgba(0,0,0,.06); }
 
.book-btn { background: linear-gradient(135deg, #f97316 0%, #ef4444 100%); transition: all .22s ease; }
.book-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(249,115,22,.35); }
.book-btn:active { transform: scale(.97); }
 
.doc-sel {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%236b7280'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 10px center;
  cursor: pointer; transition: all .2s;
}
.doc-sel:focus { outline: none; border-color: #f97316; box-shadow: 0 0 0 3px rgba(249,115,22,.12); }
.doc-sel:hover { border-color: #f97316; }
 
.page-btn { transition: all .18s; }
.page-btn:hover:not(:disabled):not(.page-active) { background: #fff7ed; color: #c2410c; }
.page-active { background: linear-gradient(135deg, #f97316, #ef4444); color: #fff; box-shadow: 0 3px 10px rgba(249,115,22,.3); }
 
@keyframes cardIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
.card-enter { animation: cardIn .38s cubic-bezier(.22,1,.36,1) both; }
 
@keyframes drawerIn { from{transform:translateX(100%)} to{transform:translateX(0)} }
.filter-drawer { animation: drawerIn .28s cubic-bezier(.22,1,.36,1); }
 
@keyframes docspin { from{transform:rotate(0)} to{transform:rotate(360deg)} }
.doc-spin { animation: docspin .8s linear infinite; }
 
/* Diet toggle pills */
.diet-pill {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 6px 14px; border-radius: 99px;
  font-size: 12px; font-weight: 800;
  border: 2px solid; cursor: pointer;
  transition: all .18s cubic-bezier(.22,1,.36,1);
  user-select: none;
}
.diet-pill:hover { transform: translateY(-1px); }
`;
 
/* ─── Stars ──────────────────────────────────────────────────────────────── */
const Stars = ({ rating = 0, reviews = 0 }) => (
  <div className="flex items-center gap-1">
    {[1,2,3,4,5].map(s => (
      <svg key={s} className={`w-3.5 h-3.5 ${s<=Math.round(rating)?'text-yellow-400':'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
      </svg>
    ))}
    <span className="text-xs text-gray-400 ml-0.5">{rating>0?rating.toFixed(1):'—'} ({reviews})</span>
  </div>
)
 
/* ─── Filter Select ──────────────────────────────────────────────────────── */
const FilterSelect = ({ label, icon, value, onChange, options }) => (
  <div>
    <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">{icon} {label}</label>
    <select value={value} onChange={e=>onChange(e.target.value)}
      className="doc-sel w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-white">
      {options.map(o => (
        <option key={typeof o==='string'?o:o.value} value={typeof o==='string'?(o==='All'?'':o):o.value}>
          {typeof o==='string'?o:o.label}
        </option>
      ))}
    </select>
  </div>
)
 
/* ─── MAIN DOCTORS COMPONENT ────────────────────────────────────────────── */
const Doctors = () => {
  const navigate    = useNavigate()
  const { doctors } = useContext(AppContext)
 
  const { searchResults, searchMeta, searching, searchError, clearSearch } = useSearch()
 
  /* ── Filter state ── */
  const [search,           setSearch]           = useState('')
  const [service,          setService]          = useState('')
  const [gender,           setGender]           = useState('')
  const [experience,       setExperience]       = useState('')
  const [serviceArea,      setServiceArea]      = useState('')
  const [sortBy,           setSortBy]           = useState('default')
  const [currentPage,      setCurrentPage]      = useState(1)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
 
  // ── NEW cook-specific filters ──
  const [vegOnly,       setVegOnly]       = useState(false)   // cookDetails.veg
  const [nonVegOnly,    setNonVegOnly]    = useState(false)   // cookDetails.nonVeg
  const [cuisine,       setCuisine]       = useState('')      // 'South Indian' | 'North Indian' | 'Both' | ''
  const [language,      setLanguage]      = useState('')      // match inside item.languages[]
 
  const baseList = searchResults !== null ? searchResults : (doctors || [])
 
  /* ── Apply all filters ── */
  const filtered = useMemo(() => {
    let data = [...baseList]
 
    if (search)      data = data.filter(d =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.about?.toLowerCase().includes(search.toLowerCase())
    )
    if (service)     data = data.filter(d => d.speciality === service)
    if (gender)      data = data.filter(d => d.gender === gender)
    if (experience)  data = data.filter(d => d.experience === experience)
    if (serviceArea) data = data.filter(d =>
      (d.serviceAreas||[]).some(a => a.toLowerCase().includes(serviceArea.toLowerCase())) ||
      d.address?.line1?.toLowerCase().includes(serviceArea.toLowerCase()) ||
      d.address?.line2?.toLowerCase().includes(serviceArea.toLowerCase())
    )
    if (language)    data = data.filter(d =>
      (d.languages||[]).some(l => l.toLowerCase().includes(language.toLowerCase()))
    )
 
    // ── Cook-specific filters (only apply when service = Cook or not filtered by service) ──
    if (vegOnly)     data = data.filter(d => d.cookDetails?.veg === true)
    if (nonVegOnly)  data = data.filter(d => d.cookDetails?.nonVeg === true)
    if (cuisine) {
      if (cuisine === 'South Indian') data = data.filter(d => d.cookDetails?.southIndian === true)
      if (cuisine === 'North Indian') data = data.filter(d => d.cookDetails?.northIndian === true)
      if (cuisine === 'Both')         data = data.filter(d => d.cookDetails?.both === true)
    }
 
    if (sortBy==='fees_asc')    data.sort((a,b)=>a.fees-b.fees)
    if (sortBy==='fees_desc')   data.sort((a,b)=>b.fees-a.fees)
    if (sortBy==='rating_desc') data.sort((a,b)=>(b.rating||0)-(a.rating||0))
    if (sortBy==='exp_desc')    data.sort((a,b)=>parseInt(b.experience)-parseInt(a.experience))
 
    return data
  }, [baseList, search, service, gender, experience, serviceArea, language, vegOnly, nonVegOnly, cuisine, sortBy])
 
  useEffect(() => setCurrentPage(1), [filtered.length])
 
  const totalPages   = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const currentItems = filtered.slice((currentPage-1)*ITEMS_PER_PAGE, currentPage*ITEMS_PER_PAGE)
 
  const resetSidebarFilters = () => {
    setSearch(''); setService(''); setGender(''); setExperience('')
    setServiceArea(''); setSortBy('default')
    setVegOnly(false); setNonVegOnly(false); setCuisine(''); setLanguage('')
  }
  const resetAll = () => { resetSidebarFilters(); clearSearch(); }
 
  const activeFilterCount = [service, gender, experience, serviceArea, language, cuisine]
    .filter(Boolean).length + (vegOnly?1:0) + (nonVegOnly?1:0)
 
  const isSearchActive = searchResults !== null
  const isSearchEmpty  = isSearchActive && filtered.length === 0
  const isDefaultEmpty = !isSearchActive && filtered.length === 0
 
  /* ── Filter Panel ── */
  const FilterPanel = () => (
    <div className="space-y-5">
 
      {/* Service Type */}
      <FilterSelect label="Service Type" icon="🏠" value={service} onChange={setService}
        options={SERVICES.map(s=>({
          value: s==='All'?'':s,
          label: s==='All'?'All Services':`${SPECIALITY_META[s]?.icon||''} ${s}`
        }))}
      />
 
      {/* Gender */}
      <FilterSelect label="Gender" icon="👤" value={gender} onChange={setGender} options={GENDERS}/>
 
      {/* Experience */}
      <FilterSelect label="Experience" icon="⏱" value={experience} onChange={setExperience} options={EXPERIENCES}/>
 
      {/* Language */}
      <FilterSelect label="Language" icon="🗣️" value={language} onChange={setLanguage} options={LANGUAGES}/>
 
      {/* Service Area */}
      <div>
        <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">📍 Service Area</label>
        <input type="text" value={serviceArea} onChange={e=>setServiceArea(e.target.value)}
          placeholder="e.g. Koramangala"
          className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 hover:bg-white focus:outline-none focus:border-orange-400 transition-all"/>
      </div>
 
      {/* ── Cook-specific filters ── */}
      <div className="rounded-2xl border-2 border-orange-100 bg-orange-50/40 p-4 space-y-4">
        <p className="text-xs font-black text-orange-600 uppercase tracking-widest flex items-center gap-1.5">
          🍳 Cook Filters
        </p>
 
        {/* Veg / Non-Veg toggle pills */}
        <div>
          <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Diet Type</p>
          <div className="flex gap-2 flex-wrap">
            {/* Veg */}
            <button
              type="button"
              onClick={() => setVegOnly(p => !p)}
              className="diet-pill"
              style={vegOnly
                ? { background:'#f0fdf4', borderColor:'#22c55e', color:'#16a34a' }
                : { background:'#fff', borderColor:'#e5e7eb', color:'#6b7280' }
              }
            >
              🥦 Vegetarian
              {vegOnly && (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
              )}
            </button>
            {/* Non-Veg */}
            <button
              type="button"
              onClick={() => setNonVegOnly(p => !p)}
              className="diet-pill"
              style={nonVegOnly
                ? { background:'#fff7ed', borderColor:'#f97316', color:'#ea580c' }
                : { background:'#fff', borderColor:'#e5e7eb', color:'#6b7280' }
              }
            >
              🍗 Non-Veg
              {nonVegOnly && (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
              )}
            </button>
          </div>
        </div>
 
        {/* Cuisine */}
        <div>
          <p className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">Cuisine</p>
          <div className="flex flex-wrap gap-2">
            {CUISINES.filter(c=>c!=='All').map(c => {
              const isActive = cuisine === c
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCuisine(isActive ? '' : c)}
                  className="diet-pill"
                  style={isActive
                    ? { background:'#fff7ed', borderColor:'#f97316', color:'#ea580c' }
                    : { background:'#fff', borderColor:'#e5e7eb', color:'#6b7280' }
                  }
                >
                  {c === 'South Indian' ? '🌴' : c === 'North Indian' ? '🌾' : '🍽️'} {c}
                  {isActive && (
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                    </svg>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
 
      {/* Reset */}
      <button onClick={resetAll}
        className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-red-50 hover:text-red-500 text-gray-600 text-sm font-bold py-2.5 rounded-2xl transition-all">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
        </svg>
        Reset All {activeFilterCount > 0 && `(${activeFilterCount})`}
      </button>
    </div>
  )
 
  return (
    <div className="doc-root min-h-screen" id="doctors-section" style={{ background:'linear-gradient(180deg,#f8faff 0%,#fff 100%)' }}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap"/>
      <style>{STYLES}</style>
 
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
 
        {/* Page header */}
        <div className="mb-5 flex items-end justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900">Find Home Helpers</h1>
            <p className="text-gray-400 text-sm mt-1 font-semibold">
              {isSearchActive
                ? `Search results · ${searchMeta?.speciality !== 'All Services' ? searchMeta?.speciality + ' · ' : ''}${searchMeta?.area}`
                : 'Browse verified cooks, maids, babysitters & more near you'}
            </p>
          </div>
          {isSearchActive && (
            <button onClick={resetAll}
              className="flex items-center gap-1.5 text-xs font-black text-orange-700 bg-orange-50 border border-orange-200 px-3 py-2 rounded-xl hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
              Show All Helpers
            </button>
          )}
        </div>
 
        {/* Search active notice */}
        {isSearchActive && !searchError && (
          <div className="search-notice mb-4 flex items-center gap-3 px-4 py-3 rounded-2xl flex-wrap"
            style={{ background:'linear-gradient(135deg,#fff7ed,#fffbeb)', border:'1.5px solid #fed7aa' }}>
            <span className="text-xl flex-shrink-0">🔍</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-black text-gray-900">
                <span style={{ color:'#f97316' }}>{searchMeta?.count ?? 0}</span> helper{(searchMeta?.count??0)!==1?'s':''} found
                {searchMeta?.speciality !== 'All Services' && <> · <span style={{ color:'#f97316' }}>{searchMeta?.speciality}</span></>}
                {' '}in <span style={{ color:'#c2410c' }}>{searchMeta?.area}</span>
              </p>
              <p className="text-xs text-gray-500 font-semibold">
                {filtered.length > 0
                  ? 'Filters applied · showing ' + filtered.length + ' result' + (filtered.length !== 1 ? 's' : '')
                  : 'No helpers matched — try adjusting filters or clear search'}
              </p>
            </div>
            <button onClick={resetAll}
              className="text-xs font-bold text-orange-600 hover:text-red-600 underline underline-offset-2 flex-shrink-0">
              ✕ Clear & show all
            </button>
          </div>
        )}
 
        {/* API error */}
        {searchError && (
          <div className="mb-4 flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background:'#fef2f2', border:'1.5px solid #fca5a5' }}>
            <span className="text-xl flex-shrink-0">⚠️</span>
            <p className="text-sm font-bold text-red-700 flex-1">{searchError}</p>
            <button onClick={resetAll} className="text-xs font-bold text-red-600 underline flex-shrink-0">Clear</button>
          </div>
        )}
 
        {/* Search bar + sort + mobile filter btn */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 sm:px-5 py-3.5 mb-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input type="text" value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Search by name or keyword…"
              className="w-full pl-9 pr-9 py-2.5 text-sm border-2 border-gray-200 rounded-xl bg-gray-50 hover:bg-white focus:outline-none focus:border-orange-400 transition-all"/>
            {search && (
              <button onClick={()=>setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            )}
          </div>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
            className="doc-sel sm:w-52 border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 hover:bg-white">
            {SORT_OPTIONS.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button onClick={()=>setMobileFilterOpen(!mobileFilterOpen)}
            className="lg:hidden flex items-center justify-center gap-2 border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-700 transition-all relative">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/></svg>
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-black text-white"
                style={{ background:'linear-gradient(135deg,#f97316,#ef4444)' }}>{activeFilterCount}</span>
            )}
          </button>
        </div>
 
        <div className="flex flex-col lg:flex-row gap-5">
 
          {/* Desktop sidebar */}
          <aside className="hidden lg:block lg:w-72 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-black text-gray-900 flex items-center gap-2">
                  <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/></svg>
                  Filters
                </h2>
                {activeFilterCount > 0 && (
                  <span className="text-xs font-black px-2.5 py-1 rounded-full" style={{ background:'#fff7ed', color:'#c2410c', border:'1px solid #fed7aa' }}>
                    {activeFilterCount} active
                  </span>
                )}
              </div>
              <FilterPanel/>
            </div>
          </aside>
 
          {/* Mobile drawer */}
          {mobileFilterOpen && (
            <div className="lg:hidden fixed inset-0 z-50 flex">
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={()=>setMobileFilterOpen(false)}/>
              <div className="filter-drawer relative ml-auto w-80 max-w-full h-full bg-white shadow-2xl p-5 overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-black text-gray-900">Filters</h2>
                  <button onClick={()=>setMobileFilterOpen(false)} className="w-9 h-9 flex items-center justify-center rounded-2xl bg-gray-100 hover:bg-red-50 transition-colors">
                    <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>
                </div>
                <FilterPanel/>
              </div>
            </div>
          )}
 
          {/* Results */}
          <div className="flex-1 min-w-0">
 
            {/* Result count row */}
            {!searching && (
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm text-gray-500 font-semibold">
                    <span className="font-black text-gray-900">{filtered.length}</span> helper{filtered.length!==1?'s':''} found
                  </p>
                  {isSearchActive && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
                      style={{ background:'#fff7ed', color:'#c2410c', border:'1px solid #fed7aa' }}>
                      🔍 {searchMeta?.area}{searchMeta?.speciality !== 'All Services' ? ' · ' + searchMeta?.speciality : ''}
                    </span>
                  )}
                  {/* Active cook filter chips */}
                  {vegOnly    && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">🥦 Veg</span>}
                  {nonVegOnly && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">🍗 Non-Veg</span>}
                  {cuisine    && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">🍽️ {cuisine}</span>}
                  {language   && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">🗣️ {language}</span>}
                </div>
                {(activeFilterCount > 0 || isSearchActive) && (
                  <button onClick={resetAll} className="text-xs font-bold text-red-400 hover:text-red-600 transition-colors">Clear all</button>
                )}
              </div>
            )}
 
            {/* STATE 1: LOADING */}
            {searching && (
              <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border border-gray-100">
                <div className="relative mb-5">
                  <div className="w-16 h-16 border-4 border-orange-100 border-t-orange-500 rounded-full doc-spin"/>
                  <span className="absolute inset-0 flex items-center justify-center text-2xl">🏠</span>
                </div>
                <p className="text-base font-black text-gray-700">Searching helpers near you…</p>
                <p className="text-sm text-gray-400 font-semibold mt-1">
                  {searchMeta?.area ? `Looking in ${searchMeta.area}` : 'Please wait'}
                </p>
              </div>
            )}
 
            {/* STATE 2: SEARCH DONE — NO RESULTS */}
            {!searching && isSearchEmpty && (
              <div className="no-result-box flex flex-col items-center justify-center py-16 px-6 bg-white rounded-2xl border-2 text-center"
                style={{ borderColor:'#fed7aa', background:'linear-gradient(135deg,#fffbeb,#fff)' }}>
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
                  style={{ background:'linear-gradient(135deg,#fff7ed,#fef3c7)' }}>
                  <span className="text-4xl">🔍</span>
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-1">No Search Results Found</h3>
                <p className="text-sm font-semibold text-gray-500 mb-1">
                  No helpers found for{' '}
                  {searchMeta?.speciality && searchMeta.speciality !== 'All Services'
                    ? <><span className="font-black" style={{ color:'#f97316' }}>{searchMeta.speciality}</span> in </>
                    : 'any service in '
                  }
                  <span className="font-black text-gray-800">{searchMeta?.area || 'this area'}</span>
                </p>
                <p className="text-xs text-gray-400 font-semibold mb-6">
                  Try a nearby area, choose a different service, or browse all helpers
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <button onClick={resetAll}
                    className="flex items-center gap-2 text-sm font-black text-white px-6 py-2.5 rounded-xl hover:opacity-90 transition-all"
                    style={{ background:'linear-gradient(135deg,#f97316,#ef4444)' }}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                    Show All Helpers
                  </button>
                  {activeFilterCount > 0 && (
                    <button onClick={resetSidebarFilters}
                      className="flex items-center gap-2 text-sm font-black text-orange-700 bg-orange-50 border-2 border-orange-200 px-6 py-2.5 rounded-xl hover:bg-orange-100 transition-all">
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>
            )}
 
            {/* STATE 3: NO SEARCH — DEFAULT EMPTY */}
            {!searching && isDefaultEmpty && (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 text-center px-6">
                <span className="text-5xl mb-3">👥</span>
                <p className="text-base font-black text-gray-600">No helpers available right now</p>
                <p className="text-sm mt-1 font-semibold text-gray-400">Try resetting filters or check back later</p>
                {activeFilterCount > 0 && (
                  <button onClick={resetSidebarFilters}
                    className="mt-4 text-sm font-black text-white px-6 py-2.5 rounded-xl hover:opacity-90 transition-all"
                    style={{ background:'linear-gradient(135deg,#f97316,#ef4444)' }}>
                    Reset Filters
                  </button>
                )}
              </div>
            )}
 
            {/* RESULT CARDS */}
            {!searching && currentItems.length > 0 && (
              <div className="flex flex-col gap-4">
                {currentItems.map((item, index) => {
                  const meta   = SPECIALITY_META[item.speciality] || { icon:'👤', color:'bg-gray-50 text-gray-600 border-gray-200', accent:'#6b7280' }
                  const bgMeta = BG_META[item.backgroundCheck]    || BG_META['Pending']
                  const plMeta = PLAN_META[item.plan]             || PLAN_META['Free']
                  const age    = item.dob ? Math.floor((Date.now()-new Date(item.dob))/(365.25*24*3600*1000)) : null
 
                  return (
                    <div key={item._id||index}
                      className="doc-card card-enter bg-white rounded-2xl border-2 border-gray-100 overflow-hidden"
                      style={{ animationDelay:`${index*0.05}s` }}>
                      <div className="flex flex-col sm:flex-row">
 
                        {/* Image column */}
                        <div className="relative sm:w-44 h-48 sm:h-auto flex-shrink-0">
                          <div className="absolute top-0 left-0 right-0 h-1 z-10" style={{ background:`linear-gradient(90deg,${meta.accent},${meta.accent}88)` }}/>
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover object-top"/>
                          <div className={`absolute top-3 left-2.5 px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm ${item.available?'bg-green-100 text-green-700':'bg-red-100 text-red-600'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${item.available?'bg-green-500':'bg-red-500'}`}/>
                            {item.available?'Available':'Booked'}
                          </div>
                          {item.isVerified && (
                            <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 text-xs font-bold text-blue-600 px-2 py-0.5 rounded-full shadow-sm" style={{ background:'rgba(255,255,255,.92)' }}>
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                              Verified
                            </div>
                          )}
                          {item.plan && item.plan !== 'Free' && (
                            <div className="absolute top-3 right-2.5">
                              <span className={`text-xs font-black px-2 py-0.5 rounded-full border ${plMeta.color}`}>{plMeta.label}</span>
                            </div>
                          )}
                        </div>
 
                        {/* Info column */}
                        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                              <div>
                                <h3 className="font-black text-gray-900 text-lg leading-tight">{item.name}</h3>
                                {item.degree && <p className="text-xs text-gray-400 font-semibold mt-0.5">{item.degree}</p>}
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black border ${meta.color}`}>{meta.icon} {item.speciality}</span>
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${bgMeta.color}`}>{bgMeta.label}</span>
                              </div>
                            </div>
 
                           
                            {/* Cook diet / cuisine chips on the card */}
                            {item.speciality === 'Cook' && (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {item.cookDetails?.veg    && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">🥦 Veg</span>}
                                {item.cookDetails?.nonVeg && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">🍗 Non-Veg</span>}
                                {item.cookDetails?.southIndian && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">🌴 South Indian</span>}
                                {item.cookDetails?.northIndian && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">🌾 North Indian</span>}
                                {item.cookDetails?.both        && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">🍽️ Both Cuisines</span>}
                              </div>
                            )}
 
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 mt-3 text-xs text-gray-600 font-semibold">
                              {item.experience && (
                                <span className="flex items-center gap-1.5">
                                  <svg className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                                  {item.experience}
                                </span>
                              )}
                             
                              {item.gender && (
                                <span className="flex items-center gap-1.5">
                                  <svg className="w-3.5 h-3.5 text-pink-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                                  {item.gender}{age?` · ${age}y`:''}
                                </span>
                              )}
                              {item.workingHours && (
                                <span className="flex items-center gap-1.5">
                                  <svg className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                                  {item.workingHours.start}–{item.workingHours.end}
                                </span>
                              )}
                              {item.address && (
                                <span className="flex items-center gap-1.5 col-span-2 sm:col-span-1">
                                  <svg className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                                  <span className="truncate">{item.address?.line2||item.address?.line1||'—'}</span>
                                </span>
                              )}
                            </div>
 
                            <div className="flex flex-wrap gap-1.5 mt-3">
                              {(item.languages||[]).slice(0,3).map((l,i)=>(
                                <span key={i} className="bg-indigo-50 text-indigo-600 text-xs px-2 py-0.5 rounded-lg font-bold border border-indigo-100">{l}</span>
                              ))}
                              {(item.serviceAreas||[]).slice(0,2).map((a,i)=>(
                                <span key={i} className="bg-teal-50 text-teal-700 text-xs px-2 py-0.5 rounded-lg font-bold border border-teal-100">📍 {a}</span>
                              ))}
                            </div>
 
                            {item.about && (
                              <p className="text-xs text-gray-400 mt-2.5 line-clamp-2 leading-relaxed font-semibold">{item.about}</p>
                            )}
                          </div>
 
                          {/* Action buttons */}
                          <div className="flex flex-wrap gap-2 mt-4">
                            <button onClick={()=>{ navigate(`/appointment/${item._id}`); window.scrollTo(0,0); }}
                              className="book-btn flex-1 sm:flex-none text-white text-sm font-black px-5 py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                              Book Now
                            </button>
                            <button onClick={()=>{ navigate(`/appointment/${item._id}`); window.scrollTo(0,0); }}
                              className="flex-1 sm:flex-none border-2 border-gray-200 hover:border-orange-300 text-gray-700 hover:text-orange-600 text-sm font-bold px-5 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                              View Profile
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
 
            {/* Pagination */}
            {!searching && totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-3">
                <p className="text-xs text-gray-400 font-semibold">
                  Showing <span className="font-black text-gray-700">{(currentPage-1)*ITEMS_PER_PAGE+1}</span>–
                  <span className="font-black text-gray-700">{Math.min(currentPage*ITEMS_PER_PAGE, filtered.length)}</span> of{' '}
                  <span className="font-black text-gray-700">{filtered.length}</span>
                </p>
                <div className="flex items-center gap-1">
                  <button onClick={()=>setCurrentPage(p=>Math.max(1,p-1))} disabled={currentPage===1}
                    className="page-btn w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
                  </button>
                  {Array.from({ length:totalPages }, (_,i)=>i+1)
                    .filter(p=>p===1||p===totalPages||Math.abs(p-currentPage)<=1)
                    .reduce((acc,p,i,arr)=>{ if(i>0&&p-arr[i-1]>1)acc.push('…'); acc.push(p); return acc; },[])
                    .map((p,i)=>p==='…'
                      ? <span key={`e${i}`} className="w-8 h-8 flex items-center justify-center text-gray-400 text-sm">…</span>
                      : <button key={p} onClick={()=>setCurrentPage(p)}
                          className={`page-btn w-8 h-8 rounded-lg text-sm font-bold ${p===currentPage?'page-active':'text-gray-600'}`}>{p}</button>
                    )
                  }
                  <button onClick={()=>setCurrentPage(p=>Math.min(totalPages,p+1))} disabled={currentPage===totalPages}
                    className="page-btn w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
                  </button>
                </div>
              </div>
            )}
 
          </div>
        </div>
      </div>
    </div>
  )
}
 
export default Doctors