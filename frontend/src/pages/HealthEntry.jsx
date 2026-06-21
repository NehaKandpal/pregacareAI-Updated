import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const HealthEntry = () => {
    const navigate = useNavigate();
    const [entry, setEntry] = useState({
        bloodPressure: '', weight: '', bloodSugar: '', diet: '', sleepPattern: '', fetalMovement: '', symptoms: []
    });
    const [currentSymptom, setCurrentSymptom] = useState('');

    const handleChange = (e) => {
        setEntry({ ...entry, [e.target.name]: e.target.value });
    };

    const addSymptom = () => {
        if (currentSymptom.trim() !== '') {
            setEntry({ ...entry, symptoms: [...entry.symptoms, currentSymptom.trim()] });
            setCurrentSymptom('');
        }
    };

    const removeSymptom = (index) => {
        setEntry({ ...entry, symptoms: entry.symptoms.filter((_, i) => i !== index) });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/health', entry);
            // Automatically analyze risk
            await api.post('/risk/analyze');
            navigate('/dashboard');
        } catch (error) {
            console.error('Error adding health entry', error);
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Log Daily Vitals</h1>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Blood Pressure (e.g. 120/80)</label>
                        <input type="text" name="bloodPressure" value={entry.bloodPressure} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" placeholder="Sys/Dia" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
                        <input type="number" name="weight" value={entry.weight} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Blood Sugar (mg/dL)</label>
                        <input type="number" name="bloodSugar" value={entry.bloodSugar} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Fetal Movement</label>
                        <select name="fetalMovement" value={entry.fetalMovement} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3">
                            <option value="">Select Status</option>
                            <option value="Normal">Normal</option>
                            <option value="Decreased">Decreased</option>
                            <option value="Increased">Increased</option>
                            <option value="None">None</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Symptoms</label>
                    <div className="flex mt-1">
                        <input type="text" value={currentSymptom} onChange={e => setCurrentSymptom(e.target.value)} className="w-full border border-gray-300 rounded-l-md py-2 px-3" placeholder="E.g., Nausea, Headache" />
                        <button type="button" onClick={addSymptom} className="bg-gray-200 text-gray-700 px-4 rounded-r-md font-medium">Add</button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {entry.symptoms.map((sym, idx) => (
                            <span key={idx} className="bg-primary-100 text-primary-800 text-sm px-3 py-1 rounded-full flex items-center">
                                {sym} <button type="button" onClick={() => removeSymptom(idx)} className="ml-2 text-primary-600 hover:text-primary-900">&times;</button>
                            </span>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Dietary Notes</label>
                    <input type="text" name="diet" value={entry.diet} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700">Sleep Pattern</label>
                    <input type="text" name="sleepPattern" value={entry.sleepPattern} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" placeholder="E.g., 8 hours, interrupted" />
                </div>

                <div className="pt-4 flex justify-between items-center">
                    <p className="text-sm text-gray-500">Saving this will auto-analyze your risk status.</p>
                    <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-6 rounded-md">Save & Analyze</button>
                </div>
            </form>
        </div>
    );
};

export default HealthEntry;
