import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const Profile = () => {
    const [profile, setProfile] = useState({
        age: '', pregnancyStage: '', expectedDueDate: '', medicalHistory: '', lifestyleDetails: '',
        emergencyContact: { name: '', phone: '', relation: '' }, notes: ''
    });
    const [message, setMessage] = useState('');

    useEffect(() => {
        api.get('/profile').then(res => {
            if (res.data) {
                // Format date for input
                const data = res.data;
                if (data.expectedDueDate) data.expectedDueDate = data.expectedDueDate.split('T')[0];
                setProfile(data);
            }
        }).catch(err => console.error(err));
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('emergencyContact.')) {
            const field = name.split('.')[1];
            setProfile({ ...profile, emergencyContact: { ...profile.emergencyContact, [field]: value } });
        } else {
            setProfile({ ...profile, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/profile', profile);
            setMessage('Profile updated successfully');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('Error updating profile');
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Pregnancy Profile</h1>
            {message && <div className="bg-green-50 text-green-600 p-3 rounded mb-4 text-center">{message}</div>}
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Age</label>
                        <input type="number" name="age" value={profile.age} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Pregnancy Stage</label>
                        <select name="pregnancyStage" value={profile.pregnancyStage} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3">
                            <option value="">Select Trimester</option>
                            <option value="1st Trimester">1st Trimester</option>
                            <option value="2nd Trimester">2nd Trimester</option>
                            <option value="3rd Trimester">3rd Trimester</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Expected Due Date</label>
                        <input type="date" name="expectedDueDate" value={profile.expectedDueDate} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Medical History</label>
                    <textarea name="medicalHistory" value={profile.medicalHistory} onChange={handleChange} rows="3" className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3"></textarea>
                </div>

                <h3 className="text-lg font-bold text-gray-900 mt-8 mb-4">Emergency Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Name</label>
                        <input type="text" name="emergencyContact.name" value={profile.emergencyContact?.name} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phone</label>
                        <input type="text" name="emergencyContact.phone" value={profile.emergencyContact?.phone} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Relation</label>
                        <input type="text" name="emergencyContact.relation" value={profile.emergencyContact?.relation} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                </div>

                <div className="pt-4">
                    <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-6 rounded-md">Save Profile</button>
                </div>
            </form>
        </div>
    );
};

export default Profile;
