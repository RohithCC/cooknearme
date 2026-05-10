import express from 'express';
import {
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
    searchDoctors,
    // subscription
    getSubscriptionPlans,
    createSubscriptionOrder,
    verifySubscriptionPayment,
    getMySubscription,
    cancelSubscription,
} from '../controllers/userController.js';

import upload from '../middleware/multer.js';
import authUser from '../middleware/authUser.js';

const userRouter = express.Router();

// ── Existing routes (zero changes) ───────────────────────────────────
userRouter.post("/register",              registerUser)
userRouter.post("/login",                 loginUser)
userRouter.get("/get-profile",            authUser, getProfile)
userRouter.post("/update-profile",        upload.single('image'), authUser, updateProfile)
userRouter.post("/book-appointment",      authUser, bookAppointment)
userRouter.get("/appointments",           authUser, listAppointment)
// Search route
userRouter.get("/search-doctors", searchDoctors)
userRouter.post("/cancel-appointment",    authUser, cancelAppointment)
userRouter.post("/payment-razorpay",      authUser, paymentRazorpay)
userRouter.post("/verifyRazorpay",        authUser, verifyRazorpay)
userRouter.post("/payment-stripe",        authUser, paymentStripe)
userRouter.post("/verifyStripe",          authUser, verifyStripe)

// ── Subscription routes (new) ────────────────────────────────────────
userRouter.get("/subscription/plans",             getSubscriptionPlans)                     // PUBLIC — no auth
userRouter.post("/subscription/create-order",     authUser, createSubscriptionOrder)
userRouter.post("/subscription/verify-payment",   authUser, verifySubscriptionPayment)
userRouter.get("/subscription/my-subscription",   authUser, getMySubscription)
userRouter.post("/subscription/cancel",           authUser, cancelSubscription)

export default userRouter;
