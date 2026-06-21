import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { PhoneCall, AlertTriangle, Info } from 'lucide-react';

const SOS = () => {
    const [contact, setContact] = useState(null);
    const [alertSent, setAlertSent] = useState(false);

    useEffect(() => {
        api.get('/profile').then(res => {
            if (res.data && res.data.emergencyContact) {
                setContact(res.data.emergencyContact);
            }
        }).catch(err => console.error("Could not fetch profile", err));
    }, []);

    const triggerSOS = async () => {
        try {
            await api.get('/sos');
            setAlertSent(true);
            setTimeout(() => setAlertSent(false), 5000);
        } catch (error) {
            console.error("SOS failed", error);
            alert("Failed to send SOS electronically. Please call directly.");
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 flex flex-col items-center justify-center pt-10">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Emergency SOS</h1>
            
            <p className="text-center text-gray-600 mb-8 max-w-lg">
                If you are experiencing a medical emergency, severe bleeding, unbearable pain, or sudden decrease in fetal movement, please seek immediate help.
            </p>

            <button 
                onClick={triggerSOS}
                className="w-64 h-64 bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-full flex flex-col items-center justify-center text-white shadow-2xl transition-transform transform hover:scale-105 active:scale-95 border-8 border-red-200"
            >
                <AlertTriangle className="w-20 h-20 mb-4" />
                <span className="text-3xl font-black tracking-wider">SOS</span>
                <span className="text-sm font-medium mt-2 opacity-80">TAP TO ALERT</span>
            </button>

            {alertSent && (
                <div className="mt-6 bg-red-100 text-red-800 px-6 py-3 rounded-lg font-bold border border-red-200 animate-pulse">
                    Alert has been dispatched to your emergency contacts!
                </div>
            )}

            <div className="w-full mt-12 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    <PhoneCall className="w-5 h-5 mr-2 text-primary-600" /> Primary Emergency Contact
                </h3>
                
                {contact && contact.name && contact.phone ? (
                    <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center">
                        <div>
                            <p className="font-bold text-xl text-gray-900">{contact.name}</p>
                            <p className="text-gray-600">{contact.relation}</p>
                        </div>
                        <a href={`tel:${contact.phone}`} className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-bold text-lg transition shadow-md flex items-center">
                            Call {contact.phone}
                        </a>
                    </div>
                ) : (
                    <div className="text-gray-500 bg-yellow-50 p-4 rounded-md flex items-start">
                        <Info className="w-5 h-5 text-yellow-500 mr-2 flex-shrink-0 mt-0.5" />
                        <p>No emergency contact found. Please update your <a href="/profile" className="text-primary-600 underline font-medium">Profile</a> to add an emergency contact.</p>
                    </div>
                )}
            </div>

            <div className="w-full mt-4 bg-gray-50 p-6 rounded-xl border border-gray-200">
                <h3 className="font-bold text-gray-900 mb-2">Emergency Instructions</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2 text-sm">
                    <li>Stay calm and sit or lie down in a safe place.</li>
                    <li>Call your local emergency number (e.g., 911) if the situation is life-threatening.</li>
                    <li>Unlock your front door if you are alone and waiting for paramedics.</li>
                    <li>Keep your latest medical reports nearby.</li>
                </ul>
            </div>
        </div>
    );
};

export default SOS;
