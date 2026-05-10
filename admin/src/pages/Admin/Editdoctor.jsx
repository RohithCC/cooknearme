import React, { useContext, useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import axios from 'axios'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'

// ── Bengaluru areas with pincodes ─────────────────────────────────────────────
const BENGALURU_AREAS = [
  { area: 'MG Road',              pincode: '560001' },
  { area: 'Brigade Road',         pincode: '560001' },
  { area: 'Residency Road',       pincode: '560025' },
  { area: 'Lavelle Road',         pincode: '560001' },
  { area: 'Richmond Road',        pincode: '560025' },
  { area: 'Shivajinagar',         pincode: '560001' },
  { area: 'Vasanth Nagar',        pincode: '560052' },
  { area: 'Cunningham Road',      pincode: '560052' },
  { area: 'Sampangi Rama Nagar',  pincode: '560027' },
  { area: 'Cubbon Park',          pincode: '560001' },
  { area: 'Vidhana Soudha',       pincode: '560001' },
  { area: 'Majestic',             pincode: '560009' },
  { area: 'KR Market',            pincode: '560002' },
  { area: 'Chickpete',            pincode: '560053' },
  { area: 'Cottonpet',            pincode: '560053' },
  { area: 'Jayanagar',            pincode: '560041' },
  { area: 'JP Nagar',             pincode: '560078' },
  { area: 'Banashankari',         pincode: '560070' },
  { area: 'Basavanagudi',         pincode: '560004' },
  { area: 'Hanumanthanagar',      pincode: '560019' },
  { area: 'Padmanabhanagar',      pincode: '560070' },
  { area: 'Kanakapura Road',      pincode: '560062' },
  { area: 'BTM Layout',           pincode: '560076' },
  { area: 'Koramangala',          pincode: '560034' },
  { area: 'HSR Layout',           pincode: '560102' },
  { area: 'Bellandur',            pincode: '560103' },
  { area: 'Sarjapur Road',        pincode: '560035' },
  { area: 'Electronic City',      pincode: '560100' },
  { area: 'Bommanahalli',         pincode: '560068' },
  { area: 'Begur',                pincode: '560068' },
  { area: 'Gottigere',            pincode: '560083' },
  { area: 'Hulimavu',             pincode: '560076' },
  { area: 'Arekere',              pincode: '560076' },
  { area: 'Hongasandra',          pincode: '560068' },
  { area: 'Singasandra',          pincode: '560068' },
  { area: 'Harlur',               pincode: '560102' },
  { area: 'Carmelaram',           pincode: '560035' },
  { area: 'Kasavanahalli',        pincode: '560035' },
  { area: 'Doddakannelli',        pincode: '560035' },
  { area: 'Gunjur',               pincode: '560087' },
  { area: 'Varthur',              pincode: '560087' },
  { area: 'Whitefield',           pincode: '560066' },
  { area: 'Marathahalli',         pincode: '560037' },
  { area: 'Domlur',               pincode: '560071' },
  { area: 'Ejipura',              pincode: '560047' },
  { area: 'Indiranagar',          pincode: '560038' },
  { area: 'HAL',                  pincode: '560017' },
  { area: 'Old Airport Road',     pincode: '560017' },
  { area: 'Murugeshpalya',        pincode: '560017' },
  { area: 'Kodihalli',            pincode: '560008' },
  { area: 'Hebbal',               pincode: '560024' },
  { area: 'Yelahanka',            pincode: '560064' },
  { area: 'Sahakara Nagar',       pincode: '560092' },
  { area: 'Devanahalli',          pincode: '562110' },
  { area: 'Thanisandra',          pincode: '560077' },
  { area: 'Kogilu',               pincode: '560064' },
  { area: 'Jakkur',               pincode: '560064' },
  { area: 'Bagalur',              pincode: '562149' },
  { area: 'Doddaballapur Road',   pincode: '560073' },
  { area: 'HBR Layout',           pincode: '560043' },
  { area: 'Ramamurthy Nagar',     pincode: '560016' },
  { area: 'Banaswadi',            pincode: '560043' },
  { area: 'Kalyan Nagar',         pincode: '560043' },
  { area: 'Hennur',               pincode: '560043' },
  { area: 'Lingarajapuram',       pincode: '560084' },
  { area: 'Kammanahalli',         pincode: '560084' },
  { area: 'Horamavu',             pincode: '560043' },
  { area: 'Kasturi Nagar',        pincode: '560043' },
  { area: 'Nagawara',             pincode: '560045' },
  { area: 'Vidyaranyapura',       pincode: '560097' },
  { area: 'Sanjay Nagar',         pincode: '560094' },
  { area: 'RT Nagar',             pincode: '560032' },
  { area: 'Malleshwaram',         pincode: '560003' },
  { area: 'Rajajinagar',          pincode: '560010' },
  { area: 'Basaveshwara Nagar',   pincode: '560079' },
  { area: 'Yeshwanthpur',         pincode: '560022' },
  { area: 'Peenya',               pincode: '560058' },
  { area: 'Jalahalli',            pincode: '560013' },
  { area: 'Mathikere',            pincode: '560054' },
  { area: 'Bharat Nagar',         pincode: '560026' },
  { area: 'Chandra Layout',       pincode: '560040' },
  { area: 'Magadi Road',          pincode: '560023' },
  { area: 'Nagarbhavi',           pincode: '560072' },
  { area: 'Vijayanagar',          pincode: '560040' },
  { area: 'Uttarahalli',          pincode: '560061' },
  { area: 'Kengeri',              pincode: '560060' },
  { area: 'Nayandahalli',         pincode: '560039' },
  { area: 'Rajarajeshwari Nagar', pincode: '560098' },
  { area: 'Mysore Road',          pincode: '560026' },
  { area: 'Channasandra',         pincode: '560091' },
  { area: 'KR Puram',             pincode: '560036' },
  { area: 'Mahadevapura',         pincode: '560048' },
  { area: 'Brookefield',          pincode: '560037' },
  { area: 'ITPL',                 pincode: '560066' },
  { area: 'Hoodi',                pincode: '560048' },
  { area: 'Kadugodi',             pincode: '560067' },
  { area: 'Thubarahalli',         pincode: '560066' },
  { area: 'Ramagondanahalli',     pincode: '560066' },
  { area: 'Medahalli',            pincode: '560049' },
  { area: 'Garudacharapalya',     pincode: '560048' },
  { area: 'Krishnarajapuram',     pincode: '560036' },
  { area: 'Tin Factory',          pincode: '560036' },
  { area: 'Old Madras Road',      pincode: '560016' },
  { area: 'Bannerghatta Road',    pincode: '560076' },
  { area: 'Nagarabhavi',          pincode: '560072' },
  { area: 'Tumkur Road',          pincode: '560073' },
  { area: 'Hennur Road',          pincode: '560043' },
  { area: 'Sarjapur',             pincode: '562125' },
  { area: 'Attibele',             pincode: '562107' },
  { area: 'Anekal',               pincode: '562106' },
  { area: 'Chandapura',           pincode: '560099' },
  { area: 'Bommasandra',          pincode: '560099' },
  { area: 'Jigani',               pincode: '560105' },
  { area: 'Hebbagodi',            pincode: '560099' },
  { area: 'Hoskote',              pincode: '562114' },
  { area: 'Nelamangala',          pincode: '562123' },
  { area: 'Doddaballapur',        pincode: '561203' },
  { area: 'Bidadi',               pincode: '562109' },
  { area: 'Ramanagara',           pincode: '562159' },
  { area: 'Magadi',               pincode: '562120' },
  { area: 'Kolar Road',           pincode: '560047' },
  { area: 'Budigere',             pincode: '560087' },
  { area: 'Avalahalli',           pincode: '560083' },
  { area: 'Anjanapura',           pincode: '560083' },
].sort((a, b) => a.area.localeCompare(b.area))

const RELIGIONS = ['Hindu','Muslim','Christian','Sikh','Jain','Buddhist','Parsi','Jewish','Other','Prefer not to say']

const ALL_SPECIALITIES = [
  { value: 'Cook',                label: '🍳 Cook',                color: '#ea580c', bg: 'bg-orange-50',  text: 'text-orange-600',  border: 'border-orange-300'  },
  { value: 'House Maid',          label: '🧹 House Maid',          color: '#7c3aed', bg: 'bg-purple-50',  text: 'text-purple-600',  border: 'border-purple-300'  },
  { value: 'Babysitter',          label: '🍼 Babysitter',          color: '#db2777', bg: 'bg-pink-50',    text: 'text-pink-600',    border: 'border-pink-300'    },
  { value: 'Living Maid',         label: '🛏️ Living Maid',         color: '#0284c7', bg: 'bg-sky-50',     text: 'text-sky-600',     border: 'border-sky-300'     },
  { value: 'Senior Citizen Care', label: '🤝 Senior Citizen Care', color: '#059669', bg: 'bg-green-50',   text: 'text-green-600',   border: 'border-green-300'   },
  { value: 'Pet Care',            label: '🐾 Pet Care',            color: '#d97706', bg: 'bg-amber-50',   text: 'text-amber-600',   border: 'border-amber-300'   },
  { value: 'Patient Caretaker',   label: '🏥 Patient Caretaker',   color: '#dc2626', bg: 'bg-red-50',     text: 'text-red-600',     border: 'border-red-300'     },
  { value: 'Newborn Baby Care',   label: '👶 Newborn Baby Care',   color: '#7c3aed', bg: 'bg-violet-50',  text: 'text-violet-600',  border: 'border-violet-300'  },
]
const specialityMeta = Object.fromEntries(
  ALL_SPECIALITIES.map(s => [s.value, { icon: s.label.split(' ')[0], color: s.color, bg: s.bg, text: s.text, border: s.border }])
)

// ── UI primitives ────────────────────────────────────────────────────────────
const inputClass  = 'w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 bg-gray-50 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200'
const selectClass = 'w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 bg-gray-50 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 cursor-pointer'
const labelClass  = 'block text-sm font-medium text-gray-700 mb-1.5'

const SectionHeader = ({ num, title, icon }) => (
  <div className='flex items-center gap-2 mb-5'>
    <span className='w-6 h-6 rounded-full bg-indigo-500 text-white text-xs flex items-center justify-center font-bold flex-shrink-0'>{num}</span>
    {icon && <span className='text-base'>{icon}</span>}
    <h2 className='text-sm font-semibold text-gray-600 uppercase tracking-wide'>{title}</h2>
    <div className='flex-1 h-px bg-gray-100'></div>
  </div>
)

const CheckTile = ({ label, checked, onChange }) => (
  <label className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border cursor-pointer select-none transition-all duration-150 text-sm
    ${checked ? 'bg-indigo-50 border-indigo-400 text-indigo-700 font-medium' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-white hover:border-gray-300'}`}>
    <input type="checkbox" checked={checked} onChange={onChange} className='hidden' />
    <span className={`w-4 h-4 rounded flex items-center justify-center border flex-shrink-0 transition-all ${checked ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300 bg-white'}`}>
      {checked && <svg className='w-2.5 h-2.5 text-white' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' /></svg>}
    </span>
    {label}
  </label>
)

const SpecialityPicker = ({ selected, onChange }) => {
  const toggle = (val) => onChange(selected.includes(val) ? selected.filter(s => s !== val) : [...selected, val])
  return (
    <div>
      <div className='grid grid-cols-2 sm:grid-cols-4 gap-2'>
        {ALL_SPECIALITIES.map(s => {
          const isSel = selected.includes(s.value)
          return (
            <button key={s.value} type="button" onClick={() => toggle(s.value)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all duration-150 cursor-pointer
                ${isSel ? `${s.bg} ${s.text} ${s.border} shadow-sm` : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-white hover:border-gray-300'}`}>
              <span className={`w-4 h-4 rounded flex items-center justify-center border-2 flex-shrink-0 transition-all ${isSel ? 'border-current bg-current' : 'border-gray-300 bg-white'}`}>
                {isSel && <svg className='w-2.5 h-2.5 text-white' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M5 13l4 4L19 7' /></svg>}
              </span>
              <span>{s.label}</span>
            </button>
          )
        })}
      </div>
      {selected.length > 0 && (
        <div className='flex flex-wrap gap-1.5 mt-3'>
          {selected.map(val => {
            const m = specialityMeta[val]
            return (
              <span key={val} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${m.bg} ${m.text} ${m.border}`}>
                {m.icon} {val}
                <button type="button" onClick={() => toggle(val)} className='ml-0.5 opacity-60 hover:opacity-100'>
                  <svg className='w-3 h-3' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2.5}><path strokeLinecap='round' strokeLinejoin='round' d='M6 18L18 6M6 6l12 12'/></svg>
                </button>
              </span>
            )
          })}
        </div>
      )}
      {selected.length === 0 && <p className='text-xs text-red-400 mt-2'>⚠ Please select at least one service type</p>}
    </div>
  )
}

// ── Service Area Selector with pincode ───────────────────────────────────────
const ServiceAreaSelector = ({ selected, onChange }) => {
  const [search,  setSearch]  = useState('')
  const [isOpen,  setIsOpen]  = useState(false)

  const filtered = BENGALURU_AREAS.filter(({ area, pincode }) =>
    area.toLowerCase().includes(search.toLowerCase()) || pincode.includes(search)
  )
  const toggle = ({ area }) =>
    onChange(selected.includes(area) ? selected.filter(s => s !== area) : [...selected, area])

  return (
    <div className="relative">
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {selected.map(areaName => {
            const found = BENGALURU_AREAS.find(a => a.area === areaName)
            return (
              <span key={areaName} className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                📍 {areaName} {found ? <span className='text-indigo-400'>({found.pincode})</span> : ''}
                <button type="button" onClick={() => onChange(selected.filter(s => s !== areaName))} className="ml-0.5 text-indigo-400 hover:text-red-500">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </span>
            )
          })}
        </div>
      )}
      <button type="button" onClick={() => setIsOpen(p => !p)} className={`${inputClass} flex items-center justify-between text-left`}>
        <span className={selected.length === 0 ? 'text-gray-400' : 'text-gray-800'}>
          {selected.length === 0 ? 'Select service areas…' : `${selected.length} area${selected.length > 1 ? 's' : ''} selected`}
        </span>
        <svg className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/></svg>
      </button>
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-gray-100">
            <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
              <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search area or pincode…"
                className="flex-1 text-sm bg-transparent outline-none text-gray-700 placeholder-gray-400" autoFocus />
            </div>
          </div>
          <div className="max-h-52 overflow-y-auto">
            {filtered.map(loc => {
              const isSel = selected.includes(loc.area)
              return (
                <button key={loc.area} type="button" onClick={() => toggle(loc)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors
                    ${isSel ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
                  <span className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/></svg>
                    <span>{loc.area}</span>
                    <span className="text-xs text-gray-400 font-mono">{loc.pincode}</span>
                  </span>
                  {isSel && <svg className="w-4 h-4 text-indigo-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>}
                </button>
              )
            })}
          </div>
          <div className="px-4 py-2.5 border-t border-gray-100 flex items-center justify-between bg-gray-50">
            <span className="text-xs text-gray-400">{filtered.length} locations · {selected.length} selected</span>
            <button type="button" onClick={() => setIsOpen(false)} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">Done ✓</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Default sub-field states ─────────────────────────────────────────────────
const defaultDeepCleaning = { bathroomCleaning: false, clothesIroning: false, clothesWashingByHand: false, clothesWashByMachine: false, dusting: false, floorCleaning: false, groceryShopping: false, vacuumCleaning: false, utensilCleaning: false }
const defaultCook         = { cookVeg: false, cookNonVeg: false, cookSouthIndian: false, cookNorthIndian: false, cookBoth: false, specialDishes: '' }
const defaultBabysitter   = { babyBathing: false, babyMassage: false, changingDiaper: false, cleaningBabyUtensils: false, feeding: false, motherMassage: false, preparingBabyFood: false, preparingBabyForSleep: false, prepareBabyForWalk: false, washingBabyClothes: false, japaCare: false, canHandleTwins: false, youngestBabyAgeMonths: 2 }

// ── Helper to seed state from existing doctor object ────────────────────────
const seedFromDoctor = (doc) => {
  const toArr = (v) => { if (!v) return []; if (Array.isArray(v)) return v; try { return JSON.parse(v) } catch { return [v] } }
  const ck = doc.cookDetails        || {}
  const dc = doc.deepCleaningDetails || {}
  const bs = doc.babySitterDetails   || {}
  return {
    name:        doc.name        || '',
    email:       doc.email       || '',
    degree:      doc.degree      || '',
    experience:  doc.experience  || '1 Year',
    about:       doc.about       || '',
    address1:    doc.address?.line1 || '',
    address2:    doc.address?.line2 || '',
    phone:       doc.phone       || '',
    gender:      doc.gender      || '',
    dob:         doc.dob         || '',
    religion:    doc.religion    || '',
    workStart:   doc.workingHours?.start || '08:00',
    workEnd:     doc.workingHours?.end   || '20:00',
    languages:   (doc.languages || []).join(', '),
    serviceAreas: toArr(doc.serviceAreas),
    backgroundCheck: doc.backgroundCheck || 'Pending',
    specialities:    toArr(doc.speciality),
    deepCleaning: {
      bathroomCleaning:     !!dc.bathroomCleaning,
      clothesIroning:       !!dc.clothesIroning,
      clothesWashingByHand: !!dc.clothesWashingByHand,
      clothesWashByMachine: !!dc.clothesWashByMachine,
      dusting:              !!dc.dusting,
      floorCleaning:        !!dc.floorCleaning,
      groceryShopping:      !!dc.groceryShopping,
      vacuumCleaning:       !!dc.vacuumCleaning,
      utensilCleaning:      !!dc.utensilCleaning,
    },
    cook: {
      cookVeg:         !!ck.veg,
      cookNonVeg:      !!ck.nonVeg,
      cookSouthIndian: !!ck.southIndian,
      cookNorthIndian: !!ck.northIndian,
      cookBoth:        !!ck.both,
      specialDishes:   (ck.specialDishes || []).join(', '),
    },
    babysitter: {
      babyBathing:           !!bs.babyBathing,
      babyMassage:           !!bs.babyMassage,
      changingDiaper:        !!bs.changingDiaper,
      cleaningBabyUtensils:  !!bs.cleaningBabyUtensils,
      feeding:               !!bs.feeding,
      motherMassage:         !!bs.motherMassage,
      preparingBabyFood:     !!bs.preparingBabyFood,
      preparingBabyForSleep: !!bs.preparingBabyForSleep,
      prepareBabyForWalk:    !!bs.prepareBabyForWalk,
      washingBabyClothes:    !!bs.washingBabyClothes,
      japaCare:              !!bs.japaCare,
      canHandleTwins:        !!bs.canHandleTwins,
      youngestBabyAgeMonths: bs.youngestBabyAgeMonths ?? 2,
    },
  }
}

// ════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ════════════════════════════════════════════════════════════════════════════
/**
 * Usage:
 *   <EditDoctor doctor={doctorObject} onSuccess={() => { getAllDoctors(); setEditing(null) }} onCancel={() => setEditing(null)} />
 *
 * Props:
 *   doctor    — the full doctor/helper object from MongoDB
 *   onSuccess — called after successful save
 *   onCancel  — called when user clicks Cancel
 */
const EditDoctor = ({ doctor, onSuccess, onCancel }) => {
  const { backendUrl } = useContext(AppContext)
  const { aToken }     = useContext(AdminContext)

  // ── Seed all state from the existing doctor ──────────────────
  const seed = seedFromDoctor(doctor)

  const [docImg,       setDocImg]       = useState(null)   // null = no new image
  const [name,         setName]         = useState(seed.name)
  const [email,        setEmail]        = useState(seed.email)
  const [degree,       setDegree]       = useState(seed.degree)
  const [experience,   setExperience]   = useState(seed.experience)
  const [about,        setAbout]        = useState(seed.about)
  const [address1,     setAddress1]     = useState(seed.address1)
  const [address2,     setAddress2]     = useState(seed.address2)
  const [phone,        setPhone]        = useState(seed.phone)
  const [gender,       setGender]       = useState(seed.gender)
  const [dob,          setDob]          = useState(seed.dob)
  const [religion,     setReligion]     = useState(seed.religion)
  const [workStart,    setWorkStart]    = useState(seed.workStart)
  const [workEnd,      setWorkEnd]      = useState(seed.workEnd)
  const [languages,    setLanguages]    = useState(seed.languages)
  const [serviceAreas, setServiceAreas] = useState(seed.serviceAreas)
  const [backgroundCheck, setBackgroundCheck] = useState(seed.backgroundCheck)
  const [specialities, setSpecialities] = useState(seed.specialities)
  const [deepCleaning, setDeepCleaning] = useState(seed.deepCleaning)
  const [cook,         setCook]         = useState(seed.cook)
  const [babysitter,   setBabysitter]   = useState(seed.babysitter)
  const [loading,      setLoading]      = useState(false)

  const toggleDeep = (key) => setDeepCleaning(p => ({ ...p, [key]: !p[key] }))
  const toggleCook = (key) => setCook(p => ({ ...p, [key]: !p[key] }))
  const toggleBaby = (key) => setBabysitter(p => ({ ...p, [key]: !p[key] }))
  const handlePhone = (e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))

  const primarySpec = specialities[0] || 'Cook'
  const badge = specialityMeta[primarySpec] || { icon: '👤', color: '#4f46e5', bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' }

  const hasSpec  = (s) => specialities.includes(s)
  const showCook = hasSpec('Cook')
  const showMaid = hasSpec('House Maid') || hasSpec('Living Maid')
  const showBaby = hasSpec('Babysitter') || hasSpec('Newborn Baby Care')
  const showCare = hasSpec('Senior Citizen Care') || hasSpec('Pet Care') || hasSpec('Patient Caretaker')

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    if (specialities.length === 0) return toast.error('Please select at least one service type')
    if (phone && phone.length !== 10) return toast.error('Phone must be exactly 10 digits')

    try {
      setLoading(true)
      const formData = new FormData()

      if (docImg) formData.append('image', docImg)

      formData.append('name',        name)
      formData.append('email',       email)
      formData.append('experience',  experience)
      formData.append('about',       about)
      formData.append('speciality',  JSON.stringify(specialities))
      formData.append('degree',      degree)
      formData.append('address',     JSON.stringify({ line1: address1, line2: address2 }))
      formData.append('phone',       phone)
      formData.append('gender',      gender)
      formData.append('dob',         dob)
      formData.append('religion',    religion)
      formData.append('workingHours',JSON.stringify({ start: workStart, end: workEnd }))
      formData.append('languages',   JSON.stringify(languages.split(',').map(l => l.trim()).filter(Boolean)))
      formData.append('serviceAreas',JSON.stringify(serviceAreas))
      formData.append('backgroundCheck', backgroundCheck)

      Object.entries(deepCleaning).forEach(([k, v]) => formData.append(k, v))

      formData.append('cookVeg',         cook.cookVeg)
      formData.append('cookNonVeg',      cook.cookNonVeg)
      formData.append('cookSouthIndian', cook.cookSouthIndian)
      formData.append('cookNorthIndian', cook.cookNorthIndian)
      formData.append('cookBoth',        cook.cookBoth)
      formData.append('specialDishes',   JSON.stringify(cook.specialDishes.split(',').map(d => d.trim()).filter(Boolean)))

      const babyKeys = ['babyBathing','babyMassage','changingDiaper','cleaningBabyUtensils','feeding','motherMassage','preparingBabyFood','preparingBabyForSleep','prepareBabyForWalk','washingBabyClothes','japaCare','canHandleTwins']
      babyKeys.forEach(k => formData.append(k, babysitter[k]))
      formData.append('youngestBabyAgeMonths', babysitter.youngestBabyAgeMonths)

      const { data } = await axios.put(
        `${backendUrl}/api/admin/edit-doctor/${doctor._id}`,
        formData,
        { headers: { aToken } }
      )
      if (data.success) { toast.success(data.message); onSuccess?.() }
      else toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  let sectionNum = 0
  const nextSection = () => { sectionNum++; return sectionNum }

  return (
    <div className='w-full min-h-screen bg-gray-50'>
      <div className='w-full px-4 sm:px-6 lg:px-8 py-6'>

        {/* Header */}
        <div className='mb-6 flex items-center justify-between gap-3'>
          <div className='flex items-center gap-3'>
            <div className='w-1 h-8 bg-indigo-500 rounded-full'></div>
            <div>
              <h1 className='text-xl sm:text-2xl font-bold text-gray-800'>Edit Helper</h1>
              <p className='text-gray-400 text-xs sm:text-sm mt-0.5'>Updating profile for <strong>{doctor.name}</strong></p>
            </div>
          </div>
          <button type="button" onClick={onCancel}
            className='inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800 px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-all'>
            <svg className='w-4 h-4' fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
            Cancel
          </button>
        </div>

        <form onSubmit={onSubmitHandler} className='w-full'>
          <div className='bg-white rounded-2xl shadow-sm border border-gray-100 w-full'>

            {/* Upload Banner */}
            <div className='rounded-t-2xl px-6 sm:px-8 py-6' style={{ background: `linear-gradient(135deg, ${badge.color}dd, ${badge.color})` }}>
              <div className='flex flex-col sm:flex-row items-center gap-5'>
                <label htmlFor="edit-doc-img" className='relative group cursor-pointer flex-shrink-0'>
                  <div className='w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-white/20 border-2 border-white/50 group-hover:border-white transition-all duration-200 flex items-center justify-center'>
                    {docImg
                      ? <img className='w-full h-full object-cover' src={URL.createObjectURL(docImg)} alt="Preview" />
                      : <img className='w-full h-full object-cover' src={doctor.image} alt={doctor.name} />
                    }
                  </div>
                  <div className='absolute -bottom-1.5 -right-1.5 bg-white rounded-full w-6 h-6 flex items-center justify-center shadow-md' style={{ color: badge.color }}>
                    <svg className='w-3 h-3' fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </div>
                </label>
                <input onChange={e => setDocImg(e.target.files[0])} type="file" id="edit-doc-img" accept="image/*" hidden />
                <div className='text-center sm:text-left'>
                  <p className='text-white font-semibold text-base sm:text-lg'>{docImg ? 'New Photo Selected ✓' : 'Click to change photo'}</p>
                  <p className='text-white/70 text-xs sm:text-sm mt-0.5'>{docImg ? docImg.name : 'Leave unchanged to keep current photo'}</p>
                  <div className='flex flex-wrap gap-1.5 mt-2'>
                    {specialities.map(s => {
                      const m = specialityMeta[s]
                      return <span key={s} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold ${m.bg} ${m.text} ${m.border}`}>{m.icon} {s}</span>
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Form Body */}
            <div className='px-6 sm:px-8 lg:px-10 py-8 w-full space-y-10'>

              {/* ── 1. Personal Info ── */}
              <div>
                <SectionHeader num={nextSection()} title="Personal Information" />
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4'>
                  <div>
                    <label className={labelClass}>Full Name <span className='text-red-400'>*</span></label>
                    <input onChange={e => setName(e.target.value)} value={name} className={inputClass} type="text" placeholder='e.g. Priya Sharma' required />
                  </div>
                  <div>
                    <label className={labelClass}>Email Address <span className='text-red-400'>*</span></label>
                    <input onChange={e => setEmail(e.target.value)} value={email} className={inputClass} type="email" required />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Phone Number
                      {phone.length > 0 && phone.length < 10 && <span className='ml-2 text-xs text-red-400 font-semibold'>{10 - phone.length} more digits</span>}
                      {phone.length === 10 && <span className='ml-2 text-xs text-green-500 font-semibold'>✓ Valid</span>}
                    </label>
                    <input value={phone} onChange={handlePhone}
                      className={`${inputClass} ${phone.length > 0 && phone.length < 10 ? 'border-red-300 focus:ring-red-400' : ''}`}
                      type="tel" inputMode="numeric" placeholder='10-digit mobile number' maxLength={10} />
                  </div>
                  <div>
                    <label className={labelClass}>Gender</label>
                    <select onChange={e => setGender(e.target.value)} value={gender} className={selectClass}>
                      <option value=''>Select Gender</option>
                      <option value='Male'>Male</option>
                      <option value='Female'>Female</option>
                      <option value='Other'>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Date of Birth</label>
                    <input onChange={e => setDob(e.target.value)} value={dob} className={inputClass} type="date" />
                  </div>
                  <div>
                    <label className={labelClass}>Religion</label>
                    <select onChange={e => setReligion(e.target.value)} value={religion} className={selectClass}>
                      <option value=''>Select Religion</option>
                      {RELIGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* ── 2. Professional Details ── */}
              <div>
                <SectionHeader num={nextSection()} title="Professional Details" />
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4'>
                  <div className='sm:col-span-2'>
                    <label className={labelClass}>Service Type(s) <span className='text-red-400'>*</span> <span className='ml-2 text-xs text-gray-400 font-normal'>Select all that apply</span></label>
                    <SpecialityPicker selected={specialities} onChange={setSpecialities} />
                  </div>
                  <div>
                    <label className={labelClass}>Experience</label>
                    <select onChange={e => setExperience(e.target.value)} value={experience} className={selectClass}>
                      {['1','2','3','4','5','6','7','8','9'].map(y => (
                        <option key={y} value={`${y} Year`}>{y} Year{y !== '1' ? 's' : ''}</option>
                      ))}
                      <option value="10 Year">10+ Years</option>
                    </select>
                  </div>
                  <div className='sm:col-span-2'>
                    <label className={labelClass}>Qualification / Certification</label>
                    <input onChange={e => setDegree(e.target.value)} value={degree} className={inputClass} type="text" placeholder='e.g. Food Safety Cert, First Aid Trained' />
                  </div>
                </div>
              </div>

              {/* ── Cook ── */}
              {showCook && (
                <div className='border border-orange-100 rounded-xl p-5 bg-orange-50/40'>
                  <SectionHeader num={nextSection()} title="Cook — Service Details" icon="🍳" />
                  <p className='text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3'>Diet Type</p>
                  <div className='flex flex-wrap gap-2 mb-5'>
                    <CheckTile label='🥦 Vegetarian'     checked={cook.cookVeg}    onChange={() => toggleCook('cookVeg')} />
                    <CheckTile label='🍗 Non-Vegetarian' checked={cook.cookNonVeg} onChange={() => toggleCook('cookNonVeg')} />
                  </div>
                  <p className='text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3'>Cuisine</p>
                  <div className='flex flex-wrap gap-2 mb-5'>
                    <CheckTile label='🌴 South Indian' checked={cook.cookSouthIndian} onChange={() => toggleCook('cookSouthIndian')} />
                    <CheckTile label='🌾 North Indian' checked={cook.cookNorthIndian} onChange={() => toggleCook('cookNorthIndian')} />
                    <CheckTile label='🍽️ Both'          checked={cook.cookBoth}       onChange={() => toggleCook('cookBoth')} />
                  </div>
                  <div>
                    <label className={labelClass}>Special Dishes (comma-separated)</label>
                    <input onChange={e => setCook(p => ({ ...p, specialDishes: e.target.value }))} value={cook.specialDishes}
                      className={inputClass} type='text' placeholder='e.g. Dosa, Biryani, Roti, Sambar' />
                  </div>
                </div>
              )}

              {/* ── Maid ── */}
              {showMaid && (
                <div className='border border-purple-100 rounded-xl p-5 bg-purple-50/40'>
                  <SectionHeader num={nextSection()} title="Maid — Services Offered" icon="🧹" />
                  <div className='grid grid-cols-2 sm:grid-cols-3 gap-2'>
                    <CheckTile label='🚿 Bathroom Cleaning'  checked={deepCleaning.bathroomCleaning}     onChange={() => toggleDeep('bathroomCleaning')} />
                    <CheckTile label='👔 Clothes Ironing'    checked={deepCleaning.clothesIroning}       onChange={() => toggleDeep('clothesIroning')} />
                    <CheckTile label='🤲 Hand Washing'       checked={deepCleaning.clothesWashingByHand} onChange={() => toggleDeep('clothesWashingByHand')} />
                    <CheckTile label='🫧 Machine Washing'    checked={deepCleaning.clothesWashByMachine} onChange={() => toggleDeep('clothesWashByMachine')} />
                    <CheckTile label='🪟 Dusting'            checked={deepCleaning.dusting}              onChange={() => toggleDeep('dusting')} />
                    <CheckTile label='🧺 Floor Cleaning'     checked={deepCleaning.floorCleaning}        onChange={() => toggleDeep('floorCleaning')} />
                    <CheckTile label='🛒 Grocery Shopping'   checked={deepCleaning.groceryShopping}      onChange={() => toggleDeep('groceryShopping')} />
                    <CheckTile label='🌀 Vacuum Cleaning'    checked={deepCleaning.vacuumCleaning}       onChange={() => toggleDeep('vacuumCleaning')} />
                    <CheckTile label='🍳 Utensil Cleaning'   checked={deepCleaning.utensilCleaning}      onChange={() => toggleDeep('utensilCleaning')} />
                  </div>
                </div>
              )}

              {/* ── Babysitter ── */}
              {showBaby && (
                <div className='border border-pink-100 rounded-xl p-5 bg-pink-50/40'>
                  <SectionHeader num={nextSection()} title="Baby Care — Service Details" icon="🍼" />
                  <div className='grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5'>
                    <CheckTile label='🛁 Baby Bathing'          checked={babysitter.babyBathing}           onChange={() => toggleBaby('babyBathing')} />
                    <CheckTile label='💆 Baby Massage'          checked={babysitter.babyMassage}           onChange={() => toggleBaby('babyMassage')} />
                    <CheckTile label='🩹 Changing Diaper'       checked={babysitter.changingDiaper}        onChange={() => toggleBaby('changingDiaper')} />
                    <CheckTile label='🍼 Feeding'               checked={babysitter.feeding}               onChange={() => toggleBaby('feeding')} />
                    <CheckTile label='🍲 Preparing Baby Food'   checked={babysitter.preparingBabyFood}     onChange={() => toggleBaby('preparingBabyFood')} />
                    <CheckTile label='😴 Baby to Sleep'         checked={babysitter.preparingBabyForSleep} onChange={() => toggleBaby('preparingBabyForSleep')} />
                    <CheckTile label='🚶 Baby for Walk'         checked={babysitter.prepareBabyForWalk}    onChange={() => toggleBaby('prepareBabyForWalk')} />
                    <CheckTile label='👕 Washing Baby Clothes'  checked={babysitter.washingBabyClothes}    onChange={() => toggleBaby('washingBabyClothes')} />
                    <CheckTile label='🫙 Cleaning Utensils'     checked={babysitter.cleaningBabyUtensils}  onChange={() => toggleBaby('cleaningBabyUtensils')} />
                    <CheckTile label='💆‍♀️ Mother Massage'      checked={babysitter.motherMassage}         onChange={() => toggleBaby('motherMassage')} />
                    <CheckTile label='🌸 Japa Care'             checked={babysitter.japaCare}              onChange={() => toggleBaby('japaCare')} />
                    <CheckTile label='👶👶 Can Handle Twins'    checked={babysitter.canHandleTwins}        onChange={() => toggleBaby('canHandleTwins')} />
                  </div>
                  <div className='sm:w-1/2'>
                    <label className={labelClass}>Youngest Baby Accepted (months)</label>
                    <input type='number' min={0} max={24} value={babysitter.youngestBabyAgeMonths}
                      onChange={e => setBabysitter(p => ({ ...p, youngestBabyAgeMonths: Number(e.target.value) }))}
                      className={inputClass} placeholder='e.g. 2' />
                  </div>
                </div>
              )}

              {showCare && (
                <div className='border border-green-100 rounded-xl p-5 bg-green-50/40'>
                  <SectionHeader num={nextSection()} title="Care Role Details" icon="🤝" />
                  <p className='text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3'>
                    For <strong>{specialities.filter(s => ['Senior Citizen Care','Pet Care','Patient Caretaker'].includes(s)).join(', ')}</strong>:
                    Add specific care activities in the <em>About</em> section below.
                  </p>
                </div>
              )}

              {/* ── Service Preferences ── */}
              <div>
                <SectionHeader num={nextSection()} title="Service Preferences" />
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4'>
                  <div>
                    <label className={labelClass}>Working Hours — Start</label>
                    <input onChange={e => setWorkStart(e.target.value)} value={workStart} className={inputClass} type="time" />
                  </div>
                  <div>
                    <label className={labelClass}>Working Hours — End</label>
                    <input onChange={e => setWorkEnd(e.target.value)} value={workEnd} className={inputClass} type="time" />
                  </div>
                  <div>
                    <label className={labelClass}>Languages Spoken</label>
                    <input onChange={e => setLanguages(e.target.value)} value={languages} className={inputClass} type="text" placeholder='e.g. Kannada, Hindi, English' />
                    <p className='text-xs text-gray-400 mt-1'>Separate with commas</p>
                  </div>
                  <div>
                    <label className={labelClass}>Background Check Status</label>
                    <select onChange={e => setBackgroundCheck(e.target.value)} value={backgroundCheck} className={selectClass}>
                      <option value="Pending">⏳ Pending</option>
                      <option value="Cleared">✅ Cleared</option>
                      <option value="Failed">❌ Failed</option>
                    </select>
                  </div>
                  <div className='sm:col-span-2'>
                    <label className={labelClass}>Service Areas <span className='ml-2 text-xs text-gray-400 font-normal'>Area + Pincode</span></label>
                    <ServiceAreaSelector selected={serviceAreas} onChange={setServiceAreas} />
                  </div>
                </div>
              </div>

              {/* ── Address ── */}
              <div>
                <SectionHeader num={nextSection()} title="Service Address" />
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4'>
                  <div>
                    <label className={labelClass}>Address Line 1</label>
                    <input onChange={e => setAddress1(e.target.value)} value={address1} className={inputClass} type="text" placeholder='Street, Building No.' />
                  </div>
                  <div>
                    <label className={labelClass}>Address Line 2</label>
                    <input onChange={e => setAddress2(e.target.value)} value={address2} className={inputClass} type="text" placeholder='City, State, ZIP' />
                  </div>
                </div>
              </div>

              {/* ── About ── */}
              <div>
                <SectionHeader num={nextSection()} title="About the Helper" />
                <textarea onChange={e => setAbout(e.target.value)} value={about} className={`${inputClass} resize-none`} rows={5}
                  placeholder='Describe the helper — skills, experience highlights, care style...' />
              </div>

              {/* ── Submit ── */}
              <div className='flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-100'>
                <button type="button" onClick={onCancel}
                  className='w-full sm:w-auto inline-flex items-center justify-center gap-2 text-gray-600 font-semibold text-sm px-8 py-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-all'>
                  Cancel
                </button>
                <button type='submit' disabled={loading}
                  className='w-full sm:w-auto inline-flex items-center justify-center gap-2 text-white font-semibold text-sm px-10 py-3 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed'
                  style={{ background: `linear-gradient(135deg, ${badge.color}dd, ${badge.color})` }}>
                  {loading
                    ? <><svg className='animate-spin w-4 h-4' fill="none" viewBox="0 0 24 24"><circle className='opacity-25' cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className='opacity-75' fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Saving…</>
                    : <><svg className='w-4 h-4' fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Save Changes</>
                  }
                </button>
              </div>

            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditDoctor