import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { FileText, Download, Trash2, Upload } from 'lucide-react';

const Reports = () => {
    const [reports, setReports] = useState([]);
    const [file, setFile] = useState(null);
    const [type, setType] = useState('Blood Test');
    const [uploading, setUploading] = useState(false);

    const fetchReports = async () => {
        try {
            const res = await api.get('/reports');
            setReports(res.data);
        } catch (error) {
            console.error('Error fetching reports', error);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        const formData = new FormData();
        formData.append('report', file);
        formData.append('type', type);

        setUploading(true);
        try {
            await api.post('/reports', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFile(null);
            fetchReports();
        } catch (error) {
            console.error('Upload failed', error);
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if(window.confirm("Are you sure you want to delete this report?")){
            try {
                await api.delete(`/reports/${id}`);
                fetchReports();
            } catch (error) {
                console.error('Delete failed', error);
            }
        }
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-900">Medical Reports</h1>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Upload New Report</h2>
                <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                        <label className="block text-sm font-medium text-gray-700">Report Type</label>
                        <select value={type} onChange={e => setType(e.target.value)} className="mt-1 w-full border border-gray-300 rounded-md py-2 px-3">
                            <option value="Blood Test">Blood Test</option>
                            <option value="Ultrasound">Ultrasound</option>
                            <option value="Prescription">Prescription</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div className="flex-1 w-full">
                        <label className="block text-sm font-medium text-gray-700">Select File (PDF, JPG, PNG)</label>
                        <input type="file" accept=".pdf, .jpg, .jpeg, .png" onChange={e => setFile(e.target.files[0])} className="mt-1 w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" />
                    </div>
                    <button type="submit" disabled={!file || uploading} className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-6 rounded-md disabled:bg-gray-400 flex items-center">
                        <Upload className="w-4 h-4 mr-2" /> {uploading ? 'Uploading...' : 'Upload'}
                    </button>
                </form>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Your Reports</h2>
                {reports.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No reports uploaded yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {reports.map((report) => (
                                    <tr key={report._id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center">
                                            <FileText className="w-5 h-5 text-gray-400 mr-2" />
                                            {report.originalName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.type}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(report.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                                            <a href={`http://localhost:5000/${report.path}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-900 inline-flex items-center">
                                                <Download className="w-4 h-4" />
                                            </a>
                                            <button onClick={() => handleDelete(report._id)} className="text-red-600 hover:text-red-900 inline-flex items-center">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reports;
