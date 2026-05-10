import razorpay from 'razorpay'
import crypto from 'crypto'
import subscriptionModel from '../models/subscriptionmodel.js'
import userModel from '../models/userModel.js'
 
// ── Razorpay Instance ────────────────────────────────────────────────
const razorpayInstance = new razorpay({
    key_id:     process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
})
 
/* ════════════════════════════════════════════════════════════════════
   PLAN CONFIG  (no GST — all amounts are final inclusive prices)
   cook-maid    → ₹2,360  / 3 Months
   premium      → ₹11,800 / 1 Year
   house-maid   → ₹2,360  / 3 Months   (replaces house-cleaning)
════════════════════════════════════════════════════════════════════ */
const PLAN_CONFIG = {
    'cook-maid': {
        tier:          'Cook & Maid',
        billing:       '3 Months',
        amount:        2360,          // final price, no GST calculation
        validityDays:  90,
        sessionsLimit: null,
        helpers:       '1–2 Helpers',
        sessions:      'Daily Sessions',
    },
    'premium': {
        tier:          'Premium',
        billing:       '1 Year',
        amount:        11800,         // final price, no GST calculation
        validityDays:  365,
        sessionsLimit: null,
        helpers:       '2–3 Helpers',
        sessions:      'Unlimited Sessions',
    },
    'house-maid': {
        tier:          'House Maid',
        billing:       '3 Months',
        amount:        2360,          // final price, no GST calculation
        validityDays:  90,
        sessionsLimit: null,
        helpers:       '1–2 Maids',
        sessions:      '3 Sessions / Week',
    },
}
 
const PLAN_SERVICES = {
    'cook-maid':  ['👨‍🍳 Cook', '🧹 Maid'],
    'premium':    ['👨‍🍳 Cook', '🧹 Maid', '📞 Consultation', '🔄 Replacement'],
    'house-maid': ['🧹 Sweeping & Mopping', '🪣 Bathroom Cleaning', '🛋️ Dusting', '🍽️ Utensil Wash'],
}
 
const PLAN_PERKS = {
    'cook-maid':  ['Background Verified', 'Rated & Reviewed', 'Cancel Anytime'],
    'premium':    ['Same-day Replacement', 'Expert Consultation', 'Insurance Covered'],
    'house-maid': ['Trained House Maids', 'Equipment Provided', 'Flexible Scheduling'],
}
 
// ── Helper: receipt ≤ 40 chars (Razorpay hard limit) ─────────────────
const generateReceipt = (userId) => {
    const shortId   = userId.toString().slice(-8)
    const shortTime = Date.now().toString().slice(-8)
    return `sub_${shortId}_${shortTime}`   // 22 chars ✅
}
 
/* ════════════════════════════════════════════════════════════════════
   POST /api/subscription/create-order
   Body: { planId, tier, billing }
   userId injected by authUser middleware
════════════════════════════════════════════════════════════════════ */
const createSubscriptionOrder = async (req, res) => {
    try {
        const { userId, planId } = req.body
 
        // ── Validate planId ───────────────────────────────────────────
        if (!planId || !PLAN_CONFIG[planId]) {
            return res.json({
                success: false,
                message: `Invalid planId "${planId}". Valid options: ${Object.keys(PLAN_CONFIG).join(', ')}`,
            })
        }
 
        // ── Fetch user ────────────────────────────────────────────────
        const userData = await userModel.findById(userId).select('-password')
        if (!userData) {
            return res.json({ success: false, message: 'User not found' })
        }
 
        // ── Block if already active ───────────────────────────────────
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
 
        // ── Amount — no GST calculation ───────────────────────────────
        const planConfig    = PLAN_CONFIG[planId]
        const totalAmount   = planConfig.amount   // this IS the final amount
 
        // ── Create Razorpay order ─────────────────────────────────────
        const order = await razorpayInstance.orders.create({
            amount:   totalAmount * 100,           // paise
            currency: process.env.CURRENCY || 'INR',
            receipt:  generateReceipt(userId),
            notes: {
                userId:    userId.toString(),
                planId,
                tier:      planConfig.tier,
                billing:   planConfig.billing,
                userName:  userData.name,
                userEmail: userData.email,
            },
        })
        console.log('Razorpay order created:', order.id)
 
        // ── Calculate dates ───────────────────────────────────────────
        const startDate = new Date()
        const endDate   = new Date(startDate)
        endDate.setDate(endDate.getDate() + planConfig.validityDays)
 
        // ── Save pending subscription ─────────────────────────────────
        const newSubscription = new subscriptionModel({
            userId,
            planId,
            tier:          planConfig.tier,
            billing:       planConfig.billing,
            amount:        totalAmount,
            totalAmount,
            currency:      process.env.CURRENCY || 'INR',
            startDate,
            endDate,
            validityDays:  planConfig.validityDays,
            sessionsLimit: planConfig.sessionsLimit,
            planSnapshot: {
                sessions: planConfig.sessions,
                helpers:  planConfig.helpers,
                services: PLAN_SERVICES[planId],
                perks:    PLAN_PERKS[planId],
            },
            payment:         false,
            paymentMethod:   'Razorpay',
            razorpayOrderId: order.id,
            status:          'pending',
            userData:        userData.toObject(),
        })
 
        await newSubscription.save()
 
        return res.json({
            success:        true,
            order,
            subscriptionId: newSubscription._id,
            planDetails: {
                planId,
                tier:         planConfig.tier,
                billing:      planConfig.billing,
                totalAmount,
                validityDays: planConfig.validityDays,
            },
        })
 
    } catch (error) {
        console.log('createSubscriptionOrder error:', error)
        return res.json({ success: false, message: error.message })
    }
}
 
/* ════════════════════════════════════════════════════════════════════
   POST /api/subscription/verify-payment
   Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature, subscriptionId }
════════════════════════════════════════════════════════════════════ */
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
 
        // ── HMAC SHA-256 signature verification ───────────────────────
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex')
 
        if (expectedSignature !== razorpay_signature) {
            return res.json({ success: false, message: 'Payment verification failed. Invalid signature.' })
        }
 
        // ── Activate subscription ─────────────────────────────────────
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
 
        return res.json({
            success: true,
            message: `🎉 ${subscription.tier} Plan activated successfully!`,
            subscription: {
                id:          subscription._id,
                planId:      subscription.planId,
                tier:        subscription.tier,
                billing:     subscription.billing,
                status:      subscription.status,
                startDate:   subscription.startDate,
                endDate:     subscription.endDate,
                totalAmount: subscription.totalAmount,
            },
        })
 
    } catch (error) {
        console.log('verifySubscriptionPayment error:', error)
        return res.json({ success: false, message: error.message })
    }
}
 
/* ════════════════════════════════════════════════════════════════════
   GET /api/subscription/my-subscription
════════════════════════════════════════════════════════════════════ */
const getMySubscription = async (req, res) => {
    try {
        const { userId } = req.body
 
        const subscriptions = await subscriptionModel
            .find({ userId })
            .sort({ createdAt: -1 })
 
        // Auto-expire plans past their endDate
        const now = new Date()
        for (const sub of subscriptions) {
            if (sub.status === 'active' && sub.endDate < now) {
                sub.status = 'expired'
                await sub.save()
            }
        }
 
        const active = subscriptions.find(s => s.status === 'active') || null
 
        return res.json({ success: true, active, history: subscriptions })
 
    } catch (error) {
        console.log('getMySubscription error:', error)
        return res.json({ success: false, message: error.message })
    }
}
 
/* ════════════════════════════════════════════════════════════════════
   POST /api/subscription/cancel
   Body: { subscriptionId, reason? }
════════════════════════════════════════════════════════════════════ */
const cancelSubscription = async (req, res) => {
    try {
        const { userId, subscriptionId, reason } = req.body
 
        if (!subscriptionId) {
            return res.json({ success: false, message: 'subscriptionId is required' })
        }
 
        const subscription = await subscriptionModel.findById(subscriptionId)
 
        if (!subscription) {
            return res.json({ success: false, message: 'Subscription not found' })
        }
 
        if (subscription.userId.toString() !== userId.toString()) {
            return res.json({ success: false, message: 'Unauthorized action' })
        }
 
        if (subscription.status !== 'active') {
            return res.json({
                success: false,
                message: `Cannot cancel a ${subscription.status} subscription`,
            })
        }
 
        await subscriptionModel.findByIdAndUpdate(subscriptionId, {
            status:             'cancelled',
            cancelledAt:        new Date(),
            cancellationReason: reason || 'Cancelled by user',
        })
 
        return res.json({ success: true, message: 'Subscription cancelled successfully' })
 
    } catch (error) {
        console.log('cancelSubscription error:', error)
        return res.json({ success: false, message: error.message })
    }
}
 
/* ════════════════════════════════════════════════════════════════════
   GET /api/subscription/plans  — PUBLIC (no auth required)
   Returns all plan configs with final all-inclusive pricing (no GST)
════════════════════════════════════════════════════════════════════ */
const getPlans = async (req, res) => {
    try {
        const plans = Object.entries(PLAN_CONFIG).map(([planId, config]) => ({
            planId,
            tier:          config.tier,
            billing:       config.billing,
            totalAmount:   config.amount,   // final all-inclusive price
            validityDays:  config.validityDays,
            sessionsLimit: config.sessionsLimit,
            sessions:      config.sessions,
            helpers:       config.helpers,
            services:      PLAN_SERVICES[planId],
            perks:         PLAN_PERKS[planId],
        }))
 
        return res.json({ success: true, plans })
 
    } catch (error) {
        console.log('getPlans error:', error)
        return res.json({ success: false, message: error.message })
    }
}
 
export {
    createSubscriptionOrder,
    verifySubscriptionPayment,
    getMySubscription,
    cancelSubscription,
    getPlans,
}