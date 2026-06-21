const jwt = require('jsonwebtoken');
const store = require('../config/store');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretkey12345', { expiresIn: '30d' });
};

const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const userExists = store.users.find(u => u.email === email);
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }
        
        const newUser = {
            _id: Date.now().toString(),
            name,
            email,
            password // Storing in plain text for the prototype in-memory mock
        };
        store.users.push(newUser);

        res.status(201).json({
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            token: generateToken(newUser._id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = store.users.find(u => u.email === email && u.password === password);
        
        // Prototype Bypass: Auto-create user if they don't exist so login always succeeds!
        if (!user) {
            user = {
                _id: Date.now().toString(),
                name: email.split('@')[0] || "Demo User",
                email: email,
                password: password
            };
            store.users.push(user);
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getMe = async (req, res) => {
    res.json(req.user);
};

module.exports = { registerUser, loginUser, getMe };
