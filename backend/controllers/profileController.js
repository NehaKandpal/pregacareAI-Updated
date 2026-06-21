const store = require('../config/store');

const getProfile = async (req, res) => {
    try {
        const profile = store.profiles.find(p => p.user === req.user._id);
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const upsertProfile = async (req, res) => {
    try {
        const existingIndex = store.profiles.findIndex(p => p.user === req.user._id);
        const newProfile = { ...req.body, user: req.user._id, _id: existingIndex >= 0 ? store.profiles[existingIndex]._id : Date.now().toString() };
        
        if (existingIndex >= 0) {
            store.profiles[existingIndex] = newProfile;
        } else {
            store.profiles.push(newProfile);
        }
        res.json(newProfile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getProfile, upsertProfile };
