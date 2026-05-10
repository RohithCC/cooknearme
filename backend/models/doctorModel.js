import mongoose from "mongoose";

const deepCleaningSchema = new mongoose.Schema({
    bathroomCleaning:     { type: Boolean, default: false },
    clothesIroning:       { type: Boolean, default: false },
    clothesWashingByHand: { type: Boolean, default: false },
    clothesWashByMachine: { type: Boolean, default: false },
    dusting:              { type: Boolean, default: false },
    floorCleaning:        { type: Boolean, default: false },
    groceryShopping:      { type: Boolean, default: false },
    vacuumCleaning:       { type: Boolean, default: false },
    utensilCleaning:      { type: Boolean, default: false },
}, { _id: false });

const cookSchema = new mongoose.Schema({
    veg:           { type: Boolean,  default: false },
    nonVeg:        { type: Boolean,  default: false },
    southIndian:   { type: Boolean,  default: false },
    northIndian:   { type: Boolean,  default: false },
    both:          { type: Boolean,  default: false },
    specialDishes: { type: [String], default: []    },
}, { _id: false });

const babySitterSchema = new mongoose.Schema({
    babyBathing:           { type: Boolean, default: false },
    babyMassage:           { type: Boolean, default: false },
    changingDiaper:        { type: Boolean, default: false },
    cleaningBabyUtensils:  { type: Boolean, default: false },
    feeding:               { type: Boolean, default: false },
    motherMassage:         { type: Boolean, default: false },
    preparingBabyFood:     { type: Boolean, default: false },
    preparingBabyForSleep: { type: Boolean, default: false },
    prepareBabyForWalk:    { type: Boolean, default: false },
    washingBabyClothes:    { type: Boolean, default: false },
    japaCare:              { type: Boolean, default: false },
    canHandleTwins:        { type: Boolean, default: false },
    youngestBabyAgeMonths: { type: Number,  default: 2, min: 0 },
}, { _id: false });

const doctorSchema = new mongoose.Schema({

    name:     { type: String, required: true },
    email:    { type: String, required: true, unique: true },
    password: { type: String, required: true },
    image:    { type: String, required: true },

    // ✅ speciality is now an ARRAY — helper can offer multiple services
    speciality: {
        type: [String],
        required: true,
        validate: {
            validator: function(arr) { return arr && arr.length > 0 },
            message: 'At least one speciality is required'
        },
        enum: {
            values: [
                'Cook', 'House Maid', 'Babysitter', 'Living Maid',
                'Senior Citizen Care', 'Pet Care', 'Patient Caretaker', 'Newborn Baby Care'
            ],
            message: '{VALUE} is not a valid speciality'
        }
    },

    degree:     { type: String, required: true },
    experience: { type: String, required: true },
    about:      { type: String, required: true },

    deepCleaningDetails: { type: deepCleaningSchema, default: () => ({}) },
    cookDetails:         { type: cookSchema,         default: () => ({}) },
    babySitterDetails:   { type: babySitterSchema,   default: () => ({}) },

    available:    { type: Boolean, default: true },
    slots_booked: { type: Object,  default: {}   },
    fees: { type: Number, default: 0 }, // remove "required: true"
    address:      { type: Object,  required: true },

    phone:  { type: String, default: '' },
    gender: { type: String, enum: ['Male', 'Female', 'Other', ''], default: '' },
    dob:    { type: String, default: '' },

    workingHours: { type: Object,   default: { start: '08:00', end: '20:00' } },
    languages:    { type: [String], default: [] },
    serviceAreas: { type: [String], default: [] },

    rating:       { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 },
    religion: { type: String, default: '' },
    isVerified:      { type: Boolean, default: false },
    idProof:         { type: String,  default: ''    },
    backgroundCheck: { type: String,  enum: ['Pending', 'Cleared', 'Failed'], default: 'Pending' },

    plan: { type: String, enum: ['Free', 'Basic', 'Premium'], default: 'Free' },

    date: { type: Number, required: true },

}, { minimize: false });

const doctorModel = mongoose.models.doctor || mongoose.model("doctor", doctorSchema);
export default doctorModel;