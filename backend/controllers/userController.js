// User Controller - Handles user authentication, registration, and profile management
const jwt = require('jsonwebtoken'); // JWT library for token generation and verification
const User = require('../models/User'); // User model for database operations

// Generate JWT token for user authentication
// Creates a signed token containing user ID, expires in 7 days
// @param {string} userId - MongoDB ObjectId of the user
// @returns {string} Signed JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId }, // Payload containing user ID
    process.env.JWT_SECRET, // Secret key from environment variables only
    { expiresIn: '7d' } // Token expires in 7 days
  );
};

// Register a new user account
// Validates input, checks for existing users, creates account, and returns JWT token
// @route POST /api/users/register
// @access Public
// @param {Object} req.body - { name, email, password, birth }
// @returns {Object} Success message, JWT token, and user data
const registerUser = async (req, res) => {
  try {
    const { name, email, password, birth } = req.body;

    // Validate required fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please provide all required fields: name, email, password'
      });
    }

    // Validate name meets minimum length requirement
    if (name.trim().length < 2) {
      return res.status(400).json({
        message: 'Name must be at least 2 characters long'
      });
    }

    // Validate email format using regex
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: 'Please provide a valid email address'
      });
    }

    // Validate password meets minimum length requirement
    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long'
      });
    }

    // Check if user with this email already exists (case-insensitive)
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        message: 'An account with this email already exists'
      });
    }

    // Create new user with validated data
    const user = new User({
      name: name.trim(), // Trim whitespace from name
      email: email.toLowerCase(), // Store email in lowercase
      password, // Password will be hashed by pre-save middleware
      birth: birth && typeof birth === 'object' ? { // Optional birth data
        year: birth.year,
        month: birth.month,
        date: birth.date,
        hour: birth.hour ?? 0, // Default to 0 if not provided
        minute: birth.minute ?? 0,
        place: birth.place,
        latitude: birth.latitude,
        longitude: birth.longitude,
        timezone: typeof birth.timezone === 'number' ? birth.timezone : 0
      } : undefined // Set to undefined if no birth data provided
    });

    await user.save(); // Save user to database (password gets hashed via pre-save middleware)

    // Generate JWT token for the new user
    const token = generateToken(user._id);

    // Return success response with token and user data (excluding sensitive info)
    res.status(201).json({
      message: 'User registered successfully',
      token, // JWT token for authentication
      user: {
        id: user._id, // User ID
        name: user.name, // User's name
        email: user.email, // User's email
        birth: user.birth, // Birth data for astrology
        preferences: user.preferences // User preferences
      }
    });
  } catch (error) {
    console.error('Registration error:', error); // Log error for debugging
    
    // Handle Mongoose validation errors specifically
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message); // Extract validation messages
      return res.status(400).json({
        message: 'Validation error',
        errors // Array of validation error messages
      });
    }

    // Generic server error for other issues
    res.status(500).json({
      message: 'Server error during registration'
    });
  }
};

// Authenticate existing user with email and password
// Validates credentials and returns JWT token if successful
// @route POST /api/users/login
// @access Public
// @param {Object} req.body - { email, password }
// @returns {Object} Success message, JWT token, and user data
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields are provided
    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password'
      });
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: 'Please provide a valid email address'
      });
    }

    // Find user by email (case-insensitive search)
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        message: 'No account found with this email address'
      });
    }

    // Verify password using bcrypt comparison
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Incorrect password'
      });
    }

    // Generate JWT token for authenticated user
    const token = generateToken(user._id);

    // Return success response with token and user data
    res.json({
      message: 'Login successful',
      token, // JWT token for future requests
      user: {
        id: user._id, // User ID
        name: user.name, // User's name
        email: user.email, // User's email
        birth: user.birth, // Birth data for astrology
        preferences: user.preferences // User preferences
      }
    });
  } catch (error) {
    console.error('Login error:', error); // Log error for debugging
    res.status(500).json({
      message: 'Server error during login'
    });
  }
};

// Get current authenticated user's profile data
// Requires valid JWT token (handled by authMiddleware)
// @route GET /api/users/me
// @access Private (requires authentication)
// @returns {Object} Current user's profile data
const getCurrentUser = async (req, res) => {
  try {
    // User object is attached to req by authMiddleware after token verification
    res.json({
      message: 'User data retrieved successfully',
      user: {
        id: req.user._id, // User ID from authenticated token
        name: req.user.name, // User's name
        email: req.user.email, // User's email
        birth: req.user.birth, // Birth data for astrology calculations
        preferences: req.user.preferences, // User preferences
        createdAt: req.user.createdAt // Account creation timestamp
      }
    });
  } catch (error) {
    console.error('Get current user error:', error); // Log error for debugging
    res.status(500).json({
      message: 'Server error retrieving user data'
    });
  }
};

// Update authenticated user's profile information
// Allows updating name, birth data, and preferences
// @route PUT /api/users/profile
// @access Private (requires authentication)
// @param {Object} req.body - { name, birth, preferences }
// @returns {Object} Updated user profile data
const updateProfile = async (req, res) => {
  try {
    const { name, birth, preferences } = req.body;
    const userId = req.user._id; // Get user ID from authenticated token

    // Build update object with only provided fields
    const updateData = {};
    if (name) updateData.name = name; // Update name if provided
    
    // Update birth data if provided, merging with existing data
    if (birth && typeof birth === 'object') {
      updateData.birth = {
        year: birth.year ?? req.user.birth?.year, // Use new value or keep existing
        month: birth.month ?? req.user.birth?.month,
        date: birth.date ?? req.user.birth?.date,
        hour: (birth.hour ?? req.user.birth?.hour) ?? 0, // Default to 0
        minute: (birth.minute ?? req.user.birth?.minute) ?? 0,
        place: birth.place ?? req.user.birth?.place,
        latitude: birth.latitude ?? req.user.birth?.latitude,
        longitude: birth.longitude ?? req.user.birth?.longitude,
        timezone: typeof birth.timezone === 'number' ? birth.timezone : (req.user.birth?.timezone ?? 0)
      };
    }
    
    // Merge preferences with existing ones
    if (preferences) updateData.preferences = { ...req.user.preferences, ...preferences };

    // Update user in database and return updated document
    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true } // Return updated doc, run validation
    ).select('-password'); // Exclude password from response

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Return success response with updated user data
    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        birth: user.birth,
        preferences: user.preferences,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Update profile error:', error); // Log error for debugging
    
    // Handle validation errors specifically
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      message: 'Server error updating profile'
    });
  }
};

// Delete authenticated user's account permanently
// @route DELETE /api/users/profile
// @access Private (requires authentication)
// @returns {Object} Success message
const deleteProfile = async (req, res) => {
  try {
    const userId = req.user._id; // Note: using req.user.id instead of _id

    // Delete user from database
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Return success response
    res.json({
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete profile error:', error); // Log error for debugging
    res.status(500).json({
      message: 'Server error deleting profile'
    });
  }
};

// Export all user controller functions
module.exports = {
  registerUser, // User registration
  loginUser, // User authentication
  getCurrentUser, // Get authenticated user's profile
  updateProfile, // Update user profile
  deleteProfile // Delete user account
};