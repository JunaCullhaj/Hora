// AI Controller - Handles AI-powered astrology readings and chat
const { getComprehensiveNatal, getNatalBasics } = require('../utils/astroAPI'); // Astrology calculation utilities
const { calculateDestinyMatrix } = require('../utils/destinyMatrix'); // Numerology calculations
const { getUserAstroData } = require('../utils/getUserAstroData'); // User birth data processing
const { buildAstrocartographyLines } = require('../utils/astrocartography'); // Location-based astrology
const {
  getPlanetaryActivations,
  getDefinedCenters,
  getActivatedChannels
} = require('../utils/hdkit-calculations'); // Human Design calculations
const Chat = require('../models/Chat'); // Chat model for conversation history
const { GoogleGenerativeAI } = require('@google/generative-ai'); // Google's Gemini AI

// Initialize Gemini AI with API key from environment
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Build AI prompt from user's astrology data
async function buildPrompt({ name, birth, astroNatal, destiny, astrocartographySummary, humanDesignSummary }) {
  const lines = [];
  lines.push(`User: ${name || 'N/A'}`); // User name
  lines.push(`Birth: ${birth.year}-${String(birth.month).padStart(2, '0')}-${String(birth.date).padStart(2, '0')} ${String(birth.hour).padStart(2, '0')}:${String(birth.minute).padStart(2, '0')} TZ ${birth.timezone} @ (${birth.latitude}, ${birth.longitude}) ${birth.place || ''}`); // Birth details
  lines.push('— Destiny Matrix —'); // Numerology section
  lines.push(`Life Path: ${destiny.lifePathNumber}`);
  if (destiny.expressionNumber) lines.push(`Expression: ${destiny.expressionNumber}`);
  if (destiny.soulUrgeNumber) lines.push(`Soul Urge: ${destiny.soulUrgeNumber}`);
  lines.push('— Natal Highlights —'); // Key planetary positions
  const sun = Array.isArray(astroNatal?.planets) ? astroNatal.planets.find((p) => (p.name || '').toLowerCase() === 'sun') : null;
  const moon = Array.isArray(astroNatal?.planets) ? astroNatal.planets.find((p) => (p.name || '').toLowerCase() === 'moon') : null;
  if (sun && sun.sign) lines.push(`Sun: ${sun.sign}${sun.full_degree != null ? ` (${sun.full_degree}°)` : ''}`); // Sun sign and degree
  if (moon && moon.sign) lines.push(`Moon: ${moon.sign}${moon.full_degree != null ? ` (${moon.full_degree}°)` : ''}`); // Moon sign and degree
  if (astroNatal?.ascendant && astroNatal.ascendant.sign) lines.push(`Ascendant: ${astroNatal.ascendant.sign}`); // Rising sign
  if (astrocartographySummary) {
    lines.push('— Astrocartography —'); // Location-based astrology
    lines.push(astrocartographySummary);
  }
  if (humanDesignSummary) {
    lines.push('— Human Design —'); // Human Design profile
    lines.push(humanDesignSummary);
  }
  lines.push('\nWrite a warm, personalized reading that blends numerology, astrology, astrocartography, and human design. Avoid generic lists; explain themes, strengths, growth areas, and practical guidance. Keep it concise yet insightful.');
  return lines.join('\n'); // Return complete prompt
}

// Determine Human Design type from defined centers
function determineHDType(definedCenters) {
  if (definedCenters.Sacral && definedCenters.Ego) return 'Manifesting Generator'; // Both Sacral and Ego defined
  if (definedCenters.Sacral) return 'Generator'; // Sacral defined
  if (definedCenters.Ego && !definedCenters.Throat) return 'Manifestor'; // Ego defined, Throat undefined
  if (!definedCenters.Throat) return 'Reflector'; // Throat undefined
  return 'Projector'; // Default type
}

function determineHDAuthority(definedCenters) {
  if (definedCenters.SolarPlexus) return 'Emotional';
  if (definedCenters.Sacral) return 'Sacral';
  if (definedCenters.Spleen) return 'Splenic';
  if (definedCenters.Ego) return 'Ego';
  if (definedCenters.Head) return 'Mental';
  return 'Lunar';
}

function getDefinedCenterNames(definedCenters) {
  return Object.entries(definedCenters)
    .filter(([, defined]) => defined)
    .map(([center]) => center)
    .join(', ') || 'None';
}

function summarizeAstrocartography(lines) {
  if (!Array.isArray(lines) || lines.length === 0) return '';
  const summaries = lines.map((line) => {
    const body = line.body || 'Unknown';
    const type = line.type || 'line';
    let location = '';
    if (type === 'MC' || type === 'IC') {
      // Meridian line, key is longitude
      const coords = line.coordinates || [];
      if (coords.length > 0) {
        const lon = coords[0][1]; // longitude
        location = `along meridian ~${lon.toFixed(1)}°`;
      }
    } else if (type === 'ASC' || type === 'DSC') {
      // Parallel line, key is latitude
      const coords = line.coordinates || [];
      if (coords.length > 0) {
        const lat = coords[0][0]; // latitude
        location = `along parallel ~${lat.toFixed(1)}°`;
      }
    }
    return `${body} ${type} line ${location}`;
  });
  return `Astrocartography lines: ${summaries.join('; ')}.`;
}

async function computeHumanDesignSummary(birth) {
  const birthData = {
    year: birth.year,
    month: birth.month,
    date: birth.date,
    hour: birth.hour || 0,
    minute: birth.minute || 0,
    latitude: birth.latitude || 0,
    longitude: birth.longitude || 0,
    timezone: birth.timezone || 0
  };
  const birthISO = new Date(Date.UTC(birth.year, birth.month - 1, birth.date, birth.hour || 0, birth.minute || 0)).toISOString();
  const designDate = new Date(birthISO);
  designDate.setUTCDate(designDate.getUTCDate() - 88);
  const designData = {
    year: designDate.getUTCFullYear(),
    month: designDate.getUTCMonth() + 1,
    date: designDate.getUTCDate(),
    hour: designDate.getUTCHours(),
    minute: designDate.getUTCMinutes(),
    latitude: birth.latitude || 0,
    longitude: birth.longitude || 0,
    timezone: birth.timezone || 0
  };

  const [personality, design] = await Promise.all([
    getNatalBasics(birthData),
    getNatalBasics(designData)
  ]);

  const personalityActivations = getPlanetaryActivations(personality);
  const designActivations = getPlanetaryActivations(design);
  const definedCenters = getDefinedCenters(personalityActivations, designActivations);
  const activatedChannels = getActivatedChannels(personalityActivations, designActivations);
  const type = determineHDType(definedCenters);
  const authority = determineHDAuthority(definedCenters);
  const profile = 'Profile not calculated';

  return {
    type,
    authority,
    profile,
    definedCenters,
    activatedChannels
  };
}

async function buildUserAIContext(user) {
  const context = {
    userContext: `User Profile:\nName: ${user?.name || 'Unknown'}\nEmail: ${user?.email || 'Unknown'}`,
    astroSummary: '',
    destinySummary: '',
    astrocartographySummary: '',
    humanDesignSummary: ''
  };

  if (!user?.birth || !user.birth.year || !user.birth.month || !user.birth.date) {
    return context;
  }

  const birth = {
    date: user.birth.date,
    month: user.birth.month,
    year: user.birth.year,
    hour: user.birth.hour || 0,
    minute: user.birth.minute || 0,
    latitude: user.birth.latitude || 0,
    longitude: user.birth.longitude || 0,
    timezone: typeof user.birth.timezone === 'number' ? user.birth.timezone : 0,
    place: user.birth.place || ''
  };

  context.userContext += `\nBirth Information:\n- Date: ${birth.year}-${String(birth.month).padStart(2, '0')}-${String(birth.date).padStart(2, '0')}\n- Time: ${String(birth.hour).padStart(2, '0')}:${String(birth.minute).padStart(2, '0')}\n- Location: ${birth.place || 'Unknown'}\n- Coordinates: ${birth.latitude}, ${birth.longitude}\n- Timezone: UTC${birth.timezone >= 0 ? '+' : ''}${birth.timezone}`;

  const isoUTC = new Date(Date.UTC(birth.year, birth.month - 1, birth.date, birth.hour || 0, birth.minute || 0)).toISOString();
  const [astroNatal, destiny] = await Promise.all([
    getComprehensiveNatal(birth),
    calculateDestinyMatrix({ name: user.name, birthDateISO: isoUTC })
  ]);

  const astrocartography = buildAstrocartographyLines({ natal: astroNatal, isoUTC });
  const hdSummary = await computeHumanDesignSummary(birth);

  if (astroNatal) {
    const sun = Array.isArray(astroNatal.planets)
      ? astroNatal.planets.find((p) => (p.name || '').toLowerCase() === 'sun')
      : null;
    const moon = Array.isArray(astroNatal.planets)
      ? astroNatal.planets.find((p) => (p.name || '').toLowerCase() === 'moon')
      : null;
    const asc = astroNatal.ascendant;

    context.astroSummary = `Natal Snapshot:\n- Sun: ${sun?.sign || 'Unknown'}\n- Moon: ${moon?.sign || 'Unknown'}\n- Ascendant: ${asc?.sign || 'Unknown'}`;
  }

  if (destiny) {
    context.destinySummary = `Destiny Matrix:\n- Life Path: ${destiny.lifePathNumber}\n- Expression: ${destiny.expressionNumber || 'N/A'}\n- Soul Urge: ${destiny.soulUrgeNumber || 'N/A'}`;
  }

  if (astrocartography?.lines) {
    context.astrocartographySummary = summarizeAstrocartography(astrocartography.lines);
  }

  if (hdSummary) {
    context.humanDesignSummary = `Human Design:\n- Type: ${hdSummary.type}\n- Authority: ${hdSummary.authority}\n- Profile: ${hdSummary.profile}\n- Defined centers: ${getDefinedCenterNames(hdSummary.definedCenters)}`;
  }

  return context;
}

async function interpretDream(req, res) {
  try {
    const { dreamText, context } = req.body;
    if (!dreamText) return res.status(400).json({ message: 'dreamText is required' });
    
    const userPrompt = `Dream: ${dreamText}\n\nContext: ${JSON.stringify(context || {}, null, 2)}`;
    
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(`You are a compassionate dream interpreter who blends Jungian symbolism with astrology and spiritual insight. Offer gentle, practical guidance.\n\n${userPrompt}`);
    const text = result.response.text();
    res.json({ message: 'OK', interpretation: text });
  } catch (err) {
    console.error('interpretDream error:', err.message);
    res.status(500).json({ message: 'Failed to interpret dream', error: err.message });
  }
}

async function pastLifeReading(req, res) {
  try {
    const { natal, notes } = req.body;
    
    const prompt = `Natal (JSON): ${JSON.stringify(natal || {}, null, 2)}\n\nNotes: ${notes || ''}\n\nGenerate a concise past-life reading and practical integration steps.`;
    
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(`You are an expert astrologer focusing on karmic themes. Use South Node, Saturn, 12th house, Pluto and aspects to infer past-life patterns. Be grounded and empowering.\n\n${prompt}`);
    const text = result.response.text();
    res.json({ message: 'OK', reading: text });
  } catch (err) {
    console.error('pastLifeReading error:', err.message);
    res.status(500).json({ message: 'Failed to generate past life reading', error: err.message });
  }
}

// Handle general AI chat conversations with astrology context
async function generalChat(req, res) {
  try {
    const { message } = req.body; // User's message
    const user = req.user; // Authenticated user data

    if (!message) {
      return res.status(400).json({ message: 'Message is required' }); // Validate input
    }

    const {
      userContext,
      astroSummary,
      destinySummary,
      astrocartographySummary,
      humanDesignSummary
    } = await buildUserAIContext(user);

    const systemInstruction = `You are the Hora Oracle, an expert astrologer, numerologist, astrocartographer, and human design guide.

You always base your answers on the user's stored birth data and the derived systems below when relevant:
- Natal chart (signs, houses, angles)
- Destiny Matrix numerology (life path, expression, soul urge)
- Astrocartography emphasis (planets on angles by sign/house)
- Human Design fingerprint (type, authority, centers)

If the user asks about their natal chart, astrocartography, destiny matrix, or human design, answer using these calculated values instead of asking for birth data again. Only ask for birth details if none are available.

Be warm, mystical, insightful, and personalized. Keep responses under 120 words unless the user explicitly requests more depth.`;

    const fullPrompt = `${userContext}

${astroSummary ? `${astroSummary}\n` : ''}${destinySummary ? `${destinySummary}\n` : ''}${astrocartographySummary ? `${astrocartographySummary}\n` : ''}${humanDesignSummary ? `${humanDesignSummary}\n` : ''}

User's Question: ${message}`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(`${systemInstruction}\n\n${fullPrompt}`);
    const aiResponse = result.response.text();

    // Save chat to database when authenticated
    if (user?._id) {
      await Chat.create({
        userId: user._id,
        message,
        response: aiResponse,
        context: { astroSummary, destinySummary, astrocartographySummary, humanDesignSummary }
      });
    }

    res.json({ 
      message: 'OK', 
      response: aiResponse,
      hasUserData: !!user?.birth 
    });

  } catch (err) {
    console.error('generalChat error:', err.message);
    res.status(500).json({ 
      message: 'Failed to process chat', 
      error: err.message 
    });
  }
}

// Export AI controller functions
module.exports = {
  interpretDream, // Dream interpretation endpoint
  pastLifeReading, // Past life astrology reading
  generalChat // General AI chat with astrology context
};