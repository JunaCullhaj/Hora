const express = require('express');
const router = express.Router();
const { natal, astrocartography, synastry, transits, getHoroscope } = require('../controllers/astroController');

// POST /api/astro/natal
router.post('/natal', natal);

// POST /api/astro/astrocartography
router.post('/astrocartography', astrocartography);

// POST /api/astro/synastry
router.post('/synastry', synastry);

// GET /api/astro/transits
router.get('/transits', transits);

// GET /api/astro/horoscope/:period?sign=aries
router.get('/horoscope/:period', getHoroscope);

module.exports = router;