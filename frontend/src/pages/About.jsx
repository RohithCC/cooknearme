import React from 'react'
import { assets } from '../assets/assets'

const STATS = [
    { value: '500+', label: 'Verified Helpers' },
    { value: '10K+', label: 'Happy Bookings'   },
    { value: '4.8★', label: 'Average Rating'   },
    { value: '5',    label: 'Service Types'    },
]

const WHY_CHOOSE = [
    {
        icon: '🛡️',
        title: 'Verified Professionals',
        desc: 'Every cook, maid, and service provider is background-checked and ID-verified before joining our platform.',
        color: 'bg-blue-50 text-blue-600 border-blue-100',
    },
    {
        icon: '📅',
        title: 'Flexible Bookings',
        desc: 'Book hourly, daily, or subscribe for regular services. Choose your preferred date, time, and frequency.',
        color: 'bg-green-50 text-green-600 border-green-100',
    },
    {
        icon: '🔍',
        title: 'Smart Selection',
        desc: 'Filter by ratings, price, area, gender, language, and availability to find your perfect match.',
        color: 'bg-purple-50 text-purple-600 border-purple-100',
    },
    {
        icon: '⭐',
        title: 'Rated & Reviewed',
        desc: 'Read genuine reviews from real customers before booking. Transparency you can trust.',
        color: 'bg-yellow-50 text-yellow-600 border-yellow-100',
    },
    {
        icon: '💰',
        title: 'Transparent Pricing',
        desc: 'No hidden charges. See clear pricing upfront with subscription plans that fit every budget.',
        color: 'bg-orange-50 text-orange-600 border-orange-100',
    },
    {
        icon: '🚀',
        title: 'Quick Booking',
        desc: 'Book a helper in under 2 minutes. Instant confirmation with real-time slot availability.',
        color: 'bg-pink-50 text-pink-600 border-pink-100',
    },
]

const SERVICES = [
    { icon: '🍳', label: 'Cook',         desc: 'Daily meals, special occasions, hourly cooking'  },
    { icon: '🧹', label: 'Maid',         desc: 'House cleaning, sweeping, mopping, utensils'     },
    { icon: '🍼', label: 'Babysitter',   desc: 'Childcare, playtime, school pickup assistance'   },
    { icon: '✨', label: 'Deep Cleaner', desc: 'Deep house cleaning, post-event, move-in/out'    },
    { icon: '🤝', label: 'Parent Care',  desc: 'Elderly care, medication reminders, companionship'},
]

const About = () => {
    return (
        <div className="min-h-screen bg-gray-50">

            {/* ══ HERO ══════════════════════════════════════════════════ */}
            <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white py-16 px-4 sm:px-8 text-center relative overflow-hidden">
                {/* Decorative circles */}
                <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3 pointer-events-none" />

                <p className="text-sm uppercase tracking-widest text-blue-200 font-semibold mb-3">Who We Are</p>
                <h1 className="text-3xl sm:text-5xl font-extrabold mb-4 leading-tight">
                    About <span className="text-yellow-300">Cook Near Me</span>
                </h1>
                <p className="text-blue-100 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                    Bengaluru's most trusted platform to discover, book, and manage verified home service professionals.
                </p>
            </div>

            {/* ══ STATS ═════════════════════════════════════════════════ */}
            <div className="max-w-5xl mx-auto px-4 sm:px-8 mt-8">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {STATS.map((s, i) => (
                        <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 py-5 text-center">
                            <p className="text-2xl sm:text-3xl font-extrabold text-blue-600">{s.value}</p>
                            <p className="text-xs text-gray-500 mt-1 font-medium">{s.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ══ ABOUT CONTENT ═════════════════════════════════════════ */}
            <div className="max-w-5xl mx-auto px-4 sm:px-8 py-14">
                <div className="flex flex-col md:flex-row gap-10 items-center">
                    <div className="md:w-2/5 flex-shrink-0">
                        <img
                            src={assets.about_image}
                            alt="about cook near me"
                            className="w-full rounded-3xl shadow-lg object-cover"
                        />
                    </div>

                    <div className="flex-1 space-y-5 text-gray-600 text-sm leading-7">
                        <div>
                            <p className="text-xs uppercase tracking-widest text-blue-500 font-semibold mb-2">Our Story</p>
                            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 leading-snug">
                                Simplifying Home Services <br className="hidden sm:block" />in Bengaluru
                            </h2>
                        </div>

                        <p>
                            Welcome to <strong className="text-gray-800">Cook Near Me</strong>, your trusted platform to book professional cooks and home service providers across Bengaluru.
                            We make it simple and convenient to find verified cooks, maids, cleaners, and caretakers near your location.
                        </p>

                        <p>
                            Our platform allows you to book services based on your preferred date, time, and requirements.
                            Whether you need a cook for daily meals, hourly cooking, or special occasions, Cook Near Me connects you with
                            skilled professionals quickly and easily.
                        </p>

                        <p>
                            All our service providers are carefully verified to ensure safety, reliability, and quality service.
                            You can choose based on ratings, reviews, pricing, availability, language, and service area.
                        </p>

                        <div className="pt-2 border-t border-gray-100">
                            <p className="font-bold text-gray-800 mb-2 text-base">🎯 Our Vision</p>
                            <p>
                                To simplify everyday living by providing a seamless way to book trusted home services.
                                We aim to become the most reliable platform in Bengaluru for hiring cooks and household professionals
                                with flexible booking and subscription options.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ══ SERVICES WE OFFER ═════════════════════════════════════ */}
            <div className="bg-white py-14 px-4 sm:px-8">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-10">
                        <p className="text-xs uppercase tracking-widest text-blue-500 font-semibold mb-2">What We Offer</p>
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Our Services</h2>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                        {SERVICES.map((s, i) => (
                            <div key={i} className="flex flex-col items-center text-center bg-gray-50 hover:bg-blue-50 border border-gray-100 hover:border-blue-200 rounded-2xl p-5 transition-all duration-300 cursor-pointer group">
                                <span className="text-4xl mb-3">{s.icon}</span>
                                <p className="font-bold text-gray-800 text-sm group-hover:text-blue-700">{s.label}</p>
                                <p className="text-xs text-gray-400 mt-1 leading-relaxed">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ══ WHY CHOOSE US ═════════════════════════════════════════ */}
            <div className="max-w-5xl mx-auto px-4 sm:px-8 py-14">
                <div className="text-center mb-10">
                    <p className="text-xs uppercase tracking-widest text-blue-500 font-semibold mb-2">Our Strengths</p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
                        Why Choose <span className="text-blue-600">Us</span>
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {WHY_CHOOSE.map((item, i) => (
                        <div
                            key={i}
                            className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
                        >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 border ${item.color}`}>
                                {item.icon}
                            </div>
                            <h3 className="font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">{item.title}</h3>
                            <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ══ CTA BANNER ════════════════════════════════════════════ */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 mx-4 sm:mx-8 lg:mx-auto max-w-5xl rounded-3xl p-8 sm:p-12 mb-14 text-center text-white shadow-lg">
                <h3 className="text-2xl sm:text-3xl font-extrabold mb-3">Ready to Book a Helper?</h3>
                <p className="text-blue-100 text-sm sm:text-base mb-6 max-w-md mx-auto">
                    Browse through verified professionals and book in under 2 minutes.
                </p>
                <a
                    href="/doctors"
                    className="inline-flex items-center gap-2 bg-white text-blue-600 font-bold px-8 py-3 rounded-full hover:bg-blue-50 transition-all duration-200 shadow-md text-sm"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                    Find Helpers Near You
                </a>
            </div>

        </div>
    )
}

export default About
