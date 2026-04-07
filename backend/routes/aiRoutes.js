// AI routes for astrology readings and chat functionality
const express = require('express');
const router = express.Router();
const { optionalAuth, requireAuth } = require('../middleware/authMiddleware');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const {
  interpretDream,
  pastLifeReading,
  generalChat
} = require('../controllers/aiController');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// POST /api/ai/dream - Interpret dreams (requires auth)
router.post('/dream', requireAuth, interpretDream);

// POST /api/ai/past-life - Past life astrology reading (requires auth)
router.post('/past-life', requireAuth, pastLifeReading);

// POST /api/ai/chat - General AI chat with astrology context (optional auth)
router.post('/chat', optionalAuth, generalChat);

// POST /api/ai/tarot
router.post('/tarot', optionalAuth, async (req, res) => {
  try {
    const { cards } = req.body;
    if (!Array.isArray(cards) || cards.length < 3) {
      return res.status(400).json({ message: 'Provide at least 3 tarot cards' });
    }

    const prompt = `
You are an ancient, mystical Tarot Oracle.
A user has drawn these three cards: ${cards.join(', ')}.

Please provide a detailed, immersive reading following this structure:
1. Past (${cards[0]}): Write 1 paragraph with 3 sentences about the energies that led here.
2. Present (${cards[1]}): Write 1 paragraph with 3 sentences about current obstacles and hidden truths.
3. Future (${cards[2]}): Write 1 paragraph with 3 sentences about the potential outcome and spiritual advice.

Tone: Enigmatic, poetic, and encouraging. Use metaphors related to stars, shadows, and fate.
Do not use Markdown headers. Use quotation marks for the card names.
    `.trim();

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    const reading = result.response.text();

    res.json({ message: 'OK', reading });
  } catch (err) {
    console.error('tarot error:', err.message);
    res.status(500).json({ message: 'Failed to generate tarot reading', error: err.message });
  }
});

// Export the router
module.exports = router;