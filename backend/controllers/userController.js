import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";
import userModel from "../models/userModel.js";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import subscriptionModel from "../models/subscriptionmodel.js";
import { v2 as cloudinary } from 'cloudinary'
import stripe from "stripe";
import razorpay from 'razorpay';
import crypto from 'crypto';


// ── Gateway Initialize ───────────────────────────────────────────────
const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY)
const razorpayInstance = new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
})

// ── Subscription Plan Config ─────────────────────────────────────────
const PLAN_CONFIG = {
    Silver: {
        Monthly: { amount: 499,   validityDays: 30,  sessionsLimit: 12,   helpers: '1 Helper',    sessions: '3 Sessions / Week'  },
        Yearly:  { amount: 4999,  validityDays: 365, sessionsLimit: 156,  helpers: '1 Helper',    sessions: '3 Sessions / Week'  },
    },
    Gold: {
        Monthly: { amount: 999,   validityDays: 30,  sessionsLimit: null, helpers: '1–2 Helpers', sessions: 'Daily Sessions'     },
        Yearly:  { amount: 9999,  validityDays: 365, sessionsLimit: null, helpers: '1–2 Helpers', sessions: 'Daily Sessions'     },
    },
    Premium: {
        Monthly: { amount: 1799,  validityDays: 30,  sessionsLimit: null, helpers: '3–4 Helpers', sessions: 'Unlimited Sessions' },
        Yearly:  { amount: 17999, validityDays: 365, sessionsLimit: null, helpers: '3–4 Helpers', sessions: 'Unlimited Sessions' },
    },
}
const PLAN_SERVICES = {
    Silver:  ['👨‍🍳 Cook', '🧹 Maid'],
    Gold:    ['👨‍🍳 Cook', '🧹 Maid', '✨ Cleaner', '👶 Babysitter'],
    Premium: ['👨‍🍳 Cook', '🧹 Maid', '✨ Cleaner', '👶 Babysitter', '🧓 Parent Care'],
}
const PLAN_PERKS = {
    Silver:  ['Background Verified', 'Rated & Reviewed', 'Cancel Anytime'],
    Gold:    ['Priority Matching', 'Replacement Guarantee', 'Dedicated Manager'],
    Premium: ['Same-day Replacement', 'Insurance Covered', 'WhatsApp Support 24/7'],
}
const GST_RATE = 0.18

// ════════════════════════════════════════════════════════════════════
//  EXISTING USER APIs  (zero changes — exactly your original code)
// ════════════════════════════════════════════════════════════════════

// API to register user
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.json({ success: false, message: 'Missing Details' })
        }
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" })
        }
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const userData = { name, email, password: hashedPassword }
        const newUser = new userModel(userData)
        const user = await newUser.save()
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)

        res.json({ success: true, token })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to login user
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: "User does not exist" })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (isMatch) {
            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid credentials" })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get user profile data

// API to get user profile + subscription
const getProfile = async (req, res) => {
    try {
        const { userId } = req.body;

        // Validate userId
        if (!userId) {
            return res.json({
                success: false,
                message: "User ID is required"
            });
        }

        // Fetch user data (exclude password)
        const userData = await userModel
            .findById(userId)
            .select('-password');

        if (!userData) {
            return res.json({
                success: false,
                message: "User not found"
            });
        }

        // Fetch subscription (if exists)
        const subscription = await subscriptionModel.findOne({
            userId: userId
        });

        // Response
        res.json({
            success: true,
            userData,
            subscription: subscription || null   // return null if not found
        });

    } catch (error) {
        console.log(error);
        res.json({
            success: false,
            message: error.message
        });
    }
};


// API to update user profile
const updateProfile = async (req, res) => {
    try {
        const { userId, name, phone, address, dob, gender } = req.body
        const imageFile = req.file

        if (!name || !phone || !dob || !gender) {
            return res.json({ success: false, message: "Data Missing" })
        }

        await userModel.findByIdAndUpdate(userId, { name, phone, address: JSON.parse(address), dob, gender })

        if (imageFile) {
            const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" })
            const imageURL = imageUpload.secure_url
            await userModel.findByIdAndUpdate(userId, { image: imageURL })
        }

        res.json({ success: true, message: 'Profile Updated' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to book appointment
const bookAppointment = async (req, res) => {
    try {
        const { userId, docId, slotDate, slotTime } = req.body
        const docData = await doctorModel.findById(docId).select("-password")

        if (!docData.available) {
            return res.json({ success: false, message: 'Doctor Not Available' })
        }

        let slots_booked = docData.slots_booked

        if (slots_booked[slotDate]) {
            if (slots_booked[slotDate].includes(slotTime)) {
                return res.json({ success: false, message: 'Slot Not Available' })
            } else {
                slots_booked[slotDate].push(slotTime)
            }
        } else {
            slots_booked[slotDate] = []
            slots_booked[slotDate].push(slotTime)
        }

        const userData = await userModel.findById(userId).select("-password")
        delete docData.slots_booked

        const appointmentData = {
            userId, docId, userData, docData,
            amount: docData.fees,
            slotTime, slotDate,
            date: Date.now()
        }

        const newAppointment = new appointmentModel(appointmentData)
        await newAppointment.save()
        await doctorModel.findByIdAndUpdate(docId, { slots_booked })

        res.json({ success: true, message: 'Appointment Booked' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


//search API

// Search Doctors API
const searchDoctors = async (req, res) => {
    try {
        const { area, speciality, minFees, maxFees } = req.query

        let filter = { available: true }

        if (area) {
            filter.$or = [
                { serviceAreas: { $regex: area, $options: "i" } },
                { "address.line1": { $regex: area, $options: "i" } },
                { "address.line2": { $regex: area, $options: "i" } }
            ]
        }

        if (speciality) {
            filter.speciality = { $regex: speciality, $options: "i" }
        }

        if (minFees || maxFees) {
            filter.fees = {}
            if (minFees) filter.fees.$gte = Number(minFees)
            if (maxFees) filter.fees.$lte = Number(maxFees)
        }

        const doctors = await doctorModel
            .find(filter)
            .select("-password")
            .sort({ date: -1 }) // latest first

        res.json({
            success: true,
            count: doctors.length,
            doctors
        })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}



// API to cancel appointment
const cancelAppointment = async (req, res) => {
    try {
        const { userId, appointmentId } = req.body
        const appointmentData = await appointmentModel.findById(appointmentId)

        if (appointmentData.userId !== userId) {
            return res.json({ success: false, message: 'Unauthorized action' })
        }

        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })

        const { docId, slotDate, slotTime } = appointmentData
        const doctorData = await doctorModel.findById(docId)

        let slots_booked = doctorData.slots_booked
        slots_booked[slotDate] = slots_booked[slotDate].filter(e => e !== slotTime)
        await doctorModel.findByIdAndUpdate(docId, { slots_booked })

        res.json({ success: true, message: 'Appointment Cancelled' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get user appointments for frontend my-appointments page
const listAppointment = async (req, res) => {
    try {
        const { userId } = req.body
        const appointments = await appointmentModel.find({ userId })
        res.json({ success: true, appointments })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to make payment of appointment using razorpay
const paymentRazorpay = async (req, res) => {
    try {
        const { appointmentId } = req.body
        const appointmentData = await appointmentModel.findById(appointmentId)

        if (!appointmentData || appointmentData.cancelled) {
            return res.json({ success: false, message: 'Appointment Cancelled or not found' })
        }

        const options = {
            amount: appointmentData.amount * 100,
            currency: process.env.CURRENCY,
            receipt: appointmentId,
        }

        const order = await razorpayInstance.orders.create(options)
        console.log(order)

        res.json({ success: true, order })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to verify payment of razorpay
const verifyRazorpay = async (req, res) => {
    try {
        const { razorpay_order_id } = req.body
        const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id)

        if (orderInfo.status === 'paid') {
            await appointmentModel.findByIdAndUpdate(orderInfo.receipt, { payment: true })
            res.json({ success: true, message: "Payment Successful" })
        } else {
            res.json({ success: false, message: 'Payment Failed' })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to make payment of appointment using Stripe
const paymentStripe = async (req, res) => {
    try {
        const { appointmentId } = req.body
        const { origin } = req.headers

        const appointmentData = await appointmentModel.findById(appointmentId)

        if (!appointmentData || appointmentData.cancelled) {
            return res.json({ success: false, message: 'Appointment Cancelled or not found' })
        }

        const currency = process.env.CURRENCY.toLocaleLowerCase()

        const line_items = [{
            price_data: {
                currency,
                product_data: { name: "Appointment Fees" },
                unit_amount: appointmentData.amount * 100
            },
            quantity: 1
        }]

        const session = await stripeInstance.checkout.sessions.create({
            success_url: `${origin}/verify?success=true&appointmentId=${appointmentData._id}`,
            cancel_url: `${origin}/verify?success=false&appointmentId=${appointmentData._id}`,
            line_items: line_items,
            mode: 'payment',
        })

        res.json({ success: true, session_url: session.url })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const verifyStripe = async (req, res) => {
    try {
        const { appointmentId, success } = req.body

        if (success === "true") {
            await appointmentModel.findByIdAndUpdate(appointmentId, { payment: true })
            return res.json({ success: true, message: 'Payment Successful' })
        }

        res.json({ success: false, message: 'Payment Failed' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// ════════════════════════════════════════════════════════════════════
//  SUBSCRIPTION APIs  (new — same pattern as above)
// ════════════════════════════════════════════════════════════════════

// API to get all subscription plans (public — no auth required)
const getSubscriptionPlans = async (req, res) => {
    try {
        const plans = []

        for (const tier of ['Silver', 'Gold', 'Premium']) {
            for (const billing of ['Monthly', 'Yearly']) {
                const config    = PLAN_CONFIG[tier][billing]
                const gstAmount = Math.round(config.amount * GST_RATE)
                plans.push({
                    tier,
                    billing,
                    baseAmount:    config.amount,
                    gstAmount,
                    totalAmount:   config.amount + gstAmount,
                    validityDays:  config.validityDays,
                    sessionsLimit: config.sessionsLimit,
                    sessions:      config.sessions,
                    helpers:       config.helpers,
                    services:      PLAN_SERVICES[tier],
                    perks:         PLAN_PERKS[tier],
                })
            }
        }

        res.json({ success: true, plans })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to create Razorpay order for subscription plan
const createSubscriptionOrder = async (req, res) => {
    try {
        // userId → auto-injected by authUser middleware from JWT
        const { userId, tier, billing } = req.body

        // Validate tier and billing
        const validTiers    = ['Silver', 'Gold', 'Premium']
        const validBillings = ['Monthly', 'Yearly']

        if (!tier || !billing) {
            return res.json({ success: false, message: 'tier and billing are required' })
        }

        if (!validTiers.includes(tier) || !validBillings.includes(billing)) {
            return res.json({ success: false, message: 'Invalid plan tier or billing cycle' })
        }

        // Fetch user
        const userData = await userModel.findById(userId).select('-password')
        if (!userData) {
            return res.json({ success: false, message: 'User not found' })
        }

        // Block if user already has an active subscription
        const existingActive = await subscriptionModel.findOne({
            userId,
            status:  'active',
            endDate: { $gt: new Date() },
        })

        if (existingActive) {
            return res.json({
                success:     false,
                message:     `You already have an active ${existingActive.tier} plan. It expires on ${existingActive.endDate.toDateString()}.`,
                currentPlan: existingActive,
            })
        }

        // Calculate amounts
        const planConfig  = PLAN_CONFIG[tier][billing]
        const baseAmount  = planConfig.amount
        const gstAmount   = Math.round(baseAmount * GST_RATE)
        const totalAmount = baseAmount + gstAmount

        // Create Razorpay order
        const options = {
            amount:   totalAmount * 100,   // in paise
            currency: process.env.CURRENCY || 'INR',
            receipt:  `sub_${userId}_${Date.now()}`,
            notes: {
                userId:    userId.toString(),
                tier,
                billing,
                userName:  userData.name,
                userEmail: userData.email,
            },
        }

        const order = await razorpayInstance.orders.create(options)
        console.log(order)

        // Save pending subscription record in DB
        const startDate = new Date()
        const endDate   = new Date(startDate)
        endDate.setDate(endDate.getDate() + planConfig.validityDays)

        const newSubscription = new subscriptionModel({
            userId,
            tier,
            billing,
            amount:        baseAmount,
            gstAmount,
            totalAmount,
            currency:      process.env.CURRENCY || 'INR',
            startDate,
            endDate,
            validityDays:  planConfig.validityDays,
            sessionsLimit: planConfig.sessionsLimit,
            planSnapshot: {
                sessions: planConfig.sessions,
                helpers:  planConfig.helpers,
                services: PLAN_SERVICES[tier],
                perks:    PLAN_PERKS[tier],
            },
            payment:         false,
            paymentMethod:   'Razorpay',
            razorpayOrderId: order.id,
            status:          'pending',
            userData:        userData.toObject(),
        })

        await newSubscription.save()

        res.json({
            success:        true,
            order,
            subscriptionId: newSubscription._id,
            planDetails: {
                tier,
                billing,
                baseAmount,
                gstAmount,
                totalAmount,
                validityDays: planConfig.validityDays,
            },
        })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to verify Razorpay subscription payment
const verifySubscriptionPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            subscriptionId,
        } = req.body

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !subscriptionId) {
            return res.json({ success: false, message: 'All payment fields are required' })
        }

        // HMAC SHA-256 signature verification
        const body              = razorpay_order_id + '|' + razorpay_payment_id
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest('hex')

        if (expectedSignature !== razorpay_signature) {
            return res.json({ success: false, message: 'Payment verification failed. Invalid signature.' })
        }

        // Activate subscription
        const subscription = await subscriptionModel.findByIdAndUpdate(
            subscriptionId,
            {
                payment:           true,
                razorpayPaymentId: razorpay_payment_id,
                status:            'active',
            },
            { new: true }
        )

        if (!subscription) {
            return res.json({ success: false, message: 'Subscription record not found' })
        }

        res.json({
            success: true,
            message: `🎉 ${subscription.tier} Plan activated successfully!`,
            subscription: {
                id:          subscription._id,
                tier:        subscription.tier,
                billing:     subscription.billing,
                status:      subscription.status,
                startDate:   subscription.startDate,
                endDate:     subscription.endDate,
                totalAmount: subscription.totalAmount,
            },
        })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get logged-in user's active subscription and history
const getMySubscription = async (req, res) => {
    try {
        const { userId } = req.body

        const subscriptions = await subscriptionModel
            .find({ userId })
            .sort({ createdAt: -1 })

        // Auto-expire any subscriptions past their endDate
        const now = new Date()
        for (const sub of subscriptions) {
            if (sub.status === 'active' && sub.endDate < now) {
                sub.status = 'expired'
                await sub.save()
            }
        }

        const active = subscriptions.find(s => s.status === 'active') || null

        res.json({ success: true, active, history: subscriptions })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to cancel active subscription
const cancelSubscription = async (req, res) => {
    try {
        const { userId, subscriptionId, reason } = req.body

        const subscription = await subscriptionModel.findById(subscriptionId)

        if (!subscription) {
            return res.json({ success: false, message: 'Subscription not found' })
        }

        if (subscription.userId.toString() !== userId) {
            return res.json({ success: false, message: 'Unauthorized action' })
        }

        if (subscription.status !== 'active') {
            return res.json({ success: false, message: `Cannot cancel a ${subscription.status} subscription` })
        }

        await subscriptionModel.findByIdAndUpdate(subscriptionId, {
            status:             'cancelled',
            cancelledAt:        new Date(),
            cancellationReason: reason || 'Cancelled by user',
        })

        res.json({ success: true, message: 'Subscription cancelled successfully' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// ════════════════════════════════════════════════════════════════════
//  EXPORTS
// ════════════════════════════════════════════════════════════════════
export {
    // existing
    loginUser,
    registerUser,
    getProfile,
    updateProfile,
    bookAppointment,
    listAppointment,
    cancelAppointment,
    paymentRazorpay,
    verifyRazorpay,
    paymentStripe,
    verifyStripe,
    // subscription
    getSubscriptionPlans,
    createSubscriptionOrder,
    verifySubscriptionPayment,
    getMySubscription,
    cancelSubscription,
    searchDoctors,
}
