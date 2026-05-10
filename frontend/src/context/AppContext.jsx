import { createContext, useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import axios from 'axios'

export const AppContext = createContext()

const AppContextProvider = (props) => {

    // ── Constants ───────────────────────────────────────────────────
    const currencySymbol = '₹'
    const backendUrl     = import.meta.env.VITE_BACKEND_URL

    // ── Existing State ───────────────────────────────────────────────
    const [doctors,  setDoctors]  = useState([])
    const [token,    setToken]    = useState(localStorage.getItem('token') || '')
    const [userData, setUserData] = useState(false)
    const [subscription, setSubscription] = useState(null)
     const [AllUserinfo, setAllUserinfo] = useState(null)
    

    // ── Subscription State ───────────────────────────────────────────
    const [activeSubscription,  setActiveSubscription]  = useState(null)   // current active plan
    const [subscriptionHistory, setSubscriptionHistory] = useState([])     // all past plans
    const [subscriptionLoading, setSubscriptionLoading] = useState(false)  // fetch loader
    const [allPlans,            setAllPlans]            = useState([])     // public plan configs

    // ────────────────────────────────────────────────────────────────
    // EXISTING — Get all doctors list
    // ────────────────────────────────────────────────────────────────
    const getDoctosData = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/doctor/list')
            if (data.success) {
                setDoctors(data.doctors)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    // ────────────────────────────────────────────────────────────────
    // EXISTING — Get logged-in user profile
    // ────────────────────────────────────────────────────────────────
    const loadUserProfileData = async () => {
        try {
            const { data } = await axios.get(
                backendUrl + '/api/user/get-profile',
                { headers: { token } }
            )
            if (data.success) {
                 setUserData(data.userData)
                 setAllUserinfo(data)
                  setSubscription(data.subscription) // ✅ store subscription
                  
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    // ────────────────────────────────────────────────────────────────
    // NEW — Get all public plan configs (Silver/Gold/Premium prices)
    // ────────────────────────────────────────────────────────────────
    const getAllPlans = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/subscription/plans')
            if (data.success) {
                setAllPlans(data.plans)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    // ────────────────────────────────────────────────────────────────
    // NEW — Get logged-in user's active subscription + history
    // ────────────────────────────────────────────────────────────────
    const loadSubscriptionData = useCallback(async () => {
        if (!token) return

        try {
            setSubscriptionLoading(true)

            const { data } = await axios.get(
                backendUrl + '/api/subscription/my-subscription',
                { headers: { token } }
            )

            if (data.success) {
                setActiveSubscription(data.active)        // null if no active plan
                setSubscriptionHistory(data.history || [])
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        } finally {
            setSubscriptionLoading(false)
        }
    }, [token, backendUrl])

    // ────────────────────────────────────────────────────────────────
    // NEW — Create Razorpay order for a plan
    //       Returns { success, order, subscriptionId, planDetails }
    // ────────────────────────────────────────────────────────────────
    const createSubscriptionOrder = async ({ tier, billing }) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/subscription/create-order',
                { tier, billing },
                { headers: { token } }
            )
            return data   // caller handles success/failure
        } catch (error) {
            console.log(error)
            toast.error(error?.response?.data?.message || error.message)
            return { success: false, message: error.message }
        }
    }

    // ────────────────────────────────────────────────────────────────
    // NEW — Verify Razorpay payment and activate subscription
    //       Returns { success, subscription }
    // ────────────────────────────────────────────────────────────────
    const verifySubscriptionPayment = async ({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        subscriptionId,
    }) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/subscription/verify-payment',
                { razorpay_order_id, razorpay_payment_id, razorpay_signature, subscriptionId },
                { headers: { token } }
            )

            if (data.success) {
                // Refresh subscription state immediately after activation
                await loadSubscriptionData()
            }

            return data
        } catch (error) {
            console.log(error)
            toast.error(error?.response?.data?.message || error.message)
            return { success: false, message: error.message }
        }
    }

    // ────────────────────────────────────────────────────────────────
    // NEW — Cancel active subscription
    //       Returns { success, message }
    // ────────────────────────────────────────────────────────────────
    const cancelSubscription = async ({ subscriptionId, reason = '' }) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/subscription/cancel',
                { subscriptionId, reason },
                { headers: { token } }
            )

            if (data.success) {
                toast.success('Subscription cancelled successfully')
                // Refresh so UI reflects cancelled status
                await loadSubscriptionData()
            } else {
                toast.error(data.message)
            }

            return data
        } catch (error) {
            console.log(error)
            toast.error(error?.response?.data?.message || error.message)
            return { success: false, message: error.message }
        }
    }

    // ────────────────────────────────────────────────────────────────
    // Helper — check if user has an active subscription for a tier
    // Usage: hasActivePlan('Gold') → true/false
    // ────────────────────────────────────────────────────────────────
    const hasActivePlan = (tier = null) => {
        if (!activeSubscription) return false
        if (tier) return activeSubscription.tier === tier && activeSubscription.status === 'active'
        return activeSubscription.status === 'active'
    }

    // ────────────────────────────────────────────────────────────────
    // Helper — days remaining on active plan
    // ────────────────────────────────────────────────────────────────
    const subscriptionDaysRemaining = () => {
        if (!activeSubscription?.endDate) return 0
        const diff = new Date(activeSubscription.endDate) - new Date()
        return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
    }

    // ────────────────────────────────────────────────────────────────
    // Effects
    // ────────────────────────────────────────────────────────────────

    // On mount — fetch doctors + public plans (no auth needed)
    useEffect(() => {
        getDoctosData()
        getAllPlans()
    }, [])

    // On token change — fetch user profile + subscription data
    useEffect(() => {
        if (token) {
            loadUserProfileData()
            loadSubscriptionData()
        } else {
            // Clear user-specific state on logout
            setUserData(false)
            setSubscription(null)
            setAllUserinfo(null)
            setActiveSubscription(null)
            setSubscriptionHistory([])
        }
    }, [token])

    // ────────────────────────────────────────────────────────────────
    // Context value — all existing + new subscription exports
    // ────────────────────────────────────────────────────────────────
    const value = {
        // ── Existing ─────────────────────────────────────────────
        doctors,        getDoctosData,
        currencySymbol,
        backendUrl,
        token,          setToken,
        userData,       setUserData, 
          loadUserProfileData,
           subscription,
              AllUserinfo,
        // ── Subscription: State ───────────────────────────────────
        allPlans,
        activeSubscription,
        subscriptionHistory,
        subscriptionLoading,

        // ── Subscription: API actions ─────────────────────────────
        getAllPlans,
        loadSubscriptionData,
        createSubscriptionOrder,
        verifySubscriptionPayment,
        cancelSubscription,

        // ── Subscription: Helpers ─────────────────────────────────
        hasActivePlan,
        subscriptionDaysRemaining,
    }

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider
