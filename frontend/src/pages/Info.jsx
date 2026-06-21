import React from 'react';
import { BookOpen, Info as InfoIcon, Heart, Coffee, Shield } from 'lucide-react';

const Info = () => {
    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <BookOpen className="w-8 h-8 mr-3 text-primary-600" />
                Pregnancy Information & Care Tips
            </h1>

            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-2">Pregnancy Stages (Trimesters)</h2>
                
                <div className="space-y-6">
                    <div className="bg-primary-50 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-primary-900 mb-2">First Trimester (Weeks 1-12)</h3>
                        <p className="text-gray-700 mb-2">The crucial period of initial development. Your body goes through massive hormonal changes.</p>
                        <ul className="list-disc list-inside text-sm text-gray-600">
                            <li>Focus on taking prenatal vitamins (Folic Acid).</li>
                            <li>Avoid raw meat, unpasteurized dairy, and excessive caffeine.</li>
                            <li>Common symptoms: Nausea, fatigue, tender breasts.</li>
                        </ul>
                    </div>

                    <div className="bg-blue-50 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-blue-900 mb-2">Second Trimester (Weeks 13-26)</h3>
                        <p className="text-gray-700 mb-2">Often considered the most comfortable phase. You may start feeling the baby move.</p>
                        <ul className="list-disc list-inside text-sm text-gray-600">
                            <li>Keep a balanced diet rich in calcium and iron.</li>
                            <li>Start doing safe, mild exercises if approved by doctor.</li>
                            <li>Common symptoms: Backaches, growing belly, stretch marks.</li>
                        </ul>
                    </div>

                    <div className="bg-green-50 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-green-900 mb-2">Third Trimester (Weeks 27-End)</h3>
                        <p className="text-gray-700 mb-2">The final stretch of growth and preparation for birth.</p>
                        <ul className="list-disc list-inside text-sm text-gray-600">
                            <li>Monitor fetal movements regularly.</li>
                            <li>Pack your hospital bag and prepare for labor.</li>
                            <li>Common symptoms: Shortness of breath, frequent urination, sleeping difficulty.</li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                    <Heart className="w-10 h-10 mx-auto text-primary-500 mb-4" />
                    <h3 className="font-bold text-gray-900 mb-2">Nutrition</h3>
                    <p className="text-sm text-gray-600">Eat a variety of fruits, vegetables, whole grains, and lean proteins. Stay hydrated.</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                    <Coffee className="w-10 h-10 mx-auto text-yellow-600 mb-4" />
                    <h3 className="font-bold text-gray-900 mb-2">Lifestyle</h3>
                    <p className="text-sm text-gray-600">Limit caffeine to 200mg a day. Completely avoid smoking and alcohol.</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                    <Shield className="w-10 h-10 mx-auto text-blue-500 mb-4" />
                    <h3 className="font-bold text-gray-900 mb-2">Safety</h3>
                    <p className="text-sm text-gray-600">Avoid heavy lifting and strenuous activities. Always consult before taking medications.</p>
                </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 p-6 rounded-xl flex items-start">
                <InfoIcon className="w-6 h-6 text-gray-500 mr-4 flex-shrink-0" />
                <p className="text-sm text-gray-600">
                    <strong>Disclaimer:</strong> The information provided here is for general educational purposes only. It is not intended to be a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
                </p>
            </div>
        </div>
    );
};

export default Info;
