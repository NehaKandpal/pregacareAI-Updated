import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Recommendations = () => {
    const [risk, setRisk] = useState(null);

    useEffect(() => {
        api.get('/risk/latest')
           .then(res => setRisk(res.data))
           .catch(err => console.error(err));
    }, []);

    const isHighRisk = risk?.riskLevel === 'High Risk';

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Personalized Recommendations</h1>
            <p className="text-gray-500 mb-6">Based on your latest risk analysis ({risk?.riskLevel || 'Unknown'})</p>

            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-2">Suggested Actions</h2>
                
                {risk?.recommendations && risk.recommendations.length > 0 ? (
                    <ul className="space-y-4">
                        {risk.recommendations.map((rec, index) => (
                            <li key={index} className="flex items-start">
                                {isHighRisk ? (
                                    <AlertTriangle className="w-6 h-6 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
                                ) : (
                                    <CheckCircle2 className="w-6 h-6 text-primary-500 mr-3 flex-shrink-0 mt-0.5" />
                                )}
                                <span className={`text-lg ${isHighRisk ? 'text-red-700 font-medium' : 'text-gray-700'}`}>{rec}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500">No recommendations available. Please ensure your health entries are up to date.</p>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <div className="bg-blue-50 p-6 rounded-xl">
                    <h3 className="font-bold text-blue-900 mb-2">General Care Tips</h3>
                    <ul className="text-blue-800 space-y-2 text-sm list-disc list-inside">
                        <li>Stay hydrated with at least 8 glasses of water daily.</li>
                        <li>Take prescribed prenatal vitamins.</li>
                        <li>Ensure 7-9 hours of quality sleep.</li>
                        <li>Engage in mild exercises like walking, if approved by doctor.</li>
                    </ul>
                </div>
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 flex flex-col justify-center items-center text-center">
                    <h3 className="font-bold text-gray-900 mb-2">Read More</h3>
                    <p className="text-sm text-gray-600 mb-4">Access our library of basic pregnancy care information.</p>
                    <Link to="/info" className="flex items-center text-primary-600 font-medium hover:text-primary-800">
                        View Information <ArrowRight className="w-4 h-4 ml-1" />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Recommendations;
