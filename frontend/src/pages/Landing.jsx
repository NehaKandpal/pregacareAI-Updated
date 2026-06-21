import React, { useContext } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { HeartPulse, Activity, ShieldCheck, FileText } from 'lucide-react';

const Landing = () => {
    const { user } = useContext(AuthContext);

    if (user) {
        return <Navigate to="/dashboard" />;
    }

    return (
        <div className="min-h-screen bg-primary-50 flex flex-col">
            <nav className="flex justify-between items-center p-6 lg:px-12 bg-white shadow-sm">
                <div className="flex items-center text-primary-600 font-bold text-2xl">
                    <HeartPulse className="mr-2 h-8 w-8" /> PregaCare AI
                </div>
                <div className="space-x-4">
                    <Link to="/login" className="text-primary-600 hover:text-primary-800 font-medium">Sign In</Link>
                    <Link to="/register" className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-md font-medium transition">Sign Up</Link>
                </div>
            </nav>

            <main className="flex-grow flex flex-col items-center justify-center text-center px-4 py-16">
                <h1 className="text-5xl font-extrabold text-gray-900 mb-6">Smart Pregnancy Monitoring</h1>
                <p className="text-xl text-gray-600 max-w-2xl mb-10">
                    A clean, modern, and trustworthy platform to track your daily vitals, manage health records, receive timely reminders, and monitor your pregnancy journey.
                </p>
                <div className="flex space-x-4 mb-16">
                    <Link to="/register" className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition shadow-lg">Get Started</Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
                    <div className="bg-white p-6 rounded-xl shadow-md flex flex-col items-center text-center">
                        <Activity className="h-12 w-12 text-primary-500 mb-4" />
                        <h3 className="text-lg font-bold mb-2">Track Vitals</h3>
                        <p className="text-gray-500">Log daily blood pressure, weight, and symptoms easily.</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-md flex flex-col items-center text-center">
                        <FileText className="h-12 w-12 text-primary-500 mb-4" />
                        <h3 className="text-lg font-bold mb-2">Manage Reports</h3>
                        <p className="text-gray-500">Upload and securely store your medical and ultrasound reports.</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-md flex flex-col items-center text-center">
                        <ShieldCheck className="h-12 w-12 text-primary-500 mb-4" />
                        <h3 className="text-lg font-bold mb-2">AI Risk Insights</h3>
                        <p className="text-gray-500">Get early warnings and personalized recommendations.</p>
                    </div>
                </div>

                <div className="mt-16 text-sm text-gray-400 max-w-xl text-center">
                    <p><strong>Safety Note:</strong> This application provides general monitoring and informational insights. It does not replace professional medical advice from a doctor.</p>
                </div>
            </main>
        </div>
    );
};

export default Landing;
