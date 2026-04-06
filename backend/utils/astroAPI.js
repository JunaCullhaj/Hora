const axios = require('axios');

const FREE_ASTRO_API_KEY = process.env.FREE_ASTRO_API_KEY;
const FREE_ASTRO_BASE_URL = 'https://api.freeastroapi.com';

// ─── Zodiac helpers ──────────────────────────────────────────────────────────

const SIGNS = [
  'Aries','Taurus','Gemini','Cancer','Leo','Virgo',
  'Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'
];

const normDeg     = d => ((d % 360) + 360) % 360;
const signFromDeg = d => SIGNS[Math.floor(normDeg(d) / 30) % 12];
const toR         = d => d * Math.PI / 180;

/**
 * Convert our internal input to the Free Astro API's expected request body.
 */
function toFreeAstroPayload({ date, month, year, hour = 0, minute = 0, latitude, longitude, timezone }) {
  return {
    name: 'User',
    year: year,
    month: month,
    day: date,
    time_known: true,
    hour: hour,
    minute: minute,
    city: 'New York', // Required field, will be overridden by lat/lng
    lat: latitude,
    lng: longitude,
    tz_str: typeof timezone === 'number' ? 'UTC' : (timezone || 'AUTO'),
    house_system: 'placidus',
    zodiac_type: 'tropical'
  };
}

/**
 * Normalise the Free Astro API response into our internal shape:
 * { planets: [{name, sign, full_degree, degree}], houses: [...], ascendant: {sign, degree, longitude} }
 */
function normaliseFreeAstroResponse(data) {
  const result = data.result ?? data;

  // ── Planets ──
  const rawPlanets = result.planets ?? [];
  const PLANET_ORDER = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','Chiron','NorthNode','Lilith'];

  const planets = PLANET_ORDER
    .filter(name => {
      const planet = rawPlanets.find(p => p.name === name || p.id === name.toLowerCase());
      return planet;
    })
    .map(name => {
      const p = rawPlanets.find(p => p.name === name || p.id === name.toLowerCase());
      if (!p) return null;

      const abs_pos = p.abs_pos ?? 0;
      const pos = p.pos ?? (abs_pos % 30);

      return {
        name,
        sign: p.sign ?? signFromDeg(abs_pos),
        full_degree: abs_pos,
        degree: pos,
      };
    })
    .filter(Boolean);

  // ── Houses ──
  const rawHouses = result.houses ?? [];
  const houses = rawHouses.map(h => ({
    id: h.house,
    name: h.house.toString(),
    sign: h.sign ?? signFromDeg(h.abs_pos ?? 0),
    longitude: h.abs_pos ?? 0,
    degree: h.pos ?? ((h.abs_pos ?? 0) % 30),
  }));

  // ── Ascendant ──
  const rawAngles = result.angles_details ?? result.angles ?? {};
  const ascendant = rawAngles.asc ? {
    sign: rawAngles.asc.sign ?? signFromDeg(rawAngles.asc.abs_pos ?? 0),
    degree: rawAngles.asc.pos ?? ((rawAngles.asc.abs_pos ?? 0) % 30),
    longitude: rawAngles.asc.abs_pos ?? 0,
  } : {
    sign: signFromDeg(result.angles?.asc ?? 0),
    degree: (result.angles?.asc ?? 0) % 30,
    longitude: result.angles?.asc ?? 0,
  };

  return { planets, houses, ascendant, source: 'freeastroapi' };
}

async function fetchFreeAstro(endpoint, input) {
  const payload = toFreeAstroPayload(input);
  const url = `${FREE_ASTRO_BASE_URL}${endpoint}`;

  const { data } = await axios.post(url, payload, {
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': FREE_ASTRO_API_KEY,
    },
    timeout: 20000,
  });

  if (data.error) {
    throw new Error(`API error: ${data.error}`);
  }

  return normaliseFreeAstroResponse(data);
}

// ─── Local VSOP87 fallback ───────────────────────────────────────────────────

function calcJD(year, month, day, hour, minute) {
  if (month <= 2) { year -= 1; month += 12; }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716))
       + Math.floor(30.6001 * (month + 1))
       + day + B - 1524.5
       + (hour + minute / 60) / 24;
}

function calcSunLongitude(T) {
  const L0    = normDeg(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M     = normDeg(357.52911 + 35999.05029 * T - 0.0001536 * T * T);
  const Mrad  = toR(M);
  const C     = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad)
              + (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad)
              +  0.000289 * Math.sin(3 * Mrad);
  const omega = normDeg(125.04 - 1934.136 * T);
  return normDeg(L0 + C - 0.00569 - 0.00478 * Math.sin(toR(omega)));
}

function calcMoonLongitude(T) {
  const Lp = normDeg(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D  = normDeg(297.8501921 + 445267.1142695  * T - 0.0016802 * T * T);
  const M  = normDeg(357.52910918 + 35999.0502909  * T);
  const Mp = normDeg(134.9633964 + 477198.8675055  * T + 0.0087414 * T * T);
  const F  = normDeg(93.2720950  + 483202.0175233  * T - 0.0036539 * T * T);
  const E  = 1 - 0.002516 * T - 0.0000074 * T * T;
  return normDeg(Lp
    + 6.2887 * Math.sin(toR(Mp))
    + 1.2740 * Math.sin(toR(2*D - Mp))
    + 0.6583 * Math.sin(toR(2*D))
    + 0.2136 * Math.sin(toR(2*Mp))
    + 0.1851 * Math.sin(toR(M)) * E
    + 0.1144 * Math.sin(toR(2*F - 2*D))
    - 0.1093 * Math.sin(toR(2*F))
    - 0.0587 * Math.sin(toR(2*D - M)) * E
    + 0.0571 * Math.sin(toR(2*D - M - Mp)) * E
    - 0.0533 * Math.sin(toR(2*D + Mp))
    - 0.0459 * Math.sin(toR(M - Mp)) * E
    + 0.0410 * Math.sin(toR(2*D - 2*Mp))
    + 0.0347 * Math.sin(toR(M + Mp)) * E
  );
}

// VSOP87 mean elements — Meeus Table 31.a
const PLANET_ELEMENTS = {
  Mercury: { L0: 252.250906, L1: 149474.0722491 },
  Venus:   { L0: 181.979801, L1:  58519.2130302 },
  Mars:    { L0: 355.433000, L1:  19141.6964471 },
  Jupiter: { L0:  34.351519, L1:   3036.3027748 },
  Saturn:  { L0:  50.077444, L1:   1223.5110686 },
  Uranus:  { L0: 314.055005, L1:    429.8640561 },
  Neptune: { L0: 304.348665, L1:    219.8833092 },
  Pluto:   { L0: 238.928880, L1:    145.2078800 },
};

const calcPlanetLng = (name, T) =>
  normDeg(PLANET_ELEMENTS[name].L0 + PLANET_ELEMENTS[name].L1 * T);

function calcGMST(JD) {
  const T   = (JD - 2451545.0) / 36525.0;
  const JD0 = Math.floor(JD + 0.5) - 0.5;
  const UT1 = (JD - JD0) * 86400.0;
  const gmst = 67310.54841
    + (876600.0 * 3600.0 + 8640184.812866) * T
    + 0.093104 * T * T - 6.2e-6 * T * T * T;
  return ((gmst + 1.00273790935 * UT1) % 86400 + 86400) % 86400 / 3600.0;
}

function obliquity(T) {
  return toR(23.4392911 - 0.0130041667 * T - 0.000000163889 * T * T + 0.00000050361111 * T * T * T);
}

function calcAscendant(JD, lat, lon) {
  const T     = (JD - 2451545.0) / 36525.0;
  const lmst  = ((calcGMST(JD) + lon / 15.0) % 24.0 + 24.0) % 24.0;
  const theta = toR(lmst * 15.0);
  const eps   = obliquity(T);
  return normDeg(Math.atan2(
    Math.sin(theta) * Math.cos(eps) + Math.tan(toR(lat)) * Math.sin(eps),
    -Math.cos(theta)
  ) * 180 / Math.PI);
}

function calcMidheaven(JD, lon) {
  const T    = (JD - 2451545.0) / 36525.0;
  const lmst = ((calcGMST(JD) + lon / 15.0) % 24.0 + 24.0) % 24.0;
  const ramc = (lmst * 15.0) % 360.0;
  const eps  = obliquity(T);
  let mc = Math.atan2(Math.tan(toR(ramc)), Math.cos(eps)) * 180 / Math.PI;
  if (ramc >= 90  && ramc < 270) mc += 180;
  else if (ramc >= 270)          mc += 360;
  return normDeg(mc);
}

function calcHouses(JD, lat, lon) {
  const asc = calcAscendant(JD, lat, lon);
  const mc  = calcMidheaven(JD, lon);
  const ic  = normDeg(mc  + 180);
  const dsc = normDeg(asc + 180);
  const interp = (a, b, f) => normDeg(a + (((b - a) + 540) % 360 - 180) * f);
  const h = (id, lng) => ({ id, sign: signFromDeg(lng), longitude: +lng.toFixed(4), degree: +(lng % 30).toFixed(4) });
  return [
    h(1,  asc),
    h(2,  interp(asc, ic,  1/3)),
    h(3,  interp(asc, ic,  2/3)),
    h(4,  ic),
    h(5,  interp(ic,  dsc, 1/3)),
    h(6,  interp(ic,  dsc, 2/3)),
    h(7,  dsc),
    h(8,  interp(dsc, mc,  1/3)),
    h(9,  interp(dsc, mc,  2/3)),
    h(10, mc),
    h(11, interp(mc,  asc + 360, 1/3)),
    h(12, interp(mc,  asc + 360, 2/3)),
  ];
}

function computeLocalNatal({ date, month, year, hour = 0, minute = 0,
                              latitude = 0, longitude = 0, timezone = 0 }) {
  // Convert local time → UTC (only if timezone is numeric offset)
  let h = typeof timezone === 'number' ? hour - timezone : hour;
  let d = date, mo = month, y = year;
  if (h < 0)  { h += 24; d--; if (d < 1)  { mo--; if (mo < 1)  { mo = 12; y--; } d = new Date(y, mo, 0).getDate(); } }
  if (h >= 24){ h -= 24; d++; const dim = new Date(y, mo, 0).getDate(); if (d > dim) { d = 1; mo++; if (mo > 12) { mo = 1; y++; } } }

  const JD = calcJD(y, mo, d, h, minute);
  const T  = (JD - 2451545.0) / 36525.0;
  const asc = calcAscendant(JD, latitude, longitude);

  const p = (name, lng) => ({ name, sign: signFromDeg(lng), full_degree: +lng.toFixed(4), degree: +lng.toFixed(4) });

  const planets = [
    p('Sun',     calcSunLongitude(T)),
    p('Moon',    calcMoonLongitude(T)),
    p('Mercury', calcPlanetLng('Mercury', T)),
    p('Venus',   calcPlanetLng('Venus',   T)),
    p('Mars',    calcPlanetLng('Mars',    T)),
    p('Jupiter', calcPlanetLng('Jupiter', T)),
    p('Saturn',  calcPlanetLng('Saturn',  T)),
    p('Uranus',  calcPlanetLng('Uranus',  T)),
    p('Neptune', calcPlanetLng('Neptune', T)),
    p('Pluto',   calcPlanetLng('Pluto',   T)),
    // Chiron, NorthNode, Lilith not available locally — omitted in fallback
  ];

  const houses    = calcHouses(JD, latitude, longitude);
  const ascendant = { sign: signFromDeg(asc), degree: +(asc % 30).toFixed(4), longitude: +asc.toFixed(4) };

  console.log(`[astroAPI] local VSOP87 — Sun=${planets[0].sign} Moon=${planets[1].sign} Asc=${ascendant.sign}`);
  return { planets, houses, ascendant, source: 'local-vsop87' };
}

// ─── Public API ───────────────────────────────────────────────────────────────

async function getNatalBasics(input) {
  if (FREE_ASTRO_API_KEY) {
    try {
      const result = await fetchFreeAstro('/api/v1/natal/calculate', input);
      console.log('[astroAPI] using Free Astro API');
      return result;
    } catch (err) {
      console.warn('[astroAPI] Free Astro API failed:', err.response?.data ?? err.message);
    }
  }

  console.warn('[astroAPI] using local VSOP87 fallback');
  return computeLocalNatal(input);
}

async function getSynastry(person1, person2) {
  if (FREE_ASTRO_API_KEY) {
    try {
      const payload = {
        person_a: {
          datetime: `${person1.year}-${String(person1.month).padStart(2, '0')}-${String(person1.date).padStart(2, '0')}T${String(person1.hour || 0).padStart(2, '0')}:${String(person1.minute || 0).padStart(2, '0')}:00`,
          location: { lat: person1.latitude, lng: person1.longitude },
          tz_str: typeof person1.timezone === 'number' ? 'UTC' : (person1.timezone || 'AUTO')
        },
        person_b: {
          datetime: `${person2.year}-${String(person2.month).padStart(2, '0')}-${String(person2.date).padStart(2, '0')}T${String(person2.hour || 0).padStart(2, '0')}:${String(person2.minute || 0).padStart(2, '0')}:00`,
          location: { lat: person2.latitude, lng: person2.longitude },
          tz_str: typeof person2.timezone === 'number' ? 'UTC' : (person2.timezone || 'AUTO')
        },
        settings: {
          aspect_set: 'major_plus'
        }
      };

      const url = `${FREE_ASTRO_BASE_URL}/api/v1/western/synastrycards`;

      const { data } = await axios.post(url, payload, {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': FREE_ASTRO_API_KEY,
        },
        timeout: 20000,
      });

      if (data.error) {
        throw new Error(`API error: ${data.error}`);
      }

      console.log('[astroAPI] using Free Astro API for synastry');
      return data;
    } catch (err) {
      console.warn('[astroAPI] Free Astro API synastry failed:', err.response?.data ?? err.message);
    }
  }

  // Fallback: calculate basic compatibility using local data
  console.warn('[astroAPI] using local synastry fallback');
  const natal1 = await getNatalBasics(person1);
  const natal2 = await getNatalBasics(person2);
  return calculateSynastryCompatibility(natal1, natal2);
}

async function getTransits(birthData, currentDate = new Date()) {
  if (FREE_ASTRO_API_KEY) {
    try {
      const payload = {
        natal: {
          name: 'User',
          year: birthData.year,
          month: birthData.month,
          day: birthData.date,
          hour: birthData.hour || 0,
          minute: birthData.minute || 0,
          lat: birthData.latitude,
          lng: birthData.longitude,
          tz_str: typeof birthData.timezone === 'number' ? 'UTC' : (birthData.timezone || 'AUTO')
        },
        transit_date: currentDate.toISOString(),
        current_lat: birthData.latitude,
        current_lng: birthData.longitude,
        tz_str: typeof birthData.timezone === 'number' ? 'UTC' : (birthData.timezone || 'AUTO')
      };

      const url = `${FREE_ASTRO_BASE_URL}/api/v1/transits/calculate`;

      const { data } = await axios.post(url, payload, {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': FREE_ASTRO_API_KEY,
        },
        timeout: 20000,
      });

      if (data.error) {
        throw new Error(`API error: ${data.error}`);
      }

      console.log('[astroAPI] using Free Astro API for transits');
      return data;
    } catch (err) {
      console.warn('[astroAPI] Free Astro API transits failed:', err.response?.data ?? err.message);
    }
  }

  // Fallback: just return current planetary positions
  console.warn('[astroAPI] using local transits fallback');
  return await getNatalBasics({
    date: currentDate.getDate(),
    month: currentDate.getMonth() + 1,
    year: currentDate.getFullYear(),
    hour: currentDate.getHours(),
    minute: currentDate.getMinutes(),
    latitude: birthData.latitude || 0,
    longitude: birthData.longitude || 0,
    timezone: birthData.timezone || 0
  });
}

function calculateSynastryCompatibility(natal1, natal2) {
  // Simple compatibility calculation based on sun-moon aspects
  const sun1 = natal1.planets.find(p => p.name === 'Sun');
  const moon1 = natal1.planets.find(p => p.name === 'Moon');
  const sun2 = natal2.planets.find(p => p.name === 'Sun');
  const moon2 = natal2.planets.find(p => p.name === 'Moon');

  let score = 50; // Base score

  if (sun1 && sun2) {
    const diff = Math.abs(sun1.full_degree - sun2.full_degree) % 360;
    if (diff < 30 || diff > 330) score += 20; // Conjunction
    else if (diff > 60 && diff < 120) score += 15; // Trine
  }

  if (moon1 && moon2) {
    const diff = Math.abs(moon1.full_degree - moon2.full_degree) % 360;
    if (diff < 30 || diff > 330) score += 15;
  }

  // Sun-moon interaspects
  if (sun1 && moon2) {
    const diff = Math.abs(sun1.full_degree - moon2.full_degree) % 360;
    if (diff < 30 || diff > 330) score += 25; // Very compatible
  }

  return {
    overallScore: Math.min(100, score),
    description: score > 80 ? 'Excellent compatibility' : score > 60 ? 'Good compatibility' : 'Moderate compatibility'
  };
}

const getComprehensiveNatal = getNatalBasics;

module.exports = { getNatalBasics, getComprehensiveNatal, getSynastry, getTransits };