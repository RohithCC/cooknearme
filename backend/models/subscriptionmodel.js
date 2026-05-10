import mongoose from "mongoose"

const subscriptionSchema = new mongoose.Schema(
  {
    // ── USER ─────────────────────────────
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    // ── PLAN ─────────────────────────────
    planId: {
      type: String,
      required: true,
    },

    tier: {
      type: String, // removed enum ❗
      required: true,
    },

    billing: {
      type: String, // removed enum ❗
      required: true,
    },

    // ── PRICING ──────────────────────────
    amount: {
      type: Number,
      required: true,
    },

    gstAmount: {
      type: Number,
      default: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      default: "INR",
    },

    // ── VALIDITY ─────────────────────────
    startDate: {
      type: Date,
      default: Date.now,
    },

    endDate: {
      type: Date,
      required: true,
    },

    validityDays: {
      type: Number,
      required: true,
    },

    // ── SNAPSHOT ─────────────────────────
    planSnapshot: {
      sessions: String,
      helpers: String,
      services: [String],
      perks: [String],
    },

    // ── PAYMENT ──────────────────────────
    payment: {
      type: Boolean,
      default: false,
    },

    paymentMethod: {
      type: String,
      default: "Razorpay",
    },

    razorpayOrderId: String,
    razorpayPaymentId: String,

    // ── STATUS ───────────────────────────
    status: {
      type: String,
      enum: ["pending", "active", "expired", "cancelled"],
      default: "pending",
    },

    // ── EXTRA ────────────────────────────
    autoRenew: {
      type: Boolean,
      default: false,
    },

    cancelledAt: Date,

    cancellationReason: String,

    // ── USER SNAPSHOT ────────────────────
    userData: {
      type: Object,
      required: true,
    },
  },
  {
    timestamps: true,
  }
)


// ── INDEXES ─────────────────────────────
subscriptionSchema.index({ userId: 1 })
subscriptionSchema.index({ status: 1 })
subscriptionSchema.index({ planId: 1 })
subscriptionSchema.index({ endDate: 1 })


// ── VIRTUAL: isExpired ──────────────────
subscriptionSchema.virtual("isExpired").get(function () {
  return this.endDate < new Date()
})


// ── VIRTUAL: daysRemaining ──────────────
subscriptionSchema.virtual("daysRemaining").get(function () {
  const diff = this.endDate - new Date()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
})


// ── EXPORT ──────────────────────────────
const subscriptionmodel =
  mongoose.models.subscription ||
  mongoose.model("subscription", subscriptionSchema)

export default subscriptionmodel