const db = require('../utils/db');

// @desc    Update user profile & medical info
// @route   PUT /api/users/profile
const updateProfile = (req, res) => {
    try {
        const deviceId = req.headers['x-device-id'];
        const { phone, medicalInfo, name } = req.body;

        if (!deviceId) return res.status(400).json({ success: false, message: 'No Device ID' });

        let user = db.users.find(u => u.id === deviceId);
        
        if (user) {
            user.phone = phone;
            user.medicalInfo = medicalInfo;
            if(name) user.name = name;
        } else {
            // Create implicitly if not exists
            user = { id: deviceId, phone, medicalInfo, name: name || 'Anonymous Node', location: null };
            db.users.push(user);
        }

        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update user location
// @route   PUT /api/users/location
const updateLocation = (req, res) => {
    try {
        const deviceId = req.headers['x-device-id'];
        const { longitude, latitude } = req.body;

        if (!deviceId) return res.status(400).json({ success: false, message: 'No Device ID' });
        if (longitude === undefined || latitude === undefined) {
             return res.status(400).json({ success: false, message: 'Please provide longitude and latitude' });
        }

        let user = db.users.find(u => u.id === deviceId);
        
        if (user) {
            user.location = [longitude, latitude];
        } else {
            user = { id: deviceId, location: [longitude, latitude], medicalInfo: {}, name: 'Anonymous Node', phone: '' };
            db.users.push(user);
        }

        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get Me
// @route   GET /api/users/me
const getMe = (req, res) => {
    const deviceId = req.headers['x-device-id'];
    let user = db.users.find(u => u.id === deviceId);
    if(!user) {
         user = { id: deviceId, location: null, medicalInfo: {}, name: 'Anonymous Node', phone: '' };
         db.users.push(user);
    }
    res.status(200).json(user);
};

module.exports = {
   updateProfile,
   updateLocation,
   getMe
};
