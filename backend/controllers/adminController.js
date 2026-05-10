import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import doctorModel from "../models/doctorModel.js";
import bcrypt from "bcrypt";
import validator from "validator";
import { v2 as cloudinary } from "cloudinary";
import userModel from "../models/userModel.js";







// ── ✅ Cloudinary Upload with Maximum Optimization ─────────────────────────
// ── ✅ Cloudinary Upload with Maximum Optimization ─────────────────────────
const uploadToCloudinary = async (filePath, folder = 'helpers') => {
    const result = await cloudinary.uploader.upload(filePath, {
        resource_type: 'image',

        // ── Folder organisation ───────────────────────────────────────
        folder: `amulya_home/${folder}`,

        // ── Format & Quality ──────────────────────────────────────────
        format: 'webp',
        quality: 'auto:good',

        // ── Resize on upload ─────────────────────────────────────────
        transformation: [
            {
                width:   400,
                height:  400,
                // ✅ FIX: 'fill' supports gravity:'face' — 'limit' does NOT
                // 'fill' crops to exact 400×400, centering on detected face
                crop:    'fill',
                gravity: 'face',
            },
            {
                fetch_format:  'auto',
                quality:       'auto:good',
                flags:         'progressive',
                dpr:           'auto',
                strip_profile: true,
            }
        ],

        // ── Eager: pre-generate thumbnail ────────────────────────────
        eager: [
            {
                width:   100,
                height:  100,
                crop:    'fill',       // ✅ 'fill' + 'face' — valid combo
                gravity: 'face',
                format:  'webp',
                quality: 'auto:low',
            }
        ],
        eager_async: true,

        invalidate: true,
        overwrite:  true,
        phash:      true,
    })

    return {
        url:          result.secure_url,
        thumbnailUrl: result.eager?.[0]?.secure_url || result.secure_url,
        publicId:     result.public_id,
        bytes:        result.bytes,
        format:       result.format,
        width:        result.width,
        height:       result.height,
    }
}



// ══════════════════════════════════════════════════════════════════════════
//  DEPENDENCIES (add to your imports at top of adminController.js)
//  npm install nodemailer
// ══════════════════════════════════════════════════════════════════════════
//
//  Required env vars in your .env:
//    ADMIN_EMAIL=admin@yourdomain.com        ← receives the notification
//    SMTP_HOST=smtp.gmail.com
//    SMTP_PORT=587
//    SMTP_USER=your-gmail@gmail.com
//    SMTP_PASS=your-gmail-app-password       ← Gmail App Password (not account password)
//
// ══════════════════════════════════════════════════════════════════════════

import nodemailer from 'nodemailer';

// ── Nodemailer transporter (call once, reuse) ──────────────────────────────
const createTransporter = () => nodemailer.createTransport({
    host:   process.env.SMTP_HOST || 'smtp.gmail.com',
    port:   Number(process.env.SMTP_PORT) || 587,
    secure: false,   // true for 465, false for 587
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
})

// ── Send admin notification ────────────────────────────────────────────────
const sendAdminNotification = async ({ helperName, helperEmail, specialities, phone, addedAt }) => {
    const transporter = createTransporter()
    const specList    = Array.isArray(specialities) ? specialities.join(', ') : specialities

    const htmlBody = `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#f9fafb;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
          <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:28px 32px">
            <h1 style="color:#fff;margin:0;font-size:20px;font-weight:800">🏠 New Helper Added</h1>
            <p style="color:rgba(255,255,255,.75);margin:6px 0 0;font-size:13px">CookNearMe Admin Notification</p>
          </div>
          <div style="padding:28px 32px">
            <p style="color:#374151;font-size:14px;margin:0 0 20px">A new helper has been registered on the platform:</p>

            <table style="width:100%;border-collapse:collapse;font-size:13px">
              <tr style="border-bottom:1px solid #f3f4f6">
                <td style="padding:10px 0;color:#9ca3af;font-weight:600;width:140px">Name</td>
                <td style="padding:10px 0;color:#111827;font-weight:700">${helperName}</td>
              </tr>
              <tr style="border-bottom:1px solid #f3f4f6">
                <td style="padding:10px 0;color:#9ca3af;font-weight:600">Login Email</td>
                <td style="padding:10px 0;color:#4f46e5;font-weight:700;font-family:monospace">${helperEmail}</td>
              </tr>
              <tr style="border-bottom:1px solid #f3f4f6">
                <td style="padding:10px 0;color:#9ca3af;font-weight:600">Phone</td>
                <td style="padding:10px 0;color:#111827;font-weight:700">${phone || '—'}</td>
              </tr>
              <tr style="border-bottom:1px solid #f3f4f6">
                <td style="padding:10px 0;color:#9ca3af;font-weight:600">Services</td>
                <td style="padding:10px 0;color:#111827;font-weight:700">${specList}</td>
              </tr>
              <tr>
                <td style="padding:10px 0;color:#9ca3af;font-weight:600">Added At</td>
                <td style="padding:10px 0;color:#111827;font-weight:700">${addedAt}</td>
              </tr>
            </table>

            <div style="margin-top:24px;padding:14px 16px;background:#eff6ff;border-radius:8px;border-left:4px solid #4f46e5">
              <p style="margin:0;font-size:12px;color:#1d4ed8;font-weight:600">
                ℹ️ The helper's login email was auto-generated by the system.<br/>
                Please log into the admin panel to review and verify this helper.
              </p>
            </div>
          </div>
          <div style="padding:16px 32px;background:#f3f4f6;border-top:1px solid #e5e7eb">
            <p style="margin:0;font-size:11px;color:#9ca3af;text-align:center">
              CookNearMe Admin System · This is an automated notification
            </p>
          </div>
        </div>
    `

    await transporter.sendMail({
        from:    `"CookNearMe System" <${process.env.SMTP_USER}>`,
        to:      process.env.ADMIN_EMAIL,
        subject: `✅ New Helper Added: ${helperName} (${specList})`,
        html:    htmlBody,
    })

    console.log(`📧 Admin notification sent to ${process.env.ADMIN_EMAIL} for helper: ${helperName}`)
}













// ── Login Admin ───────────────────────────────────────────────────────────
const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body
        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = jwt.sign(email + password, process.env.JWT_SECRET)
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid credentials" })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// ── All Appointments ──────────────────────────────────────────────────────
const appointmentsAdmin = async (req, res) => {
    try {
        const appointments = await appointmentModel.find({})
        res.json({ success: true, appointments })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// ── Cancel Appointment ────────────────────────────────────────────────────
const appointmentCancel = async (req, res) => {
    try {
        const { appointmentId } = req.body
        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })
        res.json({ success: true, message: 'Appointment Cancelled' })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// ── Add Doctor / Helper ───────────────────────────────────────────────────
// ── Add Doctor / Helper ───────────────────────────────────────────────────
const addDoctor = async (req, res) => {
    try {
        const {
            name, email, password, degree, experience, about, address,
            phone, gender, dob, religion,
            workingHours, languages, serviceAreas,
            isVerified, idProof, backgroundCheck, plan,
            // Deep cleaning
            bathroomCleaning, clothesIroning, clothesWashingByHand,
            clothesWashByMachine, dusting, floorCleaning,
            groceryShopping, vacuumCleaning, utensilCleaning,
            // Cook
            cookVeg, cookNonVeg, cookSouthIndian, cookNorthIndian, cookBoth, specialDishes,
            // Babysitter
            babyBathing, babyMassage, changingDiaper, cleaningBabyUtensils, feeding,
            motherMassage, preparingBabyFood, preparingBabyForSleep, prepareBabyForWalk,
            washingBabyClothes, japaCare, canHandleTwins, youngestBabyAgeMonths,
            // speciality — JSON string array e.g. '["Cook","Babysitter"]'
            speciality,
        } = req.body

        const imageFile = req.file

        // ── Validate ───────────────────────────────────────────────────
        // ✅ fees removed from required check
        // ✅ password not required from form — auto-generated below if blank
        if (!name || !email || !speciality || !degree || !experience || !about || !address)
            return res.json({ success: false, message: "Missing Details" })

        if (!validator.isEmail(email))
            return res.json({ success: false, message: "Please enter a valid email" })

        if (!imageFile)
            return res.json({ success: false, message: "Profile image is required" })

        // ── Helpers ────────────────────────────────────────────────────
        const parseBool = (val) => val === true || val === 'true'
        const parseArray = (val) => {
            if (!val) return []
            if (Array.isArray(val)) return val
            try { return JSON.parse(val) } catch { return [] }
        }
        const parseObject = (val, fallback) => {
            if (!val) return fallback
            if (typeof val === 'object' && !Array.isArray(val)) return val
            try { return JSON.parse(val) } catch { return fallback }
        }

        const specialityArray = parseArray(speciality)
        if (!specialityArray || specialityArray.length === 0)
            return res.json({ success: false, message: "Please select at least one service type" })

        // ── Password: use provided or auto-generate a secure default ──
        // Admin doesn't set password via form; helper logs in via OTP or
        // a separate password-reset flow. We store a random hash so the
        // account row is valid but the helper must reset on first login.
        const rawPassword = (password && password.length >= 8)
            ? password
            : Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-10)

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(rawPassword, salt)

        // ── Upload image to Cloudinary ─────────────────────────────────
        const uploaded = await uploadToCloudinary(imageFile.path, 'helpers')
        const imageUrl = uploaded.url

        console.log(`📸 Image uploaded: ${uploaded.format} | ${(uploaded.bytes / 1024).toFixed(1)} KB | ${uploaded.width}×${uploaded.height}`)

        // ── Sub-speciality details ─────────────────────────────────────
        const deepCleaningDetails = {
            bathroomCleaning:     parseBool(bathroomCleaning),
            clothesIroning:       parseBool(clothesIroning),
            clothesWashingByHand: parseBool(clothesWashingByHand),
            clothesWashByMachine: parseBool(clothesWashByMachine),
            dusting:              parseBool(dusting),
            floorCleaning:        parseBool(floorCleaning),
            groceryShopping:      parseBool(groceryShopping),
            vacuumCleaning:       parseBool(vacuumCleaning),
            utensilCleaning:      parseBool(utensilCleaning),
        }
        const cookDetails = {
            veg:           parseBool(cookVeg),
            nonVeg:        parseBool(cookNonVeg),
            southIndian:   parseBool(cookSouthIndian),
            northIndian:   parseBool(cookNorthIndian),
            both:          parseBool(cookBoth),
            specialDishes: parseArray(specialDishes),
        }
        const babySitterDetails = {
            babyBathing:           parseBool(babyBathing),
            babyMassage:           parseBool(babyMassage),
            changingDiaper:        parseBool(changingDiaper),
            cleaningBabyUtensils:  parseBool(cleaningBabyUtensils),
            feeding:               parseBool(feeding),
            motherMassage:         parseBool(motherMassage),
            preparingBabyFood:     parseBool(preparingBabyFood),
            preparingBabyForSleep: parseBool(preparingBabyForSleep),
            prepareBabyForWalk:    parseBool(prepareBabyForWalk),
            washingBabyClothes:    parseBool(washingBabyClothes),
            japaCare:              parseBool(japaCare),
            canHandleTwins:        parseBool(canHandleTwins),
            youngestBabyAgeMonths: youngestBabyAgeMonths ? Number(youngestBabyAgeMonths) : 2,
        }

        const doctorData = {
            name,
            email,
            image:      imageUrl,
            password:   hashedPassword,
            speciality: specialityArray,
            degree,
            experience,
            about,
            // ✅ fees removed — not collected in form
            address:  parseObject(address, {}),
            date:     Date.now(),
            phone:    phone     || '',
            gender:   gender    || '',
            dob:      dob       || '',
            religion: religion  || '',   // ✅ religion added
            workingHours:  parseObject(workingHours, { start: '08:00', end: '20:00' }),
            languages:     parseArray(languages),
            serviceAreas:  parseArray(serviceAreas),  // ✅ stored as area names (pincodes shown in UI only)
            rating:        0,
            totalReviews:  0,
            isVerified:      parseBool(isVerified),
            idProof:         idProof         || '',
            backgroundCheck: backgroundCheck || 'Pending',
            plan:            plan            || 'Free',
            deepCleaningDetails,
            cookDetails,
            babySitterDetails,
        }

        const newDoctor = new doctorModel(doctorData)
        await newDoctor.save()
        res.json({ success: true, message: 'Helper Added Successfully' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// ── All Doctors ───────────────────────────────────────────────────────────
const allDoctors = async (req, res) => {
    try {
        const doctors = await doctorModel.find({}).select('-password')
        res.json({ success: true, doctors })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// ── Admin Dashboard ───────────────────────────────────────────────────────
const adminDashboard = async (req, res) => {
    try {
        const doctors      = await doctorModel.find({})
        const users        = await userModel.find({})
        const appointments = await appointmentModel.find({})
        const dashData = {
            doctors:            doctors.length,
            appointments:       appointments.length,
            patients:           users.length,
            latestAppointments: appointments.reverse()
        }
        res.json({ success: true, dashData })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// ── Get All Users ─────────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
    try {
        const users = await userModel.find({}).select('-password').sort({ date: -1 })
        res.json({ success: true, users, total: users.length })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}



const editDoctor = async (req, res) => {
    try {
        const { id } = req.params
        const imageFile = req.file   // optional — only present if admin re-uploads
 
        const {
            name, email, degree, experience, about, address,
            phone, gender, dob, religion,
            workingHours, languages, serviceAreas,
            isVerified, idProof, backgroundCheck, plan,
            // Deep cleaning
            bathroomCleaning, clothesIroning, clothesWashingByHand,
            clothesWashByMachine, dusting, floorCleaning,
            groceryShopping, vacuumCleaning, utensilCleaning,
            // Cook
            cookVeg, cookNonVeg, cookSouthIndian, cookNorthIndian, cookBoth, specialDishes,
            // Babysitter
            babyBathing, babyMassage, changingDiaper, cleaningBabyUtensils, feeding,
            motherMassage, preparingBabyFood, preparingBabyForSleep, prepareBabyForWalk,
            washingBabyClothes, japaCare, canHandleTwins, youngestBabyAgeMonths,
            // speciality array
            speciality,
        } = req.body
 
        // ── Validate ──────────────────────────────────────────────
        if (!name || !email || !speciality)
            return res.json({ success: false, message: 'Name, email and service type are required' })
 
        if (!validator.isEmail(email))
            return res.json({ success: false, message: 'Please enter a valid email' })
 
        // ── Helpers ───────────────────────────────────────────────
        const parseBool = (val) => val === true || val === 'true'
        const parseArray = (val) => {
            if (!val) return []
            if (Array.isArray(val)) return val
            try { return JSON.parse(val) } catch { return [] }
        }
        const parseObject = (val, fallback) => {
            if (!val) return fallback
            if (typeof val === 'object' && !Array.isArray(val)) return val
            try { return JSON.parse(val) } catch { return fallback }
        }
 
        const specialityArray = parseArray(speciality)
        if (!specialityArray || specialityArray.length === 0)
            return res.json({ success: false, message: 'Please select at least one service type' })
 
        // ── Build update object ───────────────────────────────────
        const updateData = {
            name,
            email,
            speciality: specialityArray,
            degree:     degree      || '',
            experience: experience  || '1 Year',
            about:      about       || '',
            address:    parseObject(address, {}),
            phone:      phone       || '',
            gender:     gender      || '',
            dob:        dob         || '',
            religion:   religion    || '',
            workingHours:  parseObject(workingHours, { start: '08:00', end: '20:00' }),
            languages:     parseArray(languages),
            serviceAreas:  parseArray(serviceAreas),
            isVerified:    parseBool(isVerified),
            idProof:       idProof         || '',
            backgroundCheck: backgroundCheck || 'Pending',
            plan:            plan            || 'Free',
            deepCleaningDetails: {
                bathroomCleaning:     parseBool(bathroomCleaning),
                clothesIroning:       parseBool(clothesIroning),
                clothesWashingByHand: parseBool(clothesWashingByHand),
                clothesWashByMachine: parseBool(clothesWashByMachine),
                dusting:              parseBool(dusting),
                floorCleaning:        parseBool(floorCleaning),
                groceryShopping:      parseBool(groceryShopping),
                vacuumCleaning:       parseBool(vacuumCleaning),
                utensilCleaning:      parseBool(utensilCleaning),
            },
            cookDetails: {
                veg:           parseBool(cookVeg),
                nonVeg:        parseBool(cookNonVeg),
                southIndian:   parseBool(cookSouthIndian),
                northIndian:   parseBool(cookNorthIndian),
                both:          parseBool(cookBoth),
                specialDishes: parseArray(specialDishes),
            },
            babySitterDetails: {
                babyBathing:           parseBool(babyBathing),
                babyMassage:           parseBool(babyMassage),
                changingDiaper:        parseBool(changingDiaper),
                cleaningBabyUtensils:  parseBool(cleaningBabyUtensils),
                feeding:               parseBool(feeding),
                motherMassage:         parseBool(motherMassage),
                preparingBabyFood:     parseBool(preparingBabyFood),
                preparingBabyForSleep: parseBool(preparingBabyForSleep),
                prepareBabyForWalk:    parseBool(prepareBabyForWalk),
                washingBabyClothes:    parseBool(washingBabyClothes),
                japaCare:              parseBool(japaCare),
                canHandleTwins:        parseBool(canHandleTwins),
                youngestBabyAgeMonths: youngestBabyAgeMonths ? Number(youngestBabyAgeMonths) : 2,
            },
        }
 
        // ── Re-upload image only if a new file was provided ───────
        if (imageFile) {
            const uploaded = await uploadToCloudinary(imageFile.path, 'helpers')
            updateData.image = uploaded.url
            console.log(`📸 New image: ${uploaded.format} | ${(uploaded.bytes / 1024).toFixed(1)} KB`)
        }
 
        const updated = await doctorModel.findByIdAndUpdate(id, updateData, { new: true })
        if (!updated) return res.json({ success: false, message: 'Helper not found' })
 
        res.json({ success: true, message: 'Helper updated successfully', doctor: updated })
 
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}
 
// ══════════════════════════════════════════════════════════════════
//  DELETE HELPER  —  DELETE /api/admin/delete-doctor/:id
// ══════════════════════════════════════════════════════════════════
const deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params
 
        const doctor = await doctorModel.findById(id)
        if (!doctor) return res.json({ success: false, message: 'Helper not found' })
 
        // ── Delete image from Cloudinary ──────────────────────────
        if (doctor.image) {
            try {
                // Extract public_id from Cloudinary URL
                // URL format: https://res.cloudinary.com/<cloud>/image/upload/v123/amulya_home/helpers/<publicId>.webp
                const urlParts  = doctor.image.split('/')
                const uploadIdx = urlParts.indexOf('upload')
                if (uploadIdx !== -1) {
                    // Everything after /upload/v<version>/ is the public_id (without extension)
                    const afterUpload = urlParts.slice(uploadIdx + 2).join('/')
                    const publicId    = afterUpload.replace(/\.[^/.]+$/, '')   // strip extension
                    await cloudinary.uploader.destroy(publicId)
                    console.log(`🗑️  Cloudinary image deleted: ${publicId}`)
                }
            } catch (cloudErr) {
                console.warn('Cloudinary delete failed (non-fatal):', cloudErr.message)
            }
        }
 
        await doctorModel.findByIdAndDelete(id)
        res.json({ success: true, message: 'Helper deleted successfully' })
 
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}
 
// ══════════════════════════════════════════════════════════════════
//  ROUTER  —  add these two lines in adminRouter.js
// ══════════════════════════════════════════════════════════════════
/*
  adminRouter.put(   '/edit-doctor/:id',    authAdmin, upload.single('image'), editDoctor   )
  adminRouter.delete('/delete-doctor/:id',  authAdmin,                         deleteDoctor )
*/

export {
    loginAdmin,
    appointmentsAdmin,
    appointmentCancel,
    addDoctor,
    allDoctors,
    adminDashboard,
    getAllUsers,
    editDoctor,
    deleteDoctor,
    sendAdminNotification
}