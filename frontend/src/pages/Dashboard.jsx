import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Activity, PlusCircle, AlertCircle, FileText, Bell, TrendingUp } from 'lucide-react';

const Dashboard = () => {
    const [latestEntry, setLatestEntry] = useState(null);
    const [latestRisk, setLatestRisk] = useState(null);
    const [reportsCount, setReportsCount] = useState(0);
    const [nextReminder, setNextReminder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [entryRes, riskRes, reportsRes, remindersRes] = await Promise.all([
                    api.get('/health/latest'),
                    api.get('/risk/latest'),
                    api.get('/reports'),
                    api.get('/reminders')
                ]);
                
                setLatestEntry(entryRes.data._id ? entryRes.data : null);
                setLatestRisk(riskRes.data);
                setReportsCount(reportsRes.data.length);
                
                const pending = remindersRes.data.filter(r => r.status === 'pending');
                setNextReminder(pending.length > 0 ? pending[0] : null);
            } catch (error) {
                console.error("Error fetching dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    if (loading) return <div className="text-center py-10">Loading Dashboard...</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Risk Level</p>
                        <p className={`text-2xl font-bold ${latestRisk?.riskLevel === 'High Risk' ? 'text-red-600' : latestRisk?.riskLevel === 'Medium Risk' ? 'text-yellow-600' : 'text-green-600'}`}>
                            {latestRisk?.riskLevel || 'N/A'}
                        </p>
                    </div>
                    <AlertCircle className="h-10 w-10 text-gray-200" />
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Latest BP</p>
                        <p className="text-2xl font-bold text-gray-900">{latestEntry?.bloodPressure || '--/--'}</p>
                    </div>
                    <Activity className="h-10 w-10 text-primary-100" />
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Uploaded Reports</p>
                        <p className="text-2xl font-bold text-gray-900">{reportsCount}</p>
                    </div>
                    <FileText className="h-10 w-10 text-primary-100" />
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Next Reminder</p>
                        <p className="text-md font-bold text-gray-900 truncate max-w-[120px]">{nextReminder ? nextReminder.title : 'None'}</p>
                    </div>
                    <Bell className="h-10 w-10 text-primary-100" />
                </div>
            </div>

            <div className="mt-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Link to="/health-entry" className="flex flex-col items-center justify-center p-6 bg-primary-50 rounded-xl hover:bg-primary-100 transition text-primary-700 font-medium text-sm">
                        <PlusCircle className="h-8 w-8 mb-2" /> Log Vitals
                    </Link>
                    <Link to="/reports" className="flex flex-col items-center justify-center p-6 bg-blue-50 rounded-xl hover:bg-blue-100 transition text-blue-700 font-medium text-sm">
                        <FileText className="h-8 w-8 mb-2" /> Upload Report
                    </Link>
                    <Link to="/insights" className="flex flex-col items-center justify-center p-6 bg-green-50 rounded-xl hover:bg-green-100 transition text-green-700 font-medium text-sm">
                        <TrendingUp className="h-8 w-8 mb-2" /> View Trends
                    </Link>
                    <Link to="/sos" className="flex flex-col items-center justify-center p-6 bg-red-50 rounded-xl hover:bg-red-100 transition text-red-700 font-medium text-sm">
                        <AlertCircle className="h-8 w-8 mb-2" /> Emergency SOS
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
