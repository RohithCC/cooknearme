import express from 'express'
import {
    createSubscriptionOrder,
    verifySubscriptionPayment,
    getMySubscription,
    cancelSubscription,
    getPlans,
} from '../controllers/Subscriptioncontroller.js'
import authUser from '../middleware/authUser.js'

const subscriptionRouter = express.Router()

// ── Public ──────────────────────────────────────────────────────────
// GET  /api/subscription/plans          → list all plan configs + pricing
subscriptionRouter.get('/plans', getPlans)

// ── Protected (requires JWT via authUser middleware) ─────────────────
// POST /api/subscription/create-order   → create Razorpay order
subscriptionRouter.post('/create-order', authUser, createSubscriptionOrder)

// POST /api/subscription/verify-payment → verify signature + activate
subscriptionRouter.post('/verify-payment', authUser, verifySubscriptionPayment)

// GET  /api/subscription/my-subscription → get active + history
subscriptionRouter.get('/my-subscription', authUser, getMySubscription)

// POST /api/subscription/cancel         → cancel active subscription
subscriptionRouter.post('/cancel', authUser, cancelSubscription)

export default subscriptionRouter
