// User model for storing user accounts and profiles
const mongoose = require('mongoose'); // MongoDB ODM
const bcrypt = require('bcryptjs'); // Password hashing

// Schema for birth data used in astrology calculations
const birthSchema = new mongoose.Schema({
  year: { type: Number }, // Birth year
  month: { type: Number }, // Birth month (1-12)
  date: { type: Number }, // Birth date (1-31)
  hour: { type: Number, default: 0 }, // Birth hour (0-23)
  minute: { type: Number, default: 0 }, // Birth minute (0-59)
  place: { type: String }, // Birth place name
  latitude: { type: Number }, // Birth location latitude
  longitude: { type: Number }, // Birth location longitude
  timezone: { type: Number, default: 0 } // Timezone offset in hours
}, { _id: false }); // Don't create separate _id for birth subdocument

// Main user schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'] // Minimum length validation
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true, // Must be unique across all users
    lowercase: true, // Convert to lowercase
    trim: true, // Remove whitespace
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'] // Email format validation
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long'] // Minimum password length
  },
  birth: birthSchema, // Birth information for astrology calculations
  preferences: {
    notifications: {
      type: Boolean,
      default: true // Enable notifications by default
    },
    dailyHoroscope: {
      type: Boolean,
      default: true // Enable daily horoscope by default
    }
  },
  gamification: {
    streakCount: { type: Number, default: 0 }, // Daily check-in streak counter
    lastCheckinAt: { type: Date }, // Last check-in timestamp
    points: { type: Number, default: 0 } // Gamification points
  },
  quizResults: [{ // Array of completed quiz results
    quizId: { type: String }, // Quiz identifier
    result: { type: Object }, // Quiz result data
    submittedAt: { type: Date, default: Date.now } // Submission timestamp
  }]
}, {
  timestamps: true // Auto-add createdAt and updatedAt fields
});

// Hash password before saving to database
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next(); // Skip if password not changed
  
  try {
    const salt = await bcrypt.genSalt(10); // Generate salt
    this.password = await bcrypt.hash(this.password, salt); // Hash password
    next(); // Continue with save
  } catch (error) {
    next(error); // Pass error to next middleware
  }
});

// Method to compare passwords for authentication
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password); // Return comparison result
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

// Export User model bound to 'users' collection
module.exports = mongoose.model('User', userSchema, 'users');