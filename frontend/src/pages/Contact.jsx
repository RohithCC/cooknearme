import React, { useState } from 'react'
import { assets } from '../assets/assets'

const CONTACT_DETAILS = [
    {
        icon: '📍',
        label: 'Office Address',
        lines: [
            'No 9, Amrita College road off Sarjapura',
            'road, Carmelaram Post Kodathi, near',
            'Wipro ltd, bengaluru 560035',
            'Bengaluru - 560035, Karnataka, India',
        ],
        color: 'bg-red-50 text-red-600 border-red-100',
    },
    {
        icon: '📞',
        label: 'Phone',
        lines: ['+91-9036503983'],
        color: 'bg-green-50 text-green-600 border-green-100',
        href: 'tel:+9036503983',
    },
    {
        icon: '✉️',
        label: 'Email',
        lines: ['Puneetharadhya83@gmail.com'],
        color: 'bg-blue-50 text-blue-600 border-blue-100',
        href: 'mailto:Puneetharadhya83@gmail.com',
    },
    {
        icon: '🕐',
        label: 'Working Hours',
        lines: ['Mon – Sat: 8:00 AM – 8:00 PM', 'Sunday: 9:00 AM – 5:00 PM'],
        color: 'bg-purple-50 text-purple-600 border-purple-100',
    },
]

const Contact = () => {
    const [form, setForm]     = useState({ name: '', email: '', phone: '', subject: '', message: '' })
    const [sent, setSent]     = useState(false)
    const [loading, setLoading] = useState(false)

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = e => {
        e.preventDefault()
        setLoading(true)
        // Simulate send
        setTimeout(() => { setLoading(false); setSent(true) }, 1200)
    }

    const inputClass = 'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 bg-gray-50 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200'
    const labelClass = 'block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5'

    return (
        <div className="min-h-screen bg-gray-50">

            {/* ── Hero ── */}
            <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white py-14 px-4 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-80 h-80 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3 pointer-events-none" />
                <p className="text-xs uppercase tracking-widest text-blue-200 font-semibold mb-3">Get In Touch</p>
                <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">
                    Contact <span className="text-yellow-300">Us</span>
                </h1>
                <p className="text-blue-100 text-sm max-w-md mx-auto">
                    Have a question, feedback, or want to partner with us? We'd love to hear from you.
                </p>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* ── LEFT: Office Info ── */}
                    <div className="lg:w-2/5 space-y-5">

                        {/* Image */}
                        <div className="rounded-3xl overflow-hidden shadow-md">
                            <img
                                src={assets.contact_image}
                                alt="contact cook near me"
                                className="w-full h-56 object-cover"
                            />
                        </div>

                        {/* Contact detail cards */}
                        {CONTACT_DETAILS.map((item, i) => (
                            <div key={i} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex items-start gap-4">
                                <div className={`w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center text-xl border ${item.color}`}>
                                    {item.icon}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">{item.label}</p>
                                    {item.href ? (
                                        <a href={item.href} className="text-sm text-blue-600 hover:underline font-medium">
                                            {item.lines[0]}
                                        </a>
                                    ) : (
                                        item.lines.map((line, j) => (
                                            <p key={j} className="text-sm text-gray-700 leading-relaxed">{line}</p>
                                        ))
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Social links */}
                        <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Follow Us</p>
                            <div className="flex gap-3">
                                {[
                                    { label: 'Instagram', icon: '📸', href: '#' },
                                    { label: 'LinkedIn',  icon: '💼', href: '#' },
                                    { label: 'Twitter',   icon: '🐦', href: '#' },
                                    { label: 'WhatsApp',  icon: '💬', href: '#' },
                                ].map((s, i) => (
                                    <a key={i} href={s.href}
                                        className="flex flex-col items-center gap-1 flex-1 py-2.5 rounded-xl bg-gray-50 hover:bg-blue-50 hover:text-blue-600 transition-all text-xs font-medium text-gray-600 border border-gray-100"
                                    >
                                        <span className="text-lg">{s.icon}</span>
                                        <span>{s.label}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ── RIGHT: Message Form + Careers ── */}
                    <div className="flex-1 space-y-6">

                        {/* Contact Form */}
                        <div className="bg-white border border-gray-100 rounded-3xl shadow-sm p-6 sm:p-8">
                            <div className="flex items-center gap-2 mb-6">
                                <div className="w-1 h-6 bg-blue-500 rounded-full" />
                                <h2 className="font-bold text-gray-800 text-lg">Send Us a Message</h2>
                            </div>

                            {sent ? (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="text-5xl mb-4">✅</div>
                                    <h3 className="font-bold text-gray-800 text-lg mb-1">Message Sent!</h3>
                                    <p className="text-sm text-gray-500">We'll get back to you within 24 hours.</p>
                                    <button
                                        onClick={() => { setSent(false); setForm({ name:'', email:'', phone:'', subject:'', message:'' }) }}
                                        className="mt-5 text-sm text-blue-500 hover:text-blue-700 font-medium"
                                    >
                                        Send another message
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>Full Name <span className="text-red-400">*</span></label>
                                            <input name="name" value={form.name} onChange={handleChange} className={inputClass} type="text" placeholder="e.g. Rohith Kumar" required />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Email Address <span className="text-red-400">*</span></label>
                                            <input name="email" value={form.email} onChange={handleChange} className={inputClass} type="email" placeholder="you@example.com" required />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Phone Number</label>
                                            <input name="phone" value={form.phone} onChange={handleChange} className={inputClass} type="tel" placeholder="+91-9876543210" />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Subject <span className="text-red-400">*</span></label>
                                            <select name="subject" value={form.subject} onChange={handleChange} required
                                                className={inputClass + ' cursor-pointer'}
                                            >
                                                <option value="">Select a subject</option>
                                                <option>Booking Support</option>
                                                <option>Helper Registration</option>
                                                <option>Complaint / Feedback</option>
                                                <option>Partnership</option>
                                                <option>Careers</option>
                                                <option>Other</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className={labelClass}>Message <span className="text-red-400">*</span></label>
                                        <textarea
                                            name="message" value={form.message} onChange={handleChange}
                                            className={`${inputClass} resize-none`} rows={5}
                                            placeholder="Tell us how we can help you..."
                                            required
                                        />
                                    </div>

                                    <div className="flex items-center justify-between pt-2">
                                        <p className="text-xs text-gray-400">
                                            Fields marked <span className="text-red-400 font-semibold">*</span> are required
                                        </p>
                                        <button
                                            type="submit" disabled={loading}
                                            className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold text-sm px-8 py-3 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
                                        >
                                            {loading ? (
                                                <>
                                                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                                                    </svg>
                                                    Sending...
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                                                    </svg>
                                                    Send Message
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* Careers Card */}
                        <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-3xl p-6 sm:p-8 text-white shadow-md">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                                <div>
                                    <p className="text-xs uppercase tracking-widest text-blue-200 font-semibold mb-2">We're Hiring!</p>
                                    <h3 className="text-xl font-extrabold mb-2">Careers at Prism Data Solutions</h3>
                                    <p className="text-blue-100 text-sm leading-relaxed max-w-sm">
                                        Join our growing team and help build Bengaluru's best home services platform.
                                        Opportunities in tech, operations, and customer support.
                                    </p>
                                </div>
                                <a
                                    href="#"
                                    className="flex-shrink-0 inline-flex items-center gap-2 bg-white text-blue-600 font-bold text-sm px-6 py-3 rounded-xl hover:bg-blue-50 transition-all shadow-sm"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                                    </svg>
                                    Explore Jobs
                                </a>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default Contact
