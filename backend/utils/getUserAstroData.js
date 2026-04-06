// Utility to process and normalize user birth data for astrology calculations
const { getComprehensiveNatal } = require('./astroAPI'); // Astrology API utilities

// Normalize birth input data to consistent format
function normalizeBirthInput({ birthDateISO, year, month, date, hour, minute, latitude, longitude, timezone }) {
  if (birthDateISO) {
    // Parse from ISO string if provided
    const d = new Date(birthDateISO);
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      date: d.getUTCDate(),
      hour: d.getUTCHours(),
      minute: d.getUTCMinutes(),
      latitude,
      longitude,
      timezone: typeof timezone === 'number' ? timezone : 0
    };
  }
  // Use individual date components
  return {
    year,
    month,
    date,
    hour: hour || 0,
    minute: minute || 0,
    latitude,
    longitude,
    timezone: typeof timezone === 'number' ? timezone : 0
  };
}

// Get comprehensive natal chart data for user
async function getUserAstroData(input) {
  const normalized = normalizeBirthInput(input); // Normalize input format
  const natal = await getComprehensiveNatal(normalized); // Calculate natal chart
  return { natal, birth: normalized }; // Return natal data and normalized birth info
}

// Export utility functions
module.exports = { getUserAstroData, normalizeBirthInput };