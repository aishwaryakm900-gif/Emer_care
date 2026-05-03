// In-memory simple database
const db = {
    users: [], // { id, name, location: [lng, lat], medicalInfo: {}, phone: '' }
    alerts: [] // { id, issuerId, location: [lng, lat], active: true, medicalInfoSnapshot: {}, createdAt: Date }
};

module.exports = db;
