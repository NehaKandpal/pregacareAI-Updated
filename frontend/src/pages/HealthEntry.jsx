import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

const HealthEntry = () => {
    const navigate = useNavigate();
    const [entry, setEntry] = useState({
        systolicBP: '', diastolicBP: '', weight: '', bloodSugar: '', bodyTemp: '', bmi: '', heartRate: '',
        previousComplications: 0, preexistingDiabetes: 0, gestationalDiabetes: 0, mentalHealth: 0,
        diet: '', sleepPattern: '', fetalMovement: '', symptoms: []
    });
    const [currentSymptom, setCurrentSymptom] = useState('');
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    // Fetch user's age from profile
    useEffect(() => {
        api.get('/profile').then(res => setProfile(res.data));
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (type === 'checkbox') {
            setEntry({ ...entry, [name]: checked ? 1 : 0 });
        } else {
            setEntry({ ...entry, [name]: value });
        }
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
        setLoading(true);
        setSuccess(false);
        try {
            await api.post('/health', entry);
            await api.post('/risk/analyze');
            setSuccess(true);
        } catch (error) {
            console.error('Error adding health entry', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Log Daily Vitals (AI Prediction Input)</h1>
            
            {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-700 font-medium">Health entry saved and AI analysis completed successfully!</p>
                    <Link to="/risk" className="inline-flex items-center mt-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition">
                        View AI Risk Analysis
                    </Link>
                </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Systolic Blood Pressure (mmHg, 90-200)</label>
                        <input type="number" min="90" max="200" name="systolicBP" value={entry.systolicBP} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Diastolic Blood Pressure (mmHg, 60-140)</label>
                        <input type="number" min="60" max="140" name="diastolicBP" value={entry.diastolicBP} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Blood Sugar (mmol/L, 5.2-19.0)</label>
                        <input type="number" step="0.1" min="5.2" max="19.0" name="bloodSugar" value={entry.bloodSugar} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Body Temperature (°F, 97-102)</label>
                        <input type="number" step="0.1" min="97" max="102" name="bodyTemp" value={entry.bodyTemp} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">BMI (17-35)</label>
                        <input type="number" step="0.1" min="17" max="35" name="bmi" value={entry.bmi} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Heart Rate (bpm, 60-92)</label>
                        <input type="number" min="60" max="92" name="heartRate" value={entry.heartRate} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center gap-2">
                        <input type="checkbox" name="previousComplications" checked={entry.previousComplications === 1} onChange={handleChange} className="h-4 w-4" />
                        <label className="text-sm font-medium text-gray-700">Previous Pregnancy Complications</label>
                    </div>
                    <div className="flex items-center gap-2">
                        <input type="checkbox" name="preexistingDiabetes" checked={entry.preexistingDiabetes === 1} onChange={handleChange} className="h-4 w-4" />
                        <label className="text-sm font-medium text-gray-700">Preexisting Diabetes</label>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center gap-2">
                        <input type="checkbox" name="gestationalDiabetes" checked={entry.gestationalDiabetes === 1} onChange={handleChange} className="h-4 w-4" />
                        <label className="text-sm font-medium text-gray-700">Gestational Diabetes</label>
                    </div>
                    <div className="flex items-center gap-2">
                        <input type="checkbox" name="mentalHealth" checked={entry.mentalHealth === 1} onChange={handleChange} className="h-4 w-4" />
                        <label className="text-sm font-medium text-gray-700">Mental Health Concerns</label>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Fetal Movement</label>
                    <select name="fetalMovement" value={entry.fetalMovement} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3">
                        <option value="">Select Status</option>
                        <option value="Normal">Normal</option>
                        <option value="Decreased">Decreased</option>
                        <option value="Increased">Increased</option>
                        <option value="None">None</option>
                    </select>
                </div>

                <div className="space-y-2">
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

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Dietary Notes</label>
                    <input type="text" name="diet" value={entry.diet} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" />
                </div>
                
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Sleep Pattern</label>
                    <input type="text" name="sleepPattern" value={entry.sleepPattern} onChange={handleChange} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3" placeholder="E.g., 8 hours, interrupted" />
                </div>

                <div className="pt-4 flex justify-between items-center">
                    <p className="text-sm text-gray-500">Saving this will auto-analyze your risk status using the AI model.</p>
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-bold py-2 px-6 rounded-md"
                    >
                        {loading ? 'Saving...' : 'Save & Analyze'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default HealthEntry;
