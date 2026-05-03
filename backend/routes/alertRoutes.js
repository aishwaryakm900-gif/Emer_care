const express = require('express');
const router = express.Router();
const { triggerSOS, resolveAlert } = require('../controllers/alertController');

router.post('/', triggerSOS);
router.put('/:id/resolve', resolveAlert);

module.exports = router;
