import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { ShieldAlert, ShieldCheck, Shield } from 'lucide-react';

const RiskAnalysis = () => {
    const [risk, setRisk] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/risk/latest')
           .then(res => setRisk(res.data))
           .catch(err => console.error(err))
           .finally(() => setLoading(false));
    }, []);

    const handleAnalyze = async () => {
        setLoading(true);
        try {
            const res = await api.post('/risk/analyze');
            setRisk(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center py-10">Loading Risk Analysis...</div>;

    const isHighRisk = risk?.riskLevel === 'High Risk';
    const isMediumRisk = risk?.riskLevel === 'Medium Risk';

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">AI Risk Analysis</h1>
                <button onClick={handleAnalyze} className="bg-white border border-primary-300 text-primary-600 hover:bg-primary-50 px-4 py-2 rounded-md font-medium transition">
                    Run Fresh Analysis
                </button>
            </div>

            <div className={`p-8 rounded-xl shadow-md border-l-4 ${isHighRisk ? 'bg-red-50 border-red-500' : isMediumRisk ? 'bg-yellow-50 border-yellow-500' : 'bg-green-50 border-green-500'}`}>
                <div className="flex items-center mb-4">
                    {isHighRisk ? <ShieldAlert className="w-12 h-12 text-red-500 mr-4" /> : 
                     isMediumRisk ? <Shield className="w-12 h-12 text-yellow-500 mr-4" /> : 
                     <ShieldCheck className="w-12 h-12 text-green-500 mr-4" />}
                    
                    <div>
                        <h2 className={`text-2xl font-bold ${isHighRisk ? 'text-red-700' : isMediumRisk ? 'text-yellow-700' : 'text-green-700'}`}>
                            {risk?.riskLevel || 'No Data Available'}
                        </h2>
                        <p className="text-sm text-gray-500">Last analyzed: {risk?.date ? new Date(risk.date).toLocaleString() : 'N/A'}</p>
                    </div>
                </div>

                <div className="mt-6">
                    <h3 className="font-semibold text-gray-900 mb-2">Explanation:</h3>
                    <p className="text-gray-700">{risk?.explanation || 'Please add health data to get an analysis.'}</p>
                </div>

                {isHighRisk && (
                    <div className="mt-6 p-4 bg-red-100 text-red-800 rounded-md font-bold flex items-center">
                        <ShieldAlert className="w-6 h-6 mr-2" />
                        WARNING: Please consult your doctor or proceed to the nearest hospital immediately.
                    </div>
                )}

                <div className="mt-8 flex justify-end">
                    <Link to="/recommendations" className="bg-primary-600 text-white px-6 py-2 rounded-md font-medium hover:bg-primary-700">
                        View Detailed Recommendations
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default RiskAnalysis;
