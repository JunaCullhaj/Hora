// Main server file for Hora astrology app backend
const express = require('express'); // Web framework for Node.js
const mongoose = require('mongoose'); // MongoDB object modeling
const cors = require('cors'); // Cross-origin resource sharing
const dotenv = require('dotenv'); // Environment variables

dotenv.config(); // Load environment variables from .env

const app = express(); // Create Express application

// Middleware setup for handling requests
// Configure CORS to allow requests from the frontend
const corsOptions = {
  origin: function (origin, callback) {
    // Allow all origins in development
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }
    
    // Allow requests with no origin (like curl requests or mobile apps)
    if (!origin) return callback(null, true);
    
    // Allow localhost on any port (development)
    if (origin.startsWith('http://localhost:')) return callback(null, true);
    if (origin.startsWith('http://127.0.0.1:')) return callback(null, true);
    
    // Allow from environment variable (production)
    if (process.env.CORS_ORIGIN && origin === process.env.CORS_ORIGIN) {
      return callback(null, true);
    }
    
    // For other origins in production, reject
    console.log('CORS request rejected from:', origin);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true, // Allow cookies and auth headers
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], // Allowed HTTP methods
  allowedHeaders: ['Content-Type', 'Authorization'] // Allowed headers
};
app.use(cors(corsOptions)); // Apply CORS middleware
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Simple request logger for debugging client requests
app.use((req, res, next) => {
  const short = `${req.method} ${req.url}`; // Log method and URL
  const origin = req.headers.origin || req.headers.referer || req.headers.host;
  console.log(` ${short} from ${origin}`); // Log request origin
  next(); // Continue to next middleware
});

// Database connection
const MONGODB_URI = process.env.MONGODB_URI; // Get MongoDB URI from environment
if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set in .env. Please add it before starting the server.');
  process.exit(1); // Exit if no database URI
}
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Hora API' }); // Welcome message
});

// Test route to verify server is working
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' }); // Health check endpoint
});

// Routes - Load them and show detailed errors if they fail
console.log('Loading routes...');

// User routes for authentication and profile management
try {
  const userRoutes = require('./routes/userRoutes');
  console.log('userRoutes loaded');
  app.use('/api/users', userRoutes);
  console.log('/api/users routes registered');
} catch (error) {
  console.error('ERROR loading user routes:', error.message);
}

// AI routes for astrology readings and chat
try {
  const aiRoutes = require('./routes/aiRoutes');
  console.log('aiRoutes loaded');
  app.use('/api/ai', aiRoutes);
  console.log('/api/ai routes registered');
} catch (error) {
  console.error('ERROR loading AI routes:', error.message);
}

// Astro routes for horoscopes and natal charts
try {
  const astroRoutes = require('./routes/astroRoutes');
  console.log('astroRoutes loaded');
  app.use('/api/astro', astroRoutes);
  console.log('/api/astro routes registered');
} catch (error) {
  console.error('ERROR loading Astro routes:', error.message);
}

// Quiz routes for daily quizzes
try {
  const quizRoutes = require('./routes/quizRoutes');
  console.log('quizRoutes loaded');
  app.use('/api/quiz', quizRoutes);
  console.log('/api/quiz routes registered');
} catch (error) {
  console.error('ERROR loading Quiz routes:', error.message);
}

// Gamification routes for daily check-ins and points
try {
  const gamifyRoutes = require('./routes/gamifyRoutes');
  console.log('gamifyRoutes loaded');
  app.use('/api/gamify', gamifyRoutes);
  console.log('/api/gamify routes registered');
} catch (error) {
  console.error('ERROR loading Gamify routes:', error.message);
}

// Human Design routes for HD calculations
try {
  const hdRoutes = require('./routes/hdRoutes');
  console.log('hdRoutes loaded');
  app.use('/api/hd', hdRoutes);
  console.log('/api/hd routes registered');
} catch (error) {
  console.error('ERROR loading HD routes:', error.message);
}

// Destiny Matrix routes for numerology
try {
  const destinyRoutes = require('./routes/destinyRoutes');
  console.log('destinyRoutes loaded');
  app.use('/api/destiny', destinyRoutes);
  console.log('/api/destiny routes registered');
} catch (error) {
  console.error('ERROR loading Destiny routes:', error.message);
}

// Auth routes for Google OAuth
try {
  const authRoutes = require('./routes/authRoutes');
  console.log('authRoutes loaded');
  app.use('/auth', authRoutes);
  console.log('/auth routes registered');
} catch (error) {
  console.error('ERROR loading auth routes:', error.message);
}

console.log('All routes loaded');

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err); // Log errors
  res.status(500).json({ message: err.message || 'Server Error' }); // Return error response
});

// 404 handler - must be last
app.use((req, res) => {
  const now = new Date().toISOString(); // Current timestamp
  const clientInfo = {
    host: req.headers.host,
    origin: req.headers.origin,
    referer: req.headers.referer,
    'user-agent': req.headers['user-agent']
  };
  console.log('404 - Route not found:', req.method, req.url, 'at', now);
  console.log('   Incoming request headers (selected):', clientInfo);
  res.status(404).json({ 
    message: 'Route not found',
    requestedUrl: req.url,
    method: req.method,
    timestamp: now
  }); // Return 404 for unknown routes
});

const PORT = process.env.PORT || 5000; // Server port from env or default 5000
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}`);
  console.log(`Test with: http://localhost:${PORT}/api/test`);
});