import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Calendar, CheckCircle, Trash2 } from 'lucide-react';

const Reminders = () => {
    const [reminders, setReminders] = useState([]);
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');

    const fetchReminders = async () => {
        try {
            const res = await api.get('/reminders');
            setReminders(res.data);
        } catch (error) {
            console.error('Error fetching reminders', error);
        }
    };

    useEffect(() => {
        fetchReminders();
    }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await api.post('/reminders', { title, date });
            setTitle('');
            setDate('');
            fetchReminders();
        } catch (error) {
            console.error('Error adding reminder', error);
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        try {
            await api.put(`/reminders/${id}`, { status: currentStatus === 'pending' ? 'completed' : 'pending' });
            fetchReminders();
        } catch (error) {
            console.error('Error updating status', error);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/reminders/${id}`);
            fetchReminders();
        } catch (error) {
            console.error('Error deleting reminder', error);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold text-gray-900">Reminders & Checkups</h1>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Add New Reminder</h2>
                <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                        <label className="block text-sm font-medium text-gray-700">Reminder Title</label>
                        <input type="text" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Doctor Appointment, Ultrasound" className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div className="flex-1 w-full">
                        <label className="block text-sm font-medium text-gray-700">Date & Time</label>
                        <input type="datetime-local" required value={date} onChange={e => setDate(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-6 rounded-md h-[42px]">
                        Add
                    </button>
                </form>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Reminders</h2>
                {reminders.length === 0 ? (
                    <p className="text-gray-500 py-4">No reminders set.</p>
                ) : (
                    <ul className="space-y-4">
                        {reminders.map(reminder => (
                            <li key={reminder._id} className={`flex items-center justify-between p-4 rounded-lg border ${reminder.status === 'completed' ? 'bg-gray-50 border-gray-200 opacity-70' : 'bg-white border-primary-200 shadow-sm'}`}>
                                <div className="flex items-center">
                                    <div className={`p-2 rounded-full mr-4 ${reminder.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-primary-100 text-primary-600'}`}>
                                        <Calendar className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className={`font-bold text-lg ${reminder.status === 'completed' ? 'text-gray-500 line-through' : 'text-gray-900'}`}>{reminder.title}</h3>
                                        <p className="text-sm text-gray-500">{new Date(reminder.date).toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <button onClick={() => toggleStatus(reminder._id, reminder.status)} className={`p-2 rounded-full hover:bg-gray-100 ${reminder.status === 'completed' ? 'text-green-600' : 'text-gray-400'}`}>
                                        <CheckCircle className="w-6 h-6" />
                                    </button>
                                    <button onClick={() => handleDelete(reminder._id)} className="p-2 rounded-full hover:bg-red-50 text-red-500">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default Reminders;
