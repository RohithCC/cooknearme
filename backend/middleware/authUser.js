import jwt from 'jsonwebtoken'

// user authentication middleware
const authUser = async (req, res, next) => {

    // ── Supports BOTH formats ────────────────────────────────────────
    // Format 1 — Headers tab:   Key: token    Value: eyJhbGci...
    // Format 2 — Authorization: Bearer eyJhbGci...  (Postman Bearer tab)
    const token =
        req.headers.token ||
        (req.headers.authorization?.startsWith('Bearer ')
            ? req.headers.authorization.split(' ')[1]
            : null)

    if (!token) {
        return res.json({ success: false, message: 'Not Authorized Login Again' })
    }
try {
    console.log('JWT_SECRET:', process.env.JWT_SECRET) // ← add this temporarily
    const token_decode = jwt.verify(token, process.env.JWT_SECRET)
    req.body.userId = token_decode.id
    next()
} catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
}
}

export default authUser
