import React, { useState, useRef, useEffect } from "react";
import { assets } from "../assets/assets";
import { bengaluruLocations } from "../data/locations";
import { useSearch } from "../context/SearchContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
 
/* ─── Service tabs — keys match exact DB speciality strings ───────────────── */
const SERVICE_TABS = [
  { key: "all",                  label: "All",                  icon: "🏠", color: "#6366f1", bg: "rgba(99,102,241,.1)"  },
  { key: "Cook",                 label: "Cook",                 icon: "🍳", color: "#f97316", bg: "rgba(249,115,22,.1)"  },
  { key: "House Maid",           label: "House Maid",           icon: "🧹", color: "#8b5cf6", bg: "rgba(139,92,246,.1)"  },
  { key: "Babysitter",           label: "Babysitter",           icon: "🍼", color: "#ec4899", bg: "rgba(236,72,153,.1)"  },
  { key: "Living Maid",          label: "Living Maid",          icon: "🛏️", color: "#0ea5e9", bg: "rgba(14,165,233,.1)"  },
  { key: "Senior Citizen Care",  label: "Senior Citizen Care",  icon: "🤝", color: "#10b981", bg: "rgba(16,185,129,.1)"  },
  { key: "Pet Care",             label: "Pet Care",             icon: "🐾", color: "#f59e0b", bg: "rgba(245,158,11,.1)"  },
  { key: "Patient Caretaker",    label: "Patient Caretaker",    icon: "🏥", color: "#ef4444", bg: "rgba(239,68,68,.1)"   },
  { key: "Newborn Baby Care",    label: "Newborn Baby Care",    icon: "👶", color: "#a855f7", bg: "rgba(168,85,247,.1)"  },
];
 
const FILTERS = {
  Cook: [
    { key: "cuisine",      label: "Cuisine",      options: ["All Cuisines","South Indian","North Indian","Multi-Cuisine","Continental","Chinese","Baking"] },
    { key: "foodType",     label: "Food Type",    options: ["Veg & Non-Veg","Veg Only","Non-Veg Only"] },
    { key: "experience",   label: "Experience",   options: ["Any Experience","1+ Years","3+ Years","5+ Years","10+ Years"] },
    { key: "availability", label: "Availability", options: ["Any Time","Morning","Afternoon","Evening","Full Day"] },
    { key: "gender",       label: "Gender",       options: ["Any Gender","Female","Male"] },
  ],
  "House Maid": [
    { key: "services",     label: "Services",     options: ["All Services","Floor Cleaning","Utensil Cleaning","Laundry","Ironing","Dusting"] },
    { key: "experience",   label: "Experience",   options: ["Any Experience","1+ Years","3+ Years","5+ Years"] },
    { key: "availability", label: "Availability", options: ["Any Time","Morning","Afternoon","Evening","Full Day"] },
    { key: "gender",       label: "Gender",       options: ["Any Gender","Female","Male"] },
    { key: "bgCheck",      label: "Background",   options: ["Any","Verified Only"] },
  ],
  Babysitter: [
    { key: "ageGroup",     label: "Baby Age",     options: ["Any Age","Newborn (0-3m)","Infant (3-12m)","Toddler (1-3y)","Child (3-6y)"] },
    { key: "specialCare",  label: "Special Care", options: ["Any","Japa Care","Twin Handling","Feeding","Massage"] },
    { key: "experience",   label: "Experience",   options: ["Any Experience","1+ Years","3+ Years","5+ Years"] },
    { key: "availability", label: "Availability", options: ["Any Time","Day Shift","Night Shift","24 Hours"] },
    { key: "gender",       label: "Gender",       options: ["Any Gender","Female","Male"] },
  ],
  "Living Maid": [
    { key: "services",     label: "Services",     options: ["All Services","Full Housekeeping","Cooking + Cleaning","Laundry","Live-In Support"] },
    { key: "experience",   label: "Experience",   options: ["Any Experience","1+ Years","3+ Years","5+ Years"] },
    { key: "availability", label: "Availability", options: ["Any Time","Day Shift","Night Shift","24 Hours","Full Day"] },
    { key: "gender",       label: "Gender",       options: ["Any Gender","Female","Male"] },
    { key: "bgCheck",      label: "Background",   options: ["Any","Verified Only"] },
  ],
  "Senior Citizen Care": [
    { key: "careType",     label: "Care Type",    options: ["All Care","Companionship","Mobility Assistance","Medical Reminders","Post-Surgery"] },
    { key: "experience",   label: "Experience",   options: ["Any Experience","1+ Years","3+ Years","5+ Years","Medical Background"] },
    { key: "availability", label: "Availability", options: ["Any Time","Day Shift","Night Shift","24 Hours"] },
    { key: "gender",       label: "Gender",       options: ["Any Gender","Female","Male"] },
  ],
  "Pet Care": [
    { key: "petType",      label: "Pet Type",     options: ["All Pets","Dog","Cat","Bird","Rabbit","Fish","Other"] },
    { key: "services",     label: "Services",     options: ["All Services","Walking","Grooming","Feeding","Sitting","Training"] },
    { key: "experience",   label: "Experience",   options: ["Any Experience","1+ Years","3+ Years","5+ Years"] },
    { key: "availability", label: "Availability", options: ["Any Time","Morning","Afternoon","Evening","Full Day"] },
    { key: "gender",       label: "Gender",       options: ["Any Gender","Female","Male"] },
  ],
  "Patient Caretaker": [
    { key: "careType",     label: "Care Type",    options: ["All Care","Post-Surgery","Physiotherapy Support","Bedridden Care","ICU Companion"] },
    { key: "experience",   label: "Experience",   options: ["Any Experience","1+ Years","3+ Years","5+ Years","Medical Background"] },
    { key: "availability", label: "Availability", options: ["Any Time","Day Shift","Night Shift","24 Hours"] },
    { key: "gender",       label: "Gender",       options: ["Any Gender","Female","Male"] },
  ],
  "Newborn Baby Care": [
    { key: "specialCare",  label: "Special Care", options: ["Any","Japa Care","Twin Handling","Premature Baby","Feeding Support","Massage"] },
    { key: "experience",   label: "Experience",   options: ["Any Experience","1+ Years","3+ Years","5+ Years"] },
    { key: "availability", label: "Availability", options: ["Any Time","Day Shift","Night Shift","24 Hours"] },
    { key: "gender",       label: "Gender",       options: ["Any Gender","Female","Male"] },
    { key: "bgCheck",      label: "Background",   options: ["Any","Verified Only"] },
  ],
  all: [
    { key: "serviceType",  label: "Service",      options: ["All Services","Cook","House Maid","Babysitter","Living Maid","Senior Citizen Care","Pet Care","Patient Caretaker","Newborn Baby Care"] },
    { key: "experience",   label: "Experience",   options: ["Any Experience","1+ Years","3+ Years","5+ Years"] },
    { key: "availability", label: "Availability", options: ["Any Time","Morning","Afternoon","Evening","Full Day"] },
    { key: "gender",       label: "Gender",       options: ["Any Gender","Female","Male"] },
    { key: "bgCheck",      label: "Background",   options: ["Any","Verified Only"] },
    { key: "maxFees",      label: "Max Price",    options: ["Any Price","500","1000","2000","5000","10000"] },
  ],
};
 
const SORT_OPTIONS  = ["Most Relevant","Rating: High to Low","Price: Low to High","Price: High to Low","Experience: Most","Newest First"];
const ZONE_COLORS   = { North:"#3b82f6", South:"#10b981", East:"#f97316", West:"#8b5cf6", Central:"#ef4444", SouthEast:"#06b6d4", Other:"#64748b" };
const POPULAR_AREAS = ["Koramangala","Indiranagar","Whitefield","HSR Layout","Jayanagar","BTM Layout","Rajajinagar","Hebbal"];
const BACKEND_URL   = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
 
const buildAreaParam = (loc) => (loc?.name || "").trim().toLowerCase();
 
/* ─── CSS ────────────────────────────────────────────────────────────────── */
const STYLES = `
.hdr-root *{font-family:'Nunito',sans-serif;box-sizing:border-box;}
.hdr-root .sora{font-family:'Sora',sans-serif;}
.hero-mesh{background:radial-gradient(ellipse 80% 60% at 70% 0%,rgba(99,102,241,.18) 0%,transparent 60%),radial-gradient(ellipse 50% 50% at 0% 100%,rgba(249,115,22,.12) 0%,transparent 60%),linear-gradient(160deg,#0f172a 0%,#1a2744 45%,#0f3460 100%);}
@keyframes floatOrb{0%,100%{transform:translateY(0) scale(1);opacity:.12;}50%{transform:translateY(-20px) scale(1.1);opacity:.18;}}
.orb1{animation:floatOrb 7s ease-in-out infinite;}.orb2{animation:floatOrb 9s ease-in-out infinite 2s;}.orb3{animation:floatOrb 11s ease-in-out infinite 4s;}
@keyframes fadeUp{from{opacity:0;transform:translateY(22px);}to{opacity:1;transform:translateY(0);}}
.hero-tag{animation:fadeUp .5s .05s both cubic-bezier(.22,1,.36,1);}
.hero-h1{animation:fadeUp .5s .15s both cubic-bezier(.22,1,.36,1);}
.hero-sub{animation:fadeUp .5s .25s both cubic-bezier(.22,1,.36,1);}
.hero-stats{animation:fadeUp .5s .35s both cubic-bezier(.22,1,.36,1);}
.hero-img{animation:fadeUp .6s .2s both cubic-bezier(.22,1,.36,1);}
.search-card{background:#fff;border-radius:20px;box-shadow:0 8px 40px rgba(0,0,0,.14),0 2px 8px rgba(0,0,0,.06);animation:fadeUp .5s .3s both cubic-bezier(.22,1,.36,1);}
.tab-pill{transition:all .22s cubic-bezier(.22,1,.36,1);cursor:pointer;border:2px solid transparent;white-space:nowrap;user-select:none;}
.tab-pill:hover{transform:translateY(-1px);}.tab-pill.active{transform:translateY(-1px);box-shadow:0 4px 16px rgba(0,0,0,.12);}
.loc-trigger{transition:border-color .2s,box-shadow .2s;cursor:pointer;}
.loc-trigger:hover{border-color:#f97316;}.loc-trigger:focus{border-color:#f97316;box-shadow:0 0 0 3px rgba(249,115,22,.15);outline:none;}
@keyframes dropPanel{from{opacity:0;transform:translateY(-10px) scale(.97);}to{opacity:1;transform:translateY(0) scale(1);}}
.drop-panel{animation:dropPanel .22s cubic-bezier(.22,1,.36,1);box-shadow:0 20px 60px rgba(0,0,0,.16),0 4px 16px rgba(0,0,0,.08);}
.search-input{outline:none;background:transparent;}.search-input::placeholder{color:#9ca3af;}
.filter-sel{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%236b7280'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;cursor:pointer;transition:all .2s;}
.filter-sel:hover{border-color:#f97316;background-color:#fff7ed;}.filter-sel:focus{outline:none;border-color:#f97316;box-shadow:0 0 0 3px rgba(249,115,22,.12);}
.search-btn{background:linear-gradient(135deg,#f97316 0%,#ef4444 100%);transition:all .25s ease;}
.search-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 10px 28px rgba(249,115,22,.4);}
.search-btn:active:not(:disabled){transform:scale(.97);}
.search-btn:disabled{opacity:.65;cursor:not-allowed;}
@keyframes chipIn{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:scale(1)}}.chip-active{animation:chipIn .2s cubic-bezier(.22,1,.36,1);}
.tabs-scroll{scrollbar-width:none;}.tabs-scroll::-webkit-scrollbar{display:none;}
.popular-area{transition:all .18s;}.popular-area:hover{background:#fff7ed;color:#c2410c;border-color:#fed7aa;transform:translateY(-1px);}
.loc-item{transition:background .15s;}.loc-item:hover{background:#fff7ed;}
.input-wrap{transition:border-color .2s,box-shadow .2s;}.input-wrap:focus-within{border-color:#f97316;box-shadow:0 0 0 3px rgba(249,115,22,.12);}
.clear-btn:hover{color:#ef4444;}
@keyframes resultIn{from{opacity:0;transform:translateY(-6px);}to{opacity:1;transform:translateY(0);}}.result-banner{animation:resultIn .3s cubic-bezier(.22,1,.36,1);}
@keyframes errIn{from{opacity:0;transform:translateY(-6px);}to{opacity:1;transform:translateY(0);}}.err-banner{animation:errIn .3s cubic-bezier(.22,1,.36,1);}
@keyframes hdrspin{from{transform:rotate(0)}to{transform:rotate(360deg)}}.hdr-spin{animation:hdrspin .8s linear infinite;}
.loc-scroll::-webkit-scrollbar{width:3px;}.loc-scroll::-webkit-scrollbar-thumb{background:#fed7aa;border-radius:99px;}
.text-search-input{outline:none;background:transparent;width:100%;font-family:'Nunito',sans-serif;}
.text-search-input::placeholder{color:#9ca3af;}
`;
 
/* ─── Location Dropdown ──────────────────────────────────────────────────── */
const LocationDropdown = ({ selected, onSelect }) => {
  const [open,  setOpen]  = useState(false);
  const [query, setQuery] = useState("");
  const ref      = useRef(null);
  const inputRef = useRef(null);
 
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 80); }, [open]);
 
  const locs     = bengaluruLocations || [];
  const filtered = locs.filter(l =>
    l.name.toLowerCase().includes(query.toLowerCase()) ||
    (l.pincode || "").includes(query) ||
    (l.area    || "").toLowerCase().includes(query.toLowerCase())
  ).slice(0, 80);
  const grouped        = filtered.reduce((acc, loc) => { const z = loc.zone||"Other"; (acc[z]=acc[z]||[]).push(loc); return acc; }, {});
  const popularMatches = locs.filter(l => POPULAR_AREAS.includes(l.name));
 
  return (
    <div className="relative" ref={ref} style={{ minWidth:200 }}>
      <button type="button" onClick={() => setOpen(p=>!p)}
        className="loc-trigger flex items-center gap-2.5 w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-white text-left"
        style={{ minHeight:52 }}>
        <svg className="w-5 h-5 flex-shrink-0" style={{ color:"#f97316" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
        </svg>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 font-semibold leading-none mb-0.5">Location</p>
          <p className="text-sm font-black text-gray-900 truncate leading-tight">{selected?.name || "Select area"}</p>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          {selected?.pincode && <span className="text-xs font-bold px-1.5 py-0.5 rounded-md" style={{ background:"#fff7ed", color:"#c2410c" }}>{selected.pincode}</span>}
          <svg className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${open?"rotate-180":""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
      </button>
 
      {open && (
        <div className="drop-panel absolute left-0 top-full mt-2 w-80 bg-white rounded-2xl overflow-hidden z-[999] border border-gray-100">
          <div className="p-3 border-b border-gray-100">
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-200">
              <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input ref={inputRef} type="text" value={query} onChange={e=>setQuery(e.target.value)}
                placeholder="Search area, pincode…" className="search-input flex-1 text-sm text-gray-700"/>
              {query && <button onClick={()=>setQuery("")} className="text-gray-400 hover:text-gray-600"><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg></button>}
            </div>
            {!query && (
              <div className="mt-2.5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Popular Areas</p>
                <div className="flex flex-wrap gap-1.5">
                  {popularMatches.map(loc => (
                    <button key={loc.id} type="button" onClick={()=>{ onSelect(loc); setQuery(""); setOpen(false); }}
                      className="popular-area text-xs px-2.5 py-1 rounded-full border border-gray-200 text-gray-600 font-semibold">{loc.name}</button>
                  ))}
                </div>
              </div>
            )}
            {query && <p className="text-xs text-gray-400 font-semibold mt-1.5 px-1">{filtered.length} results</p>}
          </div>
 
          <div className="max-h-64 overflow-y-auto loc-scroll">
            {Object.keys(grouped).length === 0
              ? <div className="p-8 text-center text-gray-400 text-sm"><span className="text-3xl block mb-2">📍</span>No locations found</div>
              : Object.entries(grouped).map(([zone, items]) => (
                  <div key={zone}>
                    <div className="px-4 py-1.5 text-xs font-black tracking-widest uppercase sticky top-0 bg-gray-50" style={{ color:ZONE_COLORS[zone] }}>● {zone} Bengaluru</div>
                    {items.map(loc => {
                      const active = selected?.id === loc.id;
                      return (
                        <button key={loc.id} type="button" onClick={()=>{ onSelect(loc); setQuery(""); setOpen(false); }}
                          className="loc-item w-full px-4 py-2.5 flex items-center justify-between text-left" style={active?{background:"#fff7ed"}:{}}>
                          <div className="flex items-center gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background:ZONE_COLORS[zone] }}/>
                            <div>
                              <p className="text-sm font-semibold leading-tight" style={{ color:active?"#c2410c":"#1e293b" }}>{loc.name}</p>
                              {loc.area && <p className="text-xs text-gray-400 leading-tight">{loc.area}</p>}
                            </div>
                          </div>
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md flex-shrink-0"
                            style={{ background:active?"#fff7ed":"#f1f5f9", color:active?"#c2410c":"#64748b" }}>{loc.pincode}</span>
                        </button>
                      );
                    })}
                  </div>
                ))
            }
          </div>
 
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
            <button type="button" className="flex items-center gap-1.5 text-xs text-orange-600 font-bold hover:text-orange-700 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
              Use my current location
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
 
/* ─── MAIN HEADER ───────────────────────────────────────────────────────── */
const Header = () => {
  const navigate = useNavigate();
 
  const {
    setSearchResults, setSearchMeta, setSearching, setSearchError,
    searching, searchMeta, searchError, clearSearch,
  } = useSearch();
 
  const defaultLoc =
    (bengaluruLocations || []).find(l => l.name === "Koramangala") ||
    (bengaluruLocations || [])[0] ||
    { name:"Koramangala", pincode:"560034", id:1 };
 
  const [activeTab,      setActiveTab]      = useState("all");
  const [selectedLoc,    setSelectedLoc]    = useState(defaultLoc);
  const [searchQuery,    setSearchQuery]    = useState("");          // ← user text input
  const [sortBy,         setSortBy]         = useState("Most Relevant");
  const [filterValues,   setFilterValues]   = useState({});
  const [showAllFilters, setShowAllFilters] = useState(false);
 
  const currentFilters = FILTERS[activeTab] || FILTERS.all;
  const activeTab_meta = SERVICE_TABS.find(t => t.key === activeTab) || SERVICE_TABS[0];
  const visibleFilters = showAllFilters ? currentFilters : currentFilters.slice(0, 4);
 
  useEffect(() => { setFilterValues({}); }, [activeTab]);
 
  const setFilter   = (k, v) => setFilterValues(p => ({ ...p, [k]: v }));
  const clearFilter = (k)    => setFilterValues(p => { const n = { ...p }; delete n[k]; return n; });
  const clearAll    = ()     => setFilterValues({});
 
  const activeChips = Object.entries(filterValues).filter(([k, v]) => {
    const f = currentFilters.find(f => f.key === k);
    return f && v !== f.options[0];
  });
 
  /* ─────────────────────────────────────────────────────────────────────
     SEARCH HANDLER
     Sends: area, speciality (from tab), name/keyword (from text input),
            and any active filter values (fees etc.)
     Stores results in SearchContext → navigates to /doctors
  ───────────────────────────────────────────────────────────────────── */
  const handleSearch = async (e) => {
    e?.preventDefault();
 
    const area       = buildAreaParam(selectedLoc);
    const speciality = activeTab !== "all" ? activeTab : "";
    const keyword    = searchQuery.trim();   // ← user typed text
 
    const maxFeesVal = (filterValues["maxFees"] && filterValues["maxFees"] !== "Any Price") ? filterValues["maxFees"] : "";
    const minFeesVal = (filterValues["minFees"] && filterValues["minFees"] !== "Any Price") ? filterValues["minFees"] : "";
 
    const qs = new URLSearchParams();
    if (area)       qs.set("area",       area);
    if (speciality) qs.set("speciality", speciality);
    if (keyword)    qs.set("name",       keyword);    // ← sends typed keyword to backend
    if (minFeesVal) qs.set("minFees",    minFeesVal);
    if (maxFeesVal) qs.set("maxFees",    maxFeesVal);
 
    const url = `${BACKEND_URL}/api/user/search-doctors?${qs.toString()}`;
    console.log("[Header] → Search URL:", url);
 
    try {
      setSearching(true);
      setSearchError(null);
 
      const { data } = await axios.get(url);
      console.log("[Header] ← API response:", data);
 
      if (data.success) {
        const doctors = Array.isArray(data.doctors) ? data.doctors : [];
        setSearchResults(doctors);
        setSearchMeta({
          area:       selectedLoc?.name || "Bengaluru",
          speciality: speciality || "All Services",
          keyword:    keyword || "",
          count:      typeof data.count === "number" ? data.count : doctors.length,
          hasResults: doctors.length > 0,
        });
        navigate("/allcooks");
      } else {
        setSearchResults([]);
        setSearchMeta({
          area:       selectedLoc?.name || "Bengaluru",
          speciality: speciality || "All Services",
          keyword:    keyword || "",
          count:      0,
          hasResults: false,
        });
        navigate("/doctors");
      }
 
    } catch (err) {
      console.error("[Header] Search error:", err);
      setSearchError(
        err?.response?.data?.message ||
        (err.code === "ERR_NETWORK"
          ? "Cannot connect — is the backend running on port 4000?"
          : "Search failed. Please try again.")
      );
      setSearchResults([]);
      navigate("/doctors");
    } finally {
      setSearching(false);
    }
  };
 
  const handleClear = () => {
    clearSearch();
    setActiveTab("all");
    setFilterValues({});
    setSearchQuery("");
  };
 
  return (
    <div className="hdr-root">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Sora:wght@700;800;900&display=swap"/>
      <style>{STYLES}</style>
 
      {/* ═══ HERO ═══════════════════════════════════════════════════════ */}
      <div className="hero-mesh relative w-full overflow-hidden" style={{ minHeight:420 }}>
        <div className="orb1 absolute top-10 right-24 w-72 h-72 rounded-full pointer-events-none" style={{ background:"radial-gradient(circle,rgba(99,102,241,.6),transparent)", filter:"blur(60px)" }}/>
        <div className="orb2 absolute bottom-0 left-0 w-60 h-60 rounded-full pointer-events-none"  style={{ background:"radial-gradient(circle,rgba(249,115,22,.5),transparent)", filter:"blur(50px)" }}/>
        <div className="orb3 absolute top-1/2 left-1/2 w-48 h-48 rounded-full pointer-events-none" style={{ background:"radial-gradient(circle,rgba(6,182,212,.4),transparent)", filter:"blur(60px)", transform:"translate(-50%,-50%)" }}/>
        <div className="absolute inset-0 pointer-events-none opacity-5"
          style={{ backgroundImage:"linear-gradient(rgba(255,255,255,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.1) 1px,transparent 1px)", backgroundSize:"40px 40px" }}/>
 
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 flex flex-col lg:flex-row items-center lg:items-end gap-8">
          <div className="flex-1 flex flex-col gap-4 lg:pb-6">
            <span className="hero-tag inline-flex w-fit items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold"
              style={{ background:"rgba(249,115,22,.15)", border:"1px solid rgba(249,115,22,.3)", color:"#fb923c" }}>
              <span className="text-sm">⭐</span> Bengaluru's #1 Trusted Home Services
            </span>
            <h1 className="hero-h1 sora text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight" style={{ letterSpacing:"-0.02em" }}>
              Find Trusted{" "}
              <span style={{ background:"linear-gradient(90deg,#fb923c,#fbbf24)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                Cooks, Maids
              </span>
              <br className="hidden sm:block"/> &amp; Home Help Near You
            </h1>
            <p className="hero-sub text-blue-200 text-base leading-relaxed max-w-lg">
              Search by locality, filter by skill and experience. Connect directly — no middlemen, transparent pricing.
            </p>
            <div className="hero-stats flex gap-6 flex-wrap mt-1">
              {[
                { val:"2,400+", label:"Verified Helpers", icon:"✅" },
                { val:"501",    label:"Areas Covered",    icon:"📍" },
                { val:"4.8★",   label:"Avg Rating",       icon:"⭐" },
              ].map(s => (
                <div key={s.label} className="flex items-center gap-2.5">
                  <span className="text-xl">{s.icon}</span>
                  <div>
                    <p className="sora text-white text-xl font-black leading-none">{s.val}</p>
                    <p className="text-blue-300 text-xs mt-0.5 font-semibold">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="hero-img flex-shrink-0 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-3xl" style={{ background:"radial-gradient(circle at 60% 70%,rgba(249,115,22,.35),transparent 70%)", filter:"blur(30px)" }}/>
              <img src={assets.header_img} alt="Find domestic helpers near you"
                className="relative z-10 max-h-52 sm:max-h-64 lg:max-h-72 object-contain"
                style={{ filter:"drop-shadow(0 24px 48px rgba(0,0,0,.45))" }}/>
            </div>
          </div>
        </div>
      </div>
 
      {/* ═══ SEARCH CARD ════════════════════════════════════════════════ */}
      <div className="relative z-30 max-w-5xl mx-auto px-4 sm:px-6 -mt-6">
        <form onSubmit={handleSearch} className="search-card p-4 sm:p-5">
 
          {/* ── Service tabs ── */}
          <div className="flex gap-2 overflow-x-auto tabs-scroll pb-3 mb-4 border-b border-gray-100">
            {SERVICE_TABS.map(tab => (
              <button key={tab.key} type="button" onClick={()=>setActiveTab(tab.key)}
                className={`tab-pill flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-bold flex-shrink-0 ${activeTab===tab.key?"active":""}`}
                style={activeTab===tab.key
                  ? { background:tab.color, color:"#fff", borderColor:tab.color }
                  : { background:tab.bg,    color:tab.color, borderColor:"transparent" }
                }>
                <span className="text-base">{tab.icon}</span>{tab.label}
                {activeTab===tab.key && (
                  <svg className="w-3.5 h-3.5 ml-0.5 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                  </svg>
                )}
              </button>
            ))}
          </div>
 
          {/* ── Search row ── */}
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch">
 
            {/* Location picker */}
            <div className="sm:w-56 flex-shrink-0">
              <LocationDropdown selected={selectedLoc} onSelect={setSelectedLoc}/>
            </div>
            <div className="hidden sm:flex items-center"><div className="w-px h-10 bg-gray-200"/></div>
 
            {/* ── User text search input ── */}
            <div className="input-wrap flex-1 flex items-center gap-3 border-2 border-gray-200 rounded-xl px-4 bg-white" style={{ minHeight:52 }}>
              <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <p className="text-xs text-gray-400 font-semibold leading-none mb-0.5">Search by name or keyword</p>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeTab_meta.label === "All" ? "helpers, services…" : activeTab_meta.label + " by name…"}`}
                  className="text-search-input text-sm font-bold text-gray-800"
                  style={{ border:"none", padding:0, margin:0 }}
                />
              </div>
              {searchQuery && (
                <button type="button" onClick={()=>setSearchQuery("")}
                  className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              )}
            </div>
 
            {/* Search button */}
            <button type="submit" disabled={searching}
              className="search-btn flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-white font-black text-sm flex-shrink-0">
              {searching ? (
                <>
                  <svg className="hdr-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Searching…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                  Search
                </>
              )}
            </button>
          </div>
 
          {/* ── Filters ── */}
          <div className="mt-4 pt-3 border-t border-gray-100">
            <div className="flex flex-wrap gap-2 items-center">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 mr-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
                </svg>
                FILTERS
              </div>
 
              {visibleFilters.map(f => {
                const val      = filterValues[f.key] || f.options[0];
                const isActive = val !== f.options[0];
                return (
                  <div key={f.key} className="relative flex items-center">
                    <select value={val} onChange={e=>setFilter(f.key, e.target.value)}
                      className="filter-sel text-xs font-bold pr-8 pl-3 py-2 rounded-xl border-2 text-gray-700"
                      style={{ borderColor:isActive?activeTab_meta.color:"#e5e7eb", background:isActive?activeTab_meta.bg:"#fff", color:isActive?activeTab_meta.color:"#374151" }}>
                      {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                    {isActive && (
                      <button type="button" onClick={()=>clearFilter(f.key)}
                        className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors">
                        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                      </button>
                    )}
                  </div>
                );
              })}
 
              {currentFilters.length > 4 && (
                <button type="button" onClick={()=>setShowAllFilters(p=>!p)}
                  className="flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-800 px-3 py-2 rounded-xl hover:bg-orange-50 transition-all">
                  {showAllFilters
                    ? <><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7"/></svg>Less</>
                    : <><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/></svg>+{currentFilters.length-4} More</>
                  }
                </button>
              )}
 
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 hidden sm:inline">SORT</span>
                <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
                  className="filter-sel text-xs font-bold pr-8 pl-3 py-2 rounded-xl border-2 border-gray-200 bg-white text-gray-700">
                  {SORT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
 
            {activeChips.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-gray-50 items-center">
                <span className="text-xs text-gray-400 font-semibold">Active:</span>
                {activeChips.map(([key, val]) => (
                  <span key={key} className="chip-active inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full"
                    style={{ background:activeTab_meta.bg, color:activeTab_meta.color, border:`1.5px solid ${activeTab_meta.color}33` }}>
                    {val}
                    <button type="button" onClick={()=>clearFilter(key)} className="hover:opacity-60 transition-opacity">
                      <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                      </svg>
                    </button>
                  </span>
                ))}
                <button type="button" onClick={clearAll}
                  className="clear-btn text-xs font-bold text-gray-400 ml-1 px-2 py-1 rounded-lg hover:bg-red-50 transition-all">
                  Clear all ✕
                </button>
              </div>
            )}
          </div>
        </form>
 
        {/* Error banner */}
        {searchError && (
          <div className="err-banner mt-3 flex items-center gap-3 px-4 py-3 rounded-2xl flex-wrap"
            style={{ background:"#fef2f2", border:"1.5px solid #fca5a5" }}>
            <span className="text-lg flex-shrink-0">⚠️</span>
            <p className="text-sm font-bold text-red-700 flex-1">{searchError}</p>
            <button onClick={()=>{ setSearchError(null); clearSearch(); }}
              className="text-xs font-bold text-red-500 hover:text-red-700 underline underline-offset-2 flex-shrink-0">
              Dismiss
            </button>
          </div>
        )}
      </div>
 
      {/* ═══ BREADCRUMB ════════════════════════════════════════════════ */}
      <div className="w-full bg-gray-50 border-b border-gray-100 mt-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
            </svg>
            <span className="hover:text-orange-600 cursor-pointer transition-colors font-semibold">Home</span>
          </div>
          <svg className="w-3 h-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
          <span className="font-semibold">{activeTab_meta.icon} {activeTab_meta.label==="All"?"All Services":activeTab_meta.label}</span>
          <svg className="w-3 h-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
          <div className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
            </svg>
            <span className="font-black text-gray-800">{selectedLoc?.name}</span>
            {selectedLoc?.pincode && <span className="font-bold px-1.5 py-0.5 rounded" style={{ background:"#fff7ed", color:"#c2410c" }}>{selectedLoc.pincode}</span>}
          </div>
          {searchQuery && (
            <>
              <svg className="w-3 h-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
              <span className="font-semibold text-gray-600">"{searchQuery}"</span>
            </>
          )}
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-1 text-gray-400">Sort: <span className="font-bold text-gray-600">{sortBy}</span></span>
            {activeChips.length > 0 && (
              <span className="flex items-center gap-1 font-bold" style={{ color:activeTab_meta.color }}>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/></svg>
                {activeChips.length} filter{activeChips.length>1?"s":""} active
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
 
export default Header;