const store = require('../config/store');

const createReminder = async (req, res) => {
    try {
        const reminder = { ...req.body, user: req.user._id, _id: Date.now().toString(), status: 'pending' };
        store.reminders.push(reminder);
        res.status(201).json(reminder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getReminders = async (req, res) => {
    try {
        const reminders = store.reminders.filter(r => r.user === req.user._id).sort((a, b) => new Date(a.date) - new Date(b.date));
        res.json(reminders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateReminderStatus = async (req, res) => {
    try {
        const reminder = store.reminders.find(r => r._id === req.params.id);
        if (!reminder) return res.status(404).json({ message: 'Reminder not found' });
        if (reminder.user !== req.user._id) return res.status(401).json({ message: 'Not authorized' });

        reminder.status = req.body.status || reminder.status;
        res.json(reminder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteReminder = async (req, res) => {
    try {
        const index = store.reminders.findIndex(r => r._id === req.params.id);
        if (index === -1) return res.status(404).json({ message: 'Reminder not found' });
        if (store.reminders[index].user !== req.user._id) return res.status(401).json({ message: 'Not authorized' });

        store.reminders.splice(index, 1);
        res.json({ message: 'Reminder removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createReminder, getReminders, updateReminderStatus, deleteReminder };
