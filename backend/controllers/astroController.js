const axios = require('axios');
const { getNatalBasics, getSynastry, getTransits } = require('../utils/astroAPI');
const { getUserAstroData } = require('../utils/getUserAstroData');
const { buildAstrocartographyLines } = require('../utils/astrocartography');

const EXTERNAL_HOROSCOPE_BASE = 'https://freehoroscopeapi.com/api/v1';

// Map 3-letter sign abbreviations to full names
const SIGN_MAP = {
  'Ari': 'Aries', 'Tau': 'Taurus', 'Gem': 'Gemini', 'Can': 'Cancer',
  'Leo': 'Leo', 'Vir': 'Virgo', 'Lib': 'Libra', 'Sco': 'Scorpio',
  'Sag': 'Sagittarius', 'Cap': 'Capricorn', 'Aqu': 'Aquarius', 'Pis': 'Pisces'
};

function normalizeSign(sign) {
  return SIGN_MAP[sign] || sign;
}

async function natal(req, res) {
  try {
    const { date, month, year, hour, minute, latitude, longitude, timezone } = req.body;
    if (![date, month, year, hour, minute, latitude, longitude].every((v) => v !== undefined)) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const natalData = await getNatalBasics({ date, month, year, hour, minute, latitude, longitude, timezone: timezone ?? 0 });
    
    // Extract sun sign, moon sign, and ascendant from natal data
    let sunSign = 'Unknown';
    let moonSign = 'Unknown';
    let ascendant = 'Unknown';

    console.log('Natal API Response:', JSON.stringify(natalData, null, 2));

    // Extract ascendant - handle different response formats
    if (natalData.ascendant?.sign) {
      ascendant = normalizeSign(natalData.ascendant.sign);
    } else if (typeof natalData.ascendant === 'string') {
      ascendant = normalizeSign(natalData.ascendant);
    } else if (natalData.ascendant?.name) {
      ascendant = normalizeSign(natalData.ascendant.name);
    }

    // Extract sun and moon signs from planets array
    if (natalData.planets && Array.isArray(natalData.planets)) {
      // Try various naming conventions
      const sunPlanet = natalData.planets.find(p => 
        p.name === 'Sun' || p.name === 'SUN' || p.name === 'sun' || 
        p.body === 'Sun' || p.body === 'SUN'
      );
      const moonPlanet = natalData.planets.find(p => 
        p.name === 'Moon' || p.name === 'MOON' || p.name === 'moon' || 
        p.body === 'Moon' || p.body === 'MOON'
      );
      
      if (sunPlanet?.sign) sunSign = normalizeSign(sunPlanet.sign);
      if (moonPlanet?.sign) moonSign = normalizeSign(moonPlanet.sign);
    }

    // Extract all planets from rawData
    const allPlanets = [];
    if (natalData.planets && Array.isArray(natalData.planets)) {
      natalData.planets.forEach(p => {
        const planetName = p.name || p.body || 'Unknown';
        const planetSign = normalizeSign(p.sign) || 'Unknown';
        const planetFullDegree = p.full_degree || p.longitude || 0;
        const planetDegree = p.degree || (planetFullDegree % 30);
        allPlanets.push({
          name: planetName,
          sign: planetSign,
          full_degree: planetFullDegree,
          degree: planetDegree
        });
      });
    }

    const data = {
      sunSign,
      moonSign,
      ascendant,
      planets: allPlanets,
      houses: natalData.houses || null,
      rawData: natalData // Include raw data for reference
    };

    console.log('Extracted astro data:', data);
    return res.json({ message: 'OK', data });
  } catch (err) {
    console.error('astroController.natal error:', err.message);
    return res.status(500).json({ message: 'Astro API error', error: err.message });
  }
}

async function getHoroscope(req, res) {
  try {
    const { period } = req.params;
    const { sign } = req.query;

    if (!sign) {
      return res.status(400).json({ message: 'Missing required sign query parameter' });
    }

    const normalizedPeriod = period?.toLowerCase();
    const allowed = ['daily', 'weekly', 'monthly'];
    if (!allowed.includes(normalizedPeriod)) {
      return res.status(400).json({ message: 'Invalid period. Use daily, weekly, or monthly.' });
    }

    const response = await axios.get(`${EXTERNAL_HOROSCOPE_BASE}/get-horoscope/${normalizedPeriod}`, {
      params: { sign }
    });

    return res.json(response.data);
  } catch (err) {
    console.error('astroController.getHoroscope error:', err.message || err);
    const status = err.response?.status || 500;
    const message = err.response?.data?.message || err.message || 'Horoscope fetch error';
    return res.status(status).json({ message, error: err.response?.data || err.message });
  }
}

module.exports = { natal };

async function astrocartography(req, res) {
  try {
    const { birthDateISO, year, month, date, hour, minute, latitude, longitude, timezone, place } = req.body;
    const { natal, birth } = await getUserAstroData({ birthDateISO, year, month, date, hour, minute, latitude, longitude, timezone });
    const isoUTC = new Date(Date.UTC(birth.year, birth.month - 1, birth.date, birth.hour || 0, birth.minute || 0)).toISOString();

    const acg = buildAstrocartographyLines({ natal, isoUTC });
    return res.json({ message: 'OK', birth: { ...birth, place }, isoUTC, natal, astrocartography: acg });
  } catch (err) {
    console.error('astroController.astrocartography error:', err.message);
    return res.status(500).json({ message: 'Astrocartography error', error: err.message });
  }
}

module.exports.astrocartography = astrocartography;

async function synastry(req, res) {
  try {
    const { person1, person2 } = req.body;
    
    // person1 and person2 should have birth details
    if (!person1 || !person2) {
      return res.status(400).json({ message: 'Missing person1 or person2 data' });
    }

    // Get synastry data using Free Astro API
    const synastryData = await getSynastry(person1, person2);

    return res.json({ 
      message: 'OK', 
      synastry: synastryData
    });
  } catch (err) {
    console.error('astroController.synastry error:', err.message);
    return res.status(500).json({ message: 'Synastry error', error: err.message });
  }
}

module.exports.synastry = synastry;
module.exports.getHoroscope = getHoroscope;

async function transits(req, res) {
  try {
    const { birthData } = req.body;
    
    if (!birthData) {
      return res.status(400).json({ message: 'Missing birth data' });
    }

    // Get current date/time
    const now = new Date();
    
    const transitData = await getTransits(birthData, now);

    return res.json({ 
      message: 'OK', 
      currentDate: now.toISOString(),
      transits: transitData 
    });
  } catch (err) {
    console.error('astroController.transits error:', err.message);
    return res.status(500).json({ message: 'Transits error', error: err.message });
  }
}

module.exports.transits = transits;