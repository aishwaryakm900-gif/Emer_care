const db = require('../utils/db');
const { getIo } = require('../socket/socketHandler');

// @desc    Trigger SOS Alert Network-Wide
// @route   POST /api/alerts
const triggerSOS = (req, res) => {
    try {
        const deviceId = req.headers['x-device-id'];
        if (!deviceId) return res.status(400).json({ success: false, message: 'No Device ID' });

        const issuer = db.users.find(u => u.id === deviceId);

        const alertId = Date.now().toString();

        const alert = {
            id: alertId,
            issuerId: issuer.id,
            active: true,
            medicalInfoSnapshot: issuer.medicalInfo,
            createdAt: new Date()
        };
        db.alerts.push(alert);

        const io = getIo();

        const genericAlertPayload = {
            alertId: alert.id,
            issuerId: issuer.id,
            issuerName: issuer.name,
            issuerPhone: issuer.phone,
            medicalInfo: alert.medicalInfoSnapshot,
            timestamp: alert.createdAt
        };

        // Broadcast to EVERYONE indiscriminately on the same server (Local Wi-Fi)
        io.emit('sos-alert', genericAlertPayload);

        res.status(201).json({
            success: true,
            alert,
            notifiedUsersCount: db.users.length - 1
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Resolve an Alert
// @route   PUT /api/alerts/:id/resolve
const resolveAlert = (req, res) => {
    try {
        const deviceId = req.headers['x-device-id'];
        const alertIndex = db.alerts.findIndex(a => a.id === req.params.id);

        if (alertIndex === -1) {
            return res.status(404).json({ success: false, message: 'Alert not found' });
        }

        if (db.alerts[alertIndex].issuerId !== deviceId) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }

        db.alerts[alertIndex].active = false;

        const io = getIo();
        io.emit('sos-resolved', { alertId: req.params.id });

        res.status(200).json({ success: true, data: db.alerts[alertIndex] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { triggerSOS, resolveAlert };
