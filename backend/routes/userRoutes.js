const express = require('express');
const router = express.Router();
const { updateProfile, updateLocation, getMe } = require('../controllers/userController');

router.get('/me', getMe);
router.put('/profile', updateProfile);
router.put('/location', updateLocation);

module.exports = router;
