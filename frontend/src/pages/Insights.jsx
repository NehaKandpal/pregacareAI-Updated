import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Insights = () => {
    const [data, setData] = useState({ bpTrend: [], weightTrend: [], sugarTrend: [], tempTrend: [], bmiTrend: [], heartRateTrend: [], riskTrend: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/insights')
           .then(res => {
               // Format dates for charts
               const formatted = {
                   bpTrend: res.data.bpTrend.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString() })),
                   weightTrend: res.data.weightTrend.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString() })),
                   sugarTrend: res.data.sugarTrend.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString() })),
                   tempTrend: res.data.tempTrend.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString() })),
                   bmiTrend: res.data.bmiTrend.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString() })),
                   heartRateTrend: res.data.heartRateTrend.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString() })),
                   riskTrend: res.data.riskTrend.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString() }))
               };
               setData(formatted);
           })
           .catch(err => console.error(err))
           .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-center py-10">Loading Insights...</div>;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-900">Health Trends & Insights</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Blood Pressure Trend</h2>
                    {data.bpTrend.length > 0 ? (
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.bpTrend}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="date" />
                                    <YAxis domain={['auto', 'auto']} />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="sys" name="Systolic" stroke="#e15f7a" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="dia" name="Diastolic" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-10">No blood pressure data available.</p>
                    )}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Weight Trend (kg)</h2>
                    {data.weightTrend.length > 0 ? (
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.weightTrend}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="date" />
                                    <YAxis domain={['dataMin - 2', 'dataMax + 2']} />
                                    <Tooltip />
                                    <Line type="monotone" dataKey="weight" name="Weight" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-10">No weight data available.</p>
                    )}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Blood Sugar Trend (mmol/L)</h2>
                    {data.sugarTrend.length > 0 ? (
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.sugarTrend}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="bloodSugar" name="Blood Sugar" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-10">No blood sugar data available.</p>
                    )}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Body Temperature Trend (°F)</h2>
                    {data.tempTrend.length > 0 ? (
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.tempTrend}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="date" />
                                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} />
                                    <Tooltip />
                                    <Line type="monotone" dataKey="bodyTemp" name="Body Temp" stroke="#0891b2" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-10">No body temperature data available.</p>
                    )}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">BMI Trend</h2>
                    {data.bmiTrend.length > 0 ? (
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.bmiTrend}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="date" />
                                    <YAxis domain={['dataMin - 2', 'dataMax + 2']} />
                                    <Tooltip />
                                    <Bar dataKey="bmi" name="BMI" fill="#84cc16" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-10">No BMI data available.</p>
                    )}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Heart Rate Trend (bpm)</h2>
                    {data.heartRateTrend.length > 0 ? (
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.heartRateTrend}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="date" />
                                    <YAxis domain={['dataMin - 5', 'dataMax + 5']} />
                                    <Tooltip />
                                    <Line type="monotone" dataKey="heartRate" name="Heart Rate" stroke="#dc2626" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-10">No heart rate data available.</p>
                    )}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Risk Level History</h2>
                    {data.riskTrend.length > 0 ? (
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.riskTrend}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="date" />
                                    <YAxis ticks={[1, 2, 3]} tickFormatter={(val) => val === 1 ? 'Low' : val === 2 ? 'Med' : 'High'} />
                                    <Tooltip formatter={(val) => val === 1 ? 'Low Risk' : val === 2 ? 'Medium Risk' : 'High Risk'} />
                                    <Line type="stepAfter" dataKey="riskLevel" name="Risk Level" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-10">No risk assessment data available.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Insights;
